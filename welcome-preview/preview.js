(() => {
'use strict';
const copy = {
  "ru": {
    "telegramLogin": "Войти через Telegram",
    "title": "VPN без подписки и лишних переключений",
    "benefit1Title": "Платите за гигабайты",
    "benefit1Text": "Покупайте трафик, когда он нужен.",
    "benefit2Title": "Остаток не сгорает",
    "benefit2Text": "Оплаченные гигабайты остаются у вас.",
    "benefit3Title": "Сначала попробуйте",
    "benefit3Text": "1 ГБ без карты, один раз на аккаунт.",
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
    "quickTitle": "Попробовать бесплатно",
    "quickDescription": "Быстрое подключение: подберём настройки для вашего устройства.",
    "quickFoot": "1 ГБ без банковской карты →",
    "yourRules": "ВАШИ НАСТРОЙКИ",
    "manualTitle": "Настроить самостоятельно",
    "manualDescription": "Выберите приложение, протокол и правила маршрутизации под свои задачи.",
    "manualFoot": "Для тех, кто хочет управлять деталями →",
    "footerMenu": "Меню",
    "footerVpn": "VPN",
    "footerPrivacy": "Конфиденциальность",
    "footerTerms": "Пользовательское соглашение",
    "footerContact": "Контакты",
    "footerWhy": "Почему TOLF?",
    "footerGuides": "Инструкции",
    "footerArchitecture": "Архитектура",
    "footerSitemap": "Карта сайта",
    "memberTitle": "Мой VPN",
    "connect": "Подключиться",
    "memberQuick": "Быстрая настройка на этом устройстве",
    "memberQuickFoot": "Использовать существующий аккаунт →",
    "pageTitle": "TOLF · Вариант главной страницы",
    "pathsTitle": "Как вам удобнее?"
  },
  "en": {
    "telegramLogin": "Sign in with Telegram",
    "title": "A VPN without subscriptions or constant switching",
    "benefit1Title": "Pay for gigabytes",
    "benefit1Text": "Buy traffic when you need it.",
    "benefit2Title": "Your balance never expires",
    "benefit2Text": "Unused paid gigabytes stay yours.",
    "benefit3Title": "Try it first",
    "benefit3Text": "1 GB, no card, once per account.",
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
    "quickTitle": "Try it free",
    "quickDescription": "Quick setup: we’ll find the right settings for your device.",
    "quickFoot": "1 GB, no payment card needed →",
    "yourRules": "YOUR SETTINGS",
    "manualTitle": "Set it up yourself",
    "manualDescription": "Choose the app, protocol and routing rules that suit your needs.",
    "manualFoot": "For those who want control over the details →",
    "footerMenu": "Menu",
    "footerVpn": "VPN",
    "footerPrivacy": "Privacy",
    "footerTerms": "User agreement",
    "footerContact": "Contact",
    "footerWhy": "Why TOLF?",
    "footerGuides": "Guides",
    "footerArchitecture": "Architecture",
    "footerSitemap": "Sitemap",
    "memberTitle": "My VPN",
    "connect": "Connect",
    "memberQuick": "Quick setup on this device",
    "memberQuickFoot": "Use your existing account →",
    "pageTitle": "TOLF · Homepage preview",
    "pathsTitle": "How would you like to connect?"
  },
  "lv": {
    "telegramLogin": "Pierakstīties ar Telegram",
    "title": "VPN bez abonēšanas un liekas pārslēgšanās",
    "benefit1Title": "Maksājiet par gigabaitiem",
    "benefit1Text": "Pērciet datus, kad tie nepieciešami.",
    "benefit2Title": "Atlikumam nav termiņa",
    "benefit2Text": "Neizmantotie gigabaiti paliek jums.",
    "benefit3Title": "Vispirms izmēģiniet",
    "benefit3Text": "1 GB bez kartes, vienu reizi kontam.",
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
    "quickTitle": "Izmēģināt bez maksas",
    "quickDescription": "Ātrā pieslēgšanās: piemeklēsim iestatījumus jūsu ierīcei.",
    "quickFoot": "1 GB bez maksājumu kartes →",
    "yourRules": "JŪSU IESTATĪJUMI",
    "manualTitle": "Iestatīt patstāvīgi",
    "manualDescription": "Izvēlieties savām vajadzībām atbilstošu lietotni, protokolu un maršrutēšanas noteikumus.",
    "manualFoot": "Tiem, kuri vēlas pārvaldīt detaļas →",
    "footerMenu": "Izvēlne",
    "footerVpn": "VPN",
    "footerPrivacy": "Privātums",
    "footerTerms": "Lietotāja līgums",
    "footerContact": "Kontakti",
    "footerWhy": "Kāpēc TOLF?",
    "footerGuides": "Instrukcijas",
    "footerArchitecture": "Arhitektūra",
    "footerSitemap": "Vietnes karte",
    "memberTitle": "Mans VPN",
    "connect": "Pieslēgties",
    "memberQuick": "Ātrā iestatīšana šajā ierīcē",
    "memberQuickFoot": "Izmantot esošo kontu →",
    "pageTitle": "TOLF · Sākumlapas variants",
    "pathsTitle": "Kā jums ērtāk?"
  }
};
const $=id=>document.getElementById(id);
const params=new URL(location.href).searchParams;
let lang=Object.hasOwn(copy,params.get('lang'))?params.get('lang'):'ru';
let member=false;
const t=key=>copy[lang][key];
function render(){
 document.documentElement.lang=lang;document.title=t('pageTitle');
 document.querySelectorAll('[data-copy]').forEach(node=>node.textContent=t(node.dataset.copy));
 document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
 document.querySelector('.languages').setAttribute('aria-label',({ru:'Язык',en:'Language',lv:'Valoda'})[lang]);
 document.querySelector('.brand').href='https://tolf.is/'+lang+'/';
 $('about-link').href='https://vpn.tolf.is/'+lang+'/';
 for(const link of document.querySelectorAll('[data-footer-route]')){
  const route=link.dataset.footerRoute;link.href='https://vpn.tolf.is/'+(route==='terms'&&lang==='ru'?'lv':lang)+'/'+route+(route==='guides'?'/':'.html');
 }
 for(const link of document.querySelectorAll('[data-home-route]'))link.href='https://tolf.is/'+lang+'/'+link.dataset.homeRoute+'.html';
 $('member-account-link').href='https://vpn.tolf.is/account/?lang='+lang;$('member-billing-link').href='https://vpn.tolf.is/billing/?lang='+lang;
 document.querySelector('.benefits').setAttribute('aria-label',({ru:'Преимущества TOLF',en:'TOLF benefits',lv:'TOLF priekšrocības'})[lang]);
 document.querySelector('.paths').setAttribute('aria-label',t('pathsTitle'));
 document.querySelector('.footer-links').setAttribute('aria-label',({ru:'Ссылки',en:'Footer',lv:'Saites'})[lang]);
 $('year').textContent=String(new Date().getFullYear());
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
 history.replaceState(null,'',url.pathname+url.search);
}
const footerMenu=document.querySelector('.footer-menu-toggle'),footerInner=document.querySelector('.footer-inner');
function closeFooter(){footerInner.classList.remove('menu-open');footerMenu.setAttribute('aria-expanded','false');}
footerMenu.onclick=()=>{const open=footerInner.classList.toggle('menu-open');footerMenu.setAttribute('aria-expanded',String(open));};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&footerInner.classList.contains('menu-open')){closeFooter();footerMenu.focus();}});
document.addEventListener('click',event=>{if(!footerInner.contains(event.target))closeFooter();});

