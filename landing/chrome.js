(() => {
'use strict';
const labels = {
  "ru": {
    "footerMenu": "Меню",
    "footerVpn": "VPN",
    "footerPrivacy": "Конфиденциальность",
    "footerTerms": "Пользовательское соглашение",
    "footerContact": "Контакты",
    "footerWhy": "Почему TOLF?",
    "footerGuides": "Инструкции",
    "footerArchitecture": "Архитектура",
    "footerSitemap": "Карта сайта"
  },
  "en": {
    "footerMenu": "Menu",
    "footerVpn": "VPN",
    "footerPrivacy": "Privacy",
    "footerTerms": "User agreement",
    "footerContact": "Contact",
    "footerWhy": "Why TOLF?",
    "footerGuides": "Guides",
    "footerArchitecture": "Architecture",
    "footerSitemap": "Sitemap"
  },
  "lv": {
    "footerMenu": "Izvēlne",
    "footerVpn": "VPN",
    "footerPrivacy": "Privātums",
    "footerTerms": "Lietotāja līgums",
    "footerContact": "Kontakti",
    "footerWhy": "Kāpēc TOLF?",
    "footerGuides": "Instrukcijas",
    "footerArchitecture": "Arhitektūra",
    "footerSitemap": "Vietnes karte"
  }
};
const $=id=>document.getElementById(id);
function render(lang){
 document.documentElement.lang=lang;
 for(const el of document.querySelectorAll('[data-nav]'))el.textContent=labels[lang][el.dataset.nav];
 document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
 document.querySelector('.languages').setAttribute('aria-label',({ru:'Язык',en:'Language',lv:'Valoda'})[lang]);
 document.querySelector('.brand').setAttribute('aria-label',({ru:'Главная TOLF',en:'TOLF home',lv:'TOLF sākumlapa'})[lang]);
 document.querySelector('.brand').href='https://tolf.is/'+lang+'/';
 $('about-link').href='https://vpn.tolf.is/'+lang+'/';
 for(const link of document.querySelectorAll('[data-footer-route]')){
  const route=link.dataset.footerRoute;link.href='https://vpn.tolf.is/'+(route==='terms'&&lang==='ru'?'lv':lang)+'/'+route+(route==='guides'?'/':'.html');
 }
 for(const link of document.querySelectorAll('[data-home-route]'))link.href='https://tolf.is/'+lang+'/'+link.dataset.homeRoute+'.html';
 document.querySelector('.footer-links').setAttribute('aria-label',({ru:'Ссылки',en:'Footer',lv:'Saites'})[lang]);
 $('year').textContent=String(new Date().getFullYear());
}
function link(path,lang){
 const query=new URLSearchParams({lang});
 const ref=new URL(location.href).searchParams.get('ref');
 if(/^[a-zA-Z0-9_-]{24}$/.test(ref||''))query.set('ref',ref);
 return path+'?'+query;
}
const footerMenu=document.querySelector('.footer-menu-toggle'),footerInner=document.querySelector('.footer-inner');
function closeFooter(){footerInner.classList.remove('menu-open');footerMenu.setAttribute('aria-expanded','false');}
footerMenu.onclick=()=>{const open=footerInner.classList.toggle('menu-open');footerMenu.setAttribute('aria-expanded',String(open));};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&footerInner.classList.contains('menu-open')){closeFooter();footerMenu.focus();}});
document.addEventListener('click',event=>{if(!footerInner.contains(event.target))closeFooter();});

window.welcomeChrome=Object.freeze({render,link});
})();
