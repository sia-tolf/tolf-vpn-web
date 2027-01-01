// Shared account controls. Each service loads its own copy and uses the same API cookie.
(() => {
  'use strict';
  const api = 'https://api.tolf.is';
  const labels = {
    ru: ['Войти','Личный кабинет','Выйти','Не удалось выйти. Повторите попытку.'],
    en: ['Sign in','My account','Sign out','Sign-out failed. Try again.'],
    lv: ['Ienākt','Mans konts','Iziet','Neizdevās iziet. Mēģiniet vēlreiz.']
  };
  const entry = document.querySelector('[data-account-entry]');
  const origin = entry.dataset.accountEntry;
  const next = {project:'home',vpn:'welcome',dns:'dns'}[origin];
  const link = entry.querySelector('[data-route="account-signin"]');
  const label = entry.querySelector('.account-label');
  const identity = entry.querySelector('#client');
  const logout = entry.querySelector('#logout');
  const language = () => Object.hasOwn(labels, document.documentElement.lang) ? document.documentElement.lang : 'en';
  let active = false, userId = '', run = 0, onChange;
  function render() {
    const lang = language(), text = labels[lang];
    const url = new URL(active ? 'https://vpn.tolf.is/account/' : 'https://vpn.tolf.is/auth/');
    if (!active) {
      const ref = new URL(location.href).searchParams.get('ref');
      const mode = origin === 'project' || origin === 'vpn' ? 'choose' : 'signin';
      url.search = new URLSearchParams({mode,method:'password',next,from:origin});
      if (/^[A-Za-z0-9_-]{24}$/.test(ref || '')) url.searchParams.set('ref',ref);
    }
    url.searchParams.set('lang',lang);
    link.href = url.href;
    label.textContent = text[active ? 1 : 0];
    logout.textContent = text[2];
    logout.hidden = !active;
    entry.classList.toggle('is-signed-in',active);
  }
  function apply(user) {
    const prev = userId;
    active = Boolean(user && user.authenticated !== false);
    userId = active ? user.userId : '';
    identity.replaceChildren();
    const name = active && typeof user.username === 'string' ? user.username.trim() : '';
    const number = active && Number.isSafeInteger(user.number) ? '#' + user.number : '';
    if (name) {
      const login = document.createElement('bdi');
      login.textContent = name;
      identity.append(login);
    }
    if (number) identity.append(document.createTextNode((name?' ':'') + number));
    identity.hidden = !name && !number;
    link.title = identity.textContent;
    render();
    onChange?.(active, Boolean(prev && prev !== userId));
  }
  async function refresh() {
    const seq = ++run;
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    let account;
    try {
      const r = await fetch(api + '/me',{credentials:'include',cache:'no-store',signal:controller.signal});
      if (r.ok) account = await r.json();
      else if ([401,403,404].includes(r.status)) account = null;
      else return;
    } catch { return; }
    finally { clearTimeout(timeout); }
    if (seq === run) apply(account);
  }
  function expired() { ++run; apply(null); }
  logout.onclick = async () => {
    logout.disabled = true;
    try {
      const r = await fetch(api + '/logout',{method:'POST',credentials:'include',
        headers:{'Content-Type':'application/json'},body:'{}'});
      if (!r.ok && r.status !== 401) throw new Error();
    } catch {
      logout.disabled = false;
      alert(labels[language()][3]);
      return;
    }
    expired();
    try { window.$chatwoot?.reset(); } catch {}
    location.reload();
  };
  function start(change) {
    onChange = change;
    render();
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('pageshow',e=>{ if (e.persisted) refresh(); });
    window.addEventListener('online',refresh);
    document.addEventListener('visibilitychange',()=>{ if (!document.hidden) refresh(); });
    refresh();
  }
  window.TolfAccountEntry = Object.freeze({start,expired});
})();
