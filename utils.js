/**
 * English4Kids — shared helpers (utils.js)
 * Loaded before every other script; exposes window.E4KUtils.
 */
(function () {
  /** Escape text for safe use inside HTML (element content and quoted attributes). */
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  /** Local calendar date as YYYY-MM-DD (not UTC, so the day changes at local midnight). */
  function todayStr(d = new Date()) {
    return `${ d.getFullYear() }-${ String(d.getMonth() + 1).padStart(2, '0') }-${ String(d.getDate()).padStart(2, '0') }`;
  }

  /* ------------------------------------------------------------------
     Gemini API: settings shared by every call the app makes.
     ------------------------------------------------------------------ */
  const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

  // This app is used by children, so block anything rated even "low" risk.
  const GEMINI_SAFETY_SETTINGS = Object.freeze([
    'HARM_CATEGORY_HARASSMENT',
    'HARM_CATEGORY_HATE_SPEECH',
    'HARM_CATEGORY_SEXUALLY_EXPLICIT',
    'HARM_CATEGORY_DANGEROUS_CONTENT'
  ].map(category => Object.freeze({ category, threshold: 'BLOCK_LOW_AND_ABOVE' })));

  // The key goes in a header rather than the URL, so it does not end up in
  // browser history, logs or error messages that echo the request URL.
  function geminiHeaders(apiKey, extra = {}) {
    return { 'x-goog-api-key': String(apiKey || '').trim(), ...extra };
  }

  /** Small message at the bottom of the screen (uses the .back-toast style). */
  function showToast(text, ms = 2000) {
    let toast = document.getElementById('e4k-back-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'e4k-back-toast';
      toast.className = 'back-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('is-visible');
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => toast.classList.remove('is-visible'), ms);
  }

  window.E4KUtils = Object.freeze({
    escapeHtml,
    todayStr,
    showToast,
    gemini: Object.freeze({
      API_BASE: GEMINI_API_BASE,
      SAFETY_SETTINGS: GEMINI_SAFETY_SETTINGS,
      headers: geminiHeaders
    })
  });
})();
