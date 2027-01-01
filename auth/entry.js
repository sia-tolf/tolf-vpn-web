// Enhance the shared account form only when requested by the public entry pages.
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  if (!['vpn','project','dns'].includes(query.get('from')) || location.pathname.includes('/welcome-preview/')) return;
  const login = document.getElementById('signInPanel');
  const signup = document.getElementById('signupPanel');
  const back = document.getElementById('backHome');
  const loginMethods = login.querySelector('[data-method-selector]');
  const signupMethods = signup.querySelector('[data-method-selector]');
  const loginLink = document.getElementById('telegramLogin');
  const signupLink = document.getElementById('telegramSignup');
  const otherMethods = document.getElementById('signupBackButton');
  if (!loginMethods || !signupMethods || !loginLink || !signupLink || !otherMethods) return;

  // Direct VPN registration still offers the existing-customer shortcuts.
  // On the project page a single control above both forms handles that choice.
  const project = Boolean(login.closest('.project-account'));
  let prompt, shortcut;
  if (!project) {
    const existing = document.createElement('div');
    existing.className = 'existing-account';
    prompt = document.createElement('span');
    shortcut = document.createElement('a');
    shortcut.id = 'existingTelegramLogin';
    shortcut.className = 'button secondary';
    shortcut.rel = 'noreferrer';
    otherMethods.removeAttribute('data-i18n');
    existing.append(prompt, shortcut, otherMethods);
    signup.prepend(existing);
  }

  // auth.js owns the URLs, language, trial flag and destination. It refreshes
  // both link labels on every mode and language change.
  function placeTelegram(group, link, shortcut) {
    group.append(link);
    link.removeAttribute('style');
    link.classList.remove('button', 'secondary');
    group.classList.add('with-telegram');
    function sync() {
      if (link.textContent !== 'Telegram') {
        link.setAttribute('aria-label', link.textContent);
        link.textContent = 'Telegram';
      }
      if (shortcut) {
        shortcut.href = link.href;
        shortcut.textContent = link.getAttribute('aria-label') || 'Telegram';
      }
    }
    sync();
    new MutationObserver(sync).observe(link, {childList:true, attributes:true, attributeFilter:['href']});
  }
  placeTelegram(loginMethods, loginLink, shortcut);
  placeTelegram(signupMethods, signupLink);
  const agreement = document.getElementById('acceptAgreement').closest('label');
  agreement.before(signupMethods);
  agreement.after(document.getElementById('telegramSignupNote'));

  // The shared page focuses a form field on the first frame. On small screens
  // that can scroll both Telegram choices out of view before the user sees them.
  signup.tabIndex = -1;
  function showSignupChoices() {
    if (project || signup.classList.contains('hidden')) return;
    requestAnimationFrame(() => {
      if (signup.classList.contains('hidden')) return;
      const focused = document.activeElement;
      if (focused !== document.body && !['passkeyName', 'signupUsername'].includes(focused.id)) return;
      signup.focus({preventScroll:true});
      window.scrollTo(0, 0);
    });
  }
  showSignupChoices();
  new MutationObserver(showSignupChoices).observe(signup, {attributes:true, attributeFilter:['class']});

  const labels = {
    ru: ['Способ входа', 'Способ регистрации', 'Уже есть личный кабинет?', 'Другой способ'],
    en: ['Sign-in method', 'Registration method', 'Already have an account?', 'Other methods'],
    lv: ['Pieteikšanās veids', 'Reģistrācijas veids', 'Jau ir konts?', 'Cits veids']
  };
  function localize() {
    const lang = document.documentElement.lang;
    const page = query.get('from') === 'project' ? 'home' : query.get('from') === 'dns' ? 'dns' : 'welcome';
    const dest = new URL(window.tolfLanding(page, lang));
    const ref = query.get('ref');
    if (/^[A-Za-z0-9_-]{24}$/.test(ref || '')) dest.searchParams.set('ref',ref);
    back.href = dest.href;
    const [signInLabel, signupLabel, question, other] = labels[lang] || labels.en;
    loginMethods.setAttribute('aria-label', signInLabel);
    signupMethods.setAttribute('aria-label', signupLabel);
    if (!project) {
      prompt.textContent = question;
      otherMethods.textContent = other;
    }
  }
  localize();
  new MutationObserver(localize).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});

  // Let the existing capability check and method handler select password.
  if (!project && query.get('method') === 'password') {
    const panel = query.get('mode') === 'signup' ? signup : login;
    const password = panel.querySelector('[data-auth-method="password"]');
    const observer = new MutationObserver(selectPassword);
    function selectPassword() {
      if (loginMethods.classList.contains('hidden')) return;
      observer.disconnect();
      if (!panel.classList.contains('hidden')) password.click();
    }
    observer.observe(loginMethods, {attributes:true, attributeFilter:['class']});
    selectPassword();
  }
})();
