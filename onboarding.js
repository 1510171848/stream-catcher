import { initI18n, t } from './i18n.js';

const consentCheck = document.querySelector('#consentCheck');
const enableButton = document.querySelector('#enableButton');
const declineButton = document.querySelector('#declineButton');
const resultMessage = document.querySelector('#resultMessage');
let captureActivated = false;

function applyResultLanguage() {
  if (!captureActivated) return;
  resultMessage.textContent = t('captureEnabledResult');
  enableButton.textContent = t('captureEnabledButton');
  declineButton.textContent = t('closePage');
}

await initI18n({ onChange: applyResultLanguage });

consentCheck.addEventListener('change', () => {
  enableButton.disabled = !consentCheck.checked;
});

enableButton.addEventListener('click', async () => {
  enableButton.disabled = true;
  consentCheck.disabled = true;
  await chrome.storage.local.set({ captureEnabled: true, consentVersion: 1, consentedAt: Date.now() });
  await chrome.runtime.sendMessage({ type: 'SET_CAPTURE_STATUS', enabled: true });
  captureActivated = true;
  resultMessage.classList.add('success');
  applyResultLanguage();
});

declineButton.addEventListener('click', async () => {
  if (captureActivated) return window.close();
  await chrome.storage.local.set({ captureEnabled: false });
  await chrome.runtime.sendMessage({ type: 'SET_CAPTURE_STATUS', enabled: false });
  window.close();
});
