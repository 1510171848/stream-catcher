(() => {
  const seen = new Set();
  const pending = [];
  let flushTimer = 0;
  let mutationObserver = null;
  let performanceObserver = null;
  let active = false;

  function normalize(raw) {
    if (!raw) return '';
    const value = String(raw).trim().replace(/&amp;/g, '&');
    if (/^magnet:\?/i.test(value)) return value;
    try { return new URL(value, location.href).href; } catch { return ''; }
  }

  function classify(url) {
    if (/^magnet:\?/i.test(url)) return 'magnet';
    if (/\.m3u8(?:$|[?#])/i.test(url)) return 'm3u8';
    return '';
  }

  function queue(raw, source = 'dom') {
    if (!active) return;
    const url = normalize(raw);
    const kind = classify(url);
    if (!kind || seen.has(url)) return;
    seen.add(url);
    pending.push({ url, kind, source });
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, 120);
  }

  function flush() {
    if (!active || !pending.length) return;
    const items = pending.splice(0, pending.length);
    chrome.runtime.sendMessage({ type: 'RESOURCE_BATCH', items }).catch(() => {});
  }

  function scan(root = document) {
    if (!active) return;
    if (root.nodeType === Node.ELEMENT_NODE) scanElement(root);
    root.querySelectorAll?.('a[href], video[src], audio[src], source[src], [data-src], [data-url]')
      .forEach(scanElement);
  }

  function scanElement(element) {
    for (const attr of ['href', 'src', 'data-src', 'data-url']) {
      if (element.hasAttribute?.(attr)) queue(element.getAttribute(attr), 'dom');
    }
    if (element.tagName === 'A' && /magnet:\?/i.test(element.textContent || '')) {
      const match = element.textContent.match(/magnet:\?[^\s"'<>]+/i);
      if (match) queue(match[0], 'text');
    }
  }

  function start() {
    if (active) return;
    active = true;
    mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes') scanElement(mutation.target);
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) scan(node);
        });
      }
    });
    mutationObserver.observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['href', 'src', 'data-src', 'data-url']
    });

    try {
      performanceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) queue(entry.name, 'performance');
      });
      performanceObserver.observe({ type: 'resource', buffered: true });
    } catch {}

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => scan(), { once: true });
    } else {
      scan();
    }
  }

  function stop() {
    active = false;
    mutationObserver?.disconnect();
    performanceObserver?.disconnect();
    mutationObserver = null;
    performanceObserver = null;
    clearTimeout(flushTimer);
    pending.length = 0;
    seen.clear();
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes.captureEnabled) return;
    changes.captureEnabled.newValue === true ? start() : stop();
  });

  chrome.storage.local.get({ captureEnabled: false })
    .then((settings) => { if (settings.captureEnabled) start(); });
})();
