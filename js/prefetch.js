/**
 * Starts the "who am I" request the moment the page begins loading.
 *
 * Every call to the Apps Script backend costs roughly a second and a half before any work happens,
 * so waiting for the whole app bundle to parse before asking was throwing that time away. This module
 * has one tiny dependency, so the browser runs it first and the request travels while the rest of the
 * app is still downloading. auth.js picks the answer up; if anything here fails it simply asks again.
 */
import { CONFIG } from './config.js';

/* Keeps the app's own files in the browser, so a second visit does not re-download them. */
/*
 * App mode: the Android / iOS app (and a preview frame named "oc-appview") get the phone-app layout —
 * blue header, bottom tab bar, everything else in the side panel. The website is unchanged.
 */
if ((window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) || window.name === 'oc-appview') {
  document.documentElement.classList.add('app-mode');
}

/* Not in the Android / iOS app: its files are already on the phone, and a service worker there would bypass the app's local file server. */
if ('serviceWorker' in navigator && !window.Capacitor) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* unsupported or blocked */ }); });
}

const TOKEN_KEY = 'oc.token';
const ME_KEY = 'oc.me';
/* Must match ME_TTL_MS in auth.js: inside this window the stored session is used as is. */
const ME_FRESH_MS = 20 * 60 * 1000;

/** True when auth.js will answer "who am I" from sessionStorage without asking the server. */
function sessionIsFresh() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(ME_KEY) || 'null');
    return !!(cached && typeof cached.at === 'number' && Date.now() - cached.at < ME_FRESH_MS);
  } catch (e) { return false; }
}

try {
  let token = '';
  try { token = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { /* private mode */ }
  const url = String(CONFIG.APPS_SCRIPT_URL || '');
  // Moving between pages inside the app re-runs this file; when the session was verified a few
  // minutes ago the answer is never read, so the request only burned a server execution.
  if (token && !sessionIsFresh() && /^https:\/\/script\.google(usercontent)?\.com\//.test(url)) {
    window.__ocMePrefetch = fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'me', token: token, payload: {},
        meta: { ua: navigator.userAgent.slice(0, 160), app: CONFIG.APP_VERSION }
      }),
      redirect: 'follow',
      credentials: 'omit'
    }).then((r) => r.json()).catch(() => null);
  }
} catch (e) { /* the app will fetch normally */ }
