(() => {
'use strict';
const copy = {
  "ru": {
    "telegramLogin": "Войти через Telegram",
    "title": "VPN без подписки и лишних переключений",
    "benefit1Title": "Автоматическая маршрутизация",
    "benefit1Text": "Открывайте сайты разных стран без переключения VPN.",
    "benefit2Title": "Оплата за гигабайты",
    "benefit2Text": "Покупайте трафик, когда он нужен. Ежемесячной платы нет.",
    "benefit3Title": "Остаток не сгорает",
    "benefit3Text": "Даже через год вы сможете использовать оставшиеся гигабайты.",
    "signIn": "Войти",
    "password": "Логин и пароль",
    "signInNote": "Выберите способ входа, который вы уже используете в TOLF.",
    "newHere": "Впервые здесь?",
    "create": "Создать аккаунт",
    "memberAccount": "Ваш аккаунт",
    "signedIn": "Вы уже вошли в TOLF",
    "memberNote": "Устройства и остаток трафика можно посмотреть в личном кабинете.",
    "myAccount": "Мой аккаунт →",
    "billing": "Трафик и оплата →",
    "recommended": "БЫСТРЫЙ СТАРТ",
    "quickTitle": "Попробовать 1 ГБ бесплатно",
    "quickDescription": "Подберём настройки для вашего устройства.",
    "quickFoot": "Без карты, один раз на аккаунт →",
    "yourRules": "ВАШИ НАСТРОЙКИ",
    "manualTitle": "Настроить самостоятельно",
    "manualDescription": "Выберите приложение, протокол и правила маршрутизации под свои задачи.",
    "manualFoot": "Для тех, кто хочет управлять деталями →",
    "memberTitle": "Мой VPN",
    "connect": "Подключиться",
    "memberQuick": "Быстрая настройка на этом устройстве",
    "memberQuickFoot": "Использовать существующий аккаунт →",
    "pathsTitle": "Как вам удобнее?",
    "benefit1Action": "Как это работает?",
    "benefit2Action": "Цены и калькулятор",
    "benefit3Action": "Пример расчёта"
  },
  "en": {
    "telegramLogin": "Sign in with Telegram",
    "title": "A VPN without subscriptions or constant switching",
    "benefit1Title": "Automatic routing",
    "benefit1Text": "Open websites from different countries without switching VPN servers.",
    "benefit2Title": "Pay by the gigabyte",
    "benefit2Text": "Buy data when you need it. There is no monthly fee.",
    "benefit3Title": "Your data never expires",
    "benefit3Text": "Take a year off and your unused gigabytes will still be there.",
    "signIn": "Sign in",
    "password": "Username and password",
    "signInNote": "Choose the sign-in method you already use for TOLF.",
    "newHere": "New here?",
    "create": "Create an account",
    "memberAccount": "Your account",
    "signedIn": "You are signed in to TOLF",
    "memberNote": "You can view your devices and remaining data in your account.",
    "myAccount": "My account →",
    "billing": "Traffic and payments →",
    "recommended": "QUICK START",
    "quickTitle": "Try 1 GB for free",
    "quickDescription": "We’ll choose the settings for your device.",
    "quickFoot": "No card required, once per account →",
    "yourRules": "YOUR SETTINGS",
    "manualTitle": "Set it up yourself",
    "manualDescription": "Choose the app, protocol and routing rules that suit your needs.",
    "manualFoot": "For those who want control over the details →",
    "memberTitle": "My VPN",
    "connect": "Connect",
    "memberQuick": "Quick setup on this device",
    "memberQuickFoot": "Use your existing account →",
    "pathsTitle": "How would you like to connect?",
    "benefit1Action": "How does it work?",
    "benefit2Action": "Prices and calculator",
    "benefit3Action": "See an example"
  },
  "lv": {
    "telegramLogin": "Pierakstīties ar Telegram",
    "title": "VPN bez abonēšanas un liekas pārslēgšanās",
    "benefit1Title": "Automātiska maršrutēšana",
    "benefit1Text": "Atveriet dažādu valstu vietnes, nepārslēdzot VPN serverus.",
    "benefit2Title": "Maksa par gigabaitiem",
    "benefit2Text": "Pērciet datus, kad tie ir vajadzīgi. Nav ikmēneša maksas.",
    "benefit3Title": "Dati bez termiņa",
    "benefit3Text": "Atlikušos gigabaitus varēsiet izmantot arī pēc gada.",
    "signIn": "Ienākt",
    "password": "Lietotājvārds un parole",
    "signInNote": "Izvēlieties veidu, kā parasti piesakāties TOLF.",
    "newHere": "Pirmo reizi šeit?",
    "create": "Izveidot kontu",
    "memberAccount": "Jūsu konts",
    "signedIn": "Jūs jau esat pieteicies TOLF",
    "memberNote": "Ierīces un atlikušo datu apjomu varat apskatīt savā kontā.",
    "myAccount": "Mans konts →",
    "billing": "Dati un maksājumi →",
    "recommended": "ĀTRAIS STARTS",
    "quickTitle": "Izmēģiniet 1 GB bez maksas",
    "quickDescription": "Piemeklēsim iestatījumus jūsu ierīcei.",
    "quickFoot": "Bez kartes, vienu reizi katram kontam →",
    "yourRules": "JŪSU IESTATĪJUMI",
    "manualTitle": "Iestatīt patstāvīgi",
    "manualDescription": "Izvēlieties savām vajadzībām atbilstošu lietotni, protokolu un maršrutēšanas noteikumus.",
    "manualFoot": "Tiem, kuri vēlas pārvaldīt detaļas →",
    "memberTitle": "Mans VPN",
    "connect": "Pieslēgties",
    "memberQuick": "Ātrā iestatīšana šajā ierīcē",
    "memberQuickFoot": "Izmantot esošo kontu →",
    "pathsTitle": "Kā jums ērtāk?",
    "benefit1Action": "Kā tas darbojas?",
    "benefit2Action": "Cenas un kalkulators",
    "benefit3Action": "Aprēķina piemērs"
  }
};
const $=id=>document.getElementById(id);
const params=new URL(location.href).searchParams;
let saved;
try { saved=localStorage.getItem('tolfLanguage'); } catch {}
const explicit=[params.get('lang'), saved].find(l=>Object.hasOwn(copy,l));
let lang=explicit || (['ru','lv'].includes(navigator.language?.slice(0,2)) ? navigator.language.slice(0,2) : 'en');
let languageChosen=false;
let member=false;
const t=key=>copy[lang][key];
function render(){
 const chrome=window.welcomeChrome;
 chrome.render(lang);
 for(const a of document.querySelectorAll('[data-prices]'))a.href=chrome.link('/prices/',lang);
 document.querySelectorAll('[data-copy]').forEach(node=>node.textContent=t(node.dataset.copy));
 $('member-account-link').href='https://vpn.tolf.is/account/?lang='+lang;$('member-billing-link').href='https://vpn.tolf.is/billing/?lang='+lang;
 document.querySelector('.benefits').setAttribute('aria-label',({ru:'Преимущества TOLF',en:'TOLF benefits',lv:'TOLF priekšrocības'})[lang]);
 document.querySelector('.paths').setAttribute('aria-label',t('pathsTitle'));
 document.querySelector('.signin').hidden=member;document.querySelector('.member-card').hidden=!member;
 document.querySelector('.benefits').hidden=member;
 $('page-title').textContent=t(member?'memberTitle':'title');
 const quick=document.querySelector('[data-path=quick]');
 quick.querySelector('.path-title').textContent=t(member?'connect':'quickTitle');
 quick.querySelector('.path-description').textContent=t(member?'memberQuick':'quickDescription');
 quick.querySelector('.card-bottom').textContent=t(member?'memberQuickFoot':'quickFoot');
 const url=new URL(location.href);
 url.searchParams.set('lang',lang);
 for(const name of ['state','screen','path','method'])url.searchParams.delete(name);
 history.replaceState(null,'',url.pathname+url.search+url.hash);
}
// Keep the requested setup path through all three sign-in methods.
function accountUrl(mode, method, path) {
 const telegram = method === 'telegram';
 const next = path === 'manual' ? (telegram ? 'manual' : 'vpn') : path === 'quick' ? 'quick' : 'account';
 const query = new URLSearchParams({mode, lang, next});
 if (!telegram) query.set('from','vpn');
 if (!telegram && (method === 'password' || method === 'passkey')) query.set('method', method);
 if (mode === 'signup') query.set('purpose', 'trial');
 const ref = params.get('ref');
 if (!telegram && /^[a-zA-Z0-9_-]{24}$/.test(ref || '')) query.set('ref', ref);
 return (telegram ? '/telegram/connect/' : '/auth/') + '?' + query;
}
function setupUrl(path) {
 if (!member) return accountUrl('signup', 'password', path);
 return (path === 'quick' ? '/quick/?lang=' : '/my-vpn/?mode=manual&lang=') + lang;
}

// Account state is read from the server. Query flags never establish a session.
let sessionRequest=0;
async function refreshSession() {
 const n=++sessionRequest;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),8000);
 try {
  const response=await fetch('https://api.tolf.is/me',{
   credentials:'include',cache:'no-store',signal:controller.signal
  });
  if (!response.ok && response.status!==401 && response.status!==403) return;
  const active=response.ok && (await response.json()).authenticated!==false;
  if (n===sessionRequest && active!==member) { member=active;render(); }
 } catch { /* The account and setup pages also check the session. */ }
 finally { clearTimeout(timer); }
}
async function localize() {
 if (explicit) return;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2500);
 try {
  const r=await fetch('https://api.tolf.is/client-country',{credentials:'omit',cache:'no-store',signal:controller.signal});
  if (!r.ok) return;
  const {countryCode}=await r.json();
  if (languageChosen || !countryCode) return;
  lang=countryCode==='LV'?'lv':['RU','KZ','UA','BY'].includes(countryCode)?'ru':'en';
  render();
 } catch {} finally { clearTimeout(timer); }
}
for (const button of document.querySelectorAll('[data-lang]')) button.onclick=()=>{
 languageChosen=true;
 lang=button.dataset.lang;
 try { localStorage.setItem("tolfLanguage",lang); } catch {}
 render();
};
for (const button of document.querySelectorAll('[data-method]')) button.onclick=()=>{
 location.assign(accountUrl('signin',button.dataset.method));
};
for (const button of document.querySelectorAll('[data-path]')) button.onclick=()=>{
 location.assign(setupUrl(button.dataset.path));
};
document.querySelector('[data-action=signup]').onclick=()=>location.assign(accountUrl('signup','password'));

// Keep shared links to a specific sign-in or registration step working.
const screen=params.get('screen');
if (['signin','signup','setup'].includes(screen)) {
 location.replace(accountUrl(screen==='signin'?'signin':'signup',params.get('method')||'password',params.get('path')));
 return;
}
render();
localize();
refreshSession();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshSession();});
window.addEventListener('DOMContentLoaded',()=>{
 const control=document.querySelector('footer > .tolf-visits-settings');
 if (control) $('footer-links').append(control);
});
window.addEventListener('pageshow',event=>{if(event.persisted)refreshSession();});
})();
