// Loaded after /auth/auth.js on the preview route only.
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const group = document.querySelector('#signInPanel [data-method-selector]');
  const telegram = document.getElementById('telegramLogin');
  const back = document.getElementById('backHome');
  if (!group || !telegram) return;

  // Keep the live link, including the language, route and trial settings set by auth.js.
  group.append(telegram);
  telegram.removeAttribute('style');
  telegram.classList.remove('button', 'secondary');
  function shortenLabel() {
    if (telegram.textContent === 'Telegram') return;
    telegram.setAttribute('aria-label', telegram.textContent);
    telegram.textContent = 'Telegram';
  }
  shortenLabel();
  new MutationObserver(shortenLabel).observe(telegram, {childList:true});

  function localize() {
    const lang = document.documentElement.lang;
    const home = query.get('from') === 'project' ? '/project-preview/' : '/welcome-preview/';
    back.href = home + '?lang=' + lang;
    group.setAttribute('aria-label', ({ru:'Способ входа', en:'Sign-in method', lv:'Pieteikšanās veids'})[lang]);
  }
  localize();
  new MutationObserver(localize).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});

  // Let the existing capability check and method handler decide whether password is available.
  if (query.get('method') === 'password') {
    const panel = document.getElementById(query.get('mode') === 'signup' ? 'signupPanel' : 'signInPanel');
    const password = panel.querySelector('[data-auth-method="password"]');
    const observer = new MutationObserver(selectPassword);
    function selectPassword() {
      if (group.classList.contains('hidden')) return;
      observer.disconnect();
      if (!panel.classList.contains('hidden')) password.click();
    }
    observer.observe(group, {attributes:true, attributeFilter:['class']});
    selectPassword();
  }
})();
