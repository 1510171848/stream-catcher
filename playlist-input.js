import { playlistUrlError } from './hls-core.js';
import { t } from './i18n.js';

// The popup and download tab share the same explicit submit and validation flow.
export function bindPlaylistInput(input, error, clear) {
  function showError(key) {
    error.hidden = !key;
    error.textContent = key ? t(key) : '';
    input.setAttribute('aria-invalid', String(Boolean(key)));
  }

  input.addEventListener('input', () => showError(''));
  clear.addEventListener('click', () => {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });

  function read() {
    const url = input.value.trim();
    const key = playlistUrlError(url);
    showError(key);
    if (key) input.focus();
    return key ? '' : url;
  }

  return { read, translateError() { if (!error.hidden) read(); } };
}