// Both previews use the site's account form. The Telegram shortcut opens the same
// browser confirmation page as the Telegram link inside that form.
function accountUrl(mode, method, path) {
 const telegram = method === 'telegram';
 const next = path === 'manual' ? (telegram ? 'manual' : 'vpn') : path === 'quick' ? 'quick' : 'account';
 const query = new URLSearchParams({mode, lang, next});
 if (!telegram && (method === 'password' || method === 'passkey')) query.set('method', method);
 if (mode === 'signup') query.set('purpose', 'trial');
 const ref = params.get('ref');
 if (!telegram && /^[a-zA-Z0-9_-]{24}$/.test(ref || '')) query.set('ref', ref);
 return (telegram ? '/telegram/connect/' : '/welcome-preview/auth/') + '?' + query;
}
function setupUrl(path) {
 if (!member) return accountUrl('signup', 'password', path);
 return (path === 'quick' ? '/quick/' : '/') + '?lang=' + lang;
}

// Re-use the session already present in Safari. The landing page only needs the
// response status and never displays or saves the account data.
async function refreshSession() {
 let signedIn = false;
 try {
  const response = await fetch('https://api.tolf.is/me', {
   credentials:'include', cache:'no-store', signal:AbortSignal.timeout(8000)
  });
  signedIn = response.ok;
 } catch { /* The full account form also checks for an existing session. */ }
 if (member !== signedIn) {
  member = signedIn;
  render();
 }
}
for (const button of document.querySelectorAll('[data-lang]')) button.onclick=()=>{
 lang=button.dataset.lang;
 render();
};
for (const button of document.querySelectorAll('[data-method]')) button.onclick=()=>{
 location.assign(accountUrl('signin',button.dataset.method));
};
for (const button of document.querySelectorAll('[data-path]')) button.onclick=()=>{
 location.assign(setupUrl(button.dataset.path));
};
document.querySelector('[data-action=signup]').onclick=()=>location.assign(accountUrl('signup','password'));

// Preserve links shared during the previous review, without using a URL flag as a login.
const screen=params.get('screen');
if (['signin','signup','setup'].includes(screen)) {
 location.replace(accountUrl(screen==='signin'?'signin':'signup',params.get('method')||'password',params.get('path')));
 return;
}
render();
refreshSession();
window.addEventListener('pageshow',event=>{if(event.persisted)refreshSession();});
})();
