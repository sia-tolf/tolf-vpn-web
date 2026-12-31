(() => {
 'use strict';
 const messages={
  ru:{
   title:'Цены и калькулятор VPN',back:'Назад к VPN',error:'Цены не загрузились. Обновите страницу.',
   choose:'Объём пакета',gb:'ГБ',base:'Для сравнения',save:'Экономия',
   packHelp:'Выберите пакет для расчёта. Экономия указана по сравнению с покупкой того же объёма пакетами по 50 ГБ.',
   usage:'Ваш день с VPN',web:'Сайты и переписка',music:'Музыка',sd:'Видео SD',hd:'Видео HD',calls:'Видеозвонки',
   min:'мин',hour:'ч',none:'0 мин',days:'дн.',months:'мес.',noUse:'Выберите время использования',time:'хватит примерно на',
   monthly:'За 30 дней',value:'Стоимость расхода',once:'Цена пакета',
   rates:'Учитывайте только время с VPN. Расход примерный и зависит от качества видео, настроек приложений и фонового трафика.',
   sub:'Ваш нынешний VPN, € в месяц',compareHelp:'Введите сумму, чтобы сравнить расходы за год. Это необязательно.',
   invalid:'Введите сумму от 0 до 999 999,99 € с точностью до цента.',
   cheaper:'С TOLF за год вы сэкономите',dearer:'Ваша подписка дешевле за год на',equal:'За год расходы одинаковые',
   subscription:'Подписка',left:'Останется',connect:'К выбору подключения',more:'Как считаем расход и стоимость',
   math:'За месяц принимаем 30 дней. Умножаем время на примерный расход в час и складываем результаты. Считаем входящий и исходящий трафик через VPN. 1 ГБ равен 1000 МБ. Стоимость расхода за месяц рассчитываем по цене гигабайта в выбранном пакете.',
   annual:'Для сравнения берём 12 таких месяцев. Считаем целые пакеты выбранного размера с нулевого баланса, без пробного трафика. Неиспользованные гигабайты останутся на счёте.'
  },
  en:{
   title:'VPN prices and calculator',back:'Back to VPN',error:'Prices could not be loaded. Please reload this page.',
   choose:'Pack size',gb:'GB',base:'Reference pack',save:'Save',
   packHelp:'Choose a pack to estimate usage. Savings are compared with buying the same amount of data in 50 GB packs.',
   usage:'Your day with VPN',web:'Browsing and messaging',music:'Music',sd:'SD video',hd:'HD video',calls:'Video calls',
   min:'min',hour:'h',none:'0 min',days:'days',months:'mo',noUse:'Choose your daily usage',time:'will last about',
   monthly:'In 30 days',value:'Cost of data used',once:'Pack price',
   rates:'Include only time spent using VPN. Actual usage varies with video quality, app settings and background traffic.',
   sub:'Your current VPN, € per month',compareHelp:'Enter a price to compare annual costs. This is optional.',
   invalid:'Enter an amount between €0 and €999,999.99 with up to two decimals.',
   cheaper:'Annual savings with TOLF',dearer:'Annual savings with your subscription',equal:'Both cost the same per year',
   subscription:'Subscription',left:'Data left',connect:'Choose how to connect',more:'How estimates are calculated',
   math:'We use 30 days per month. Each daily duration is multiplied by its estimated hourly rate and the results are added together. Both downloads and uploads over VPN count. 1 GB equals 1000 MB. The cost of data used is based on the unit price of the selected pack.',
   annual:'We compare 12 such months, buying whole packs of the chosen size from a zero balance without trial data. The remaining data stays in your account.'
  },
  lv:{
   title:'VPN cenas un kalkulators',back:'Atpakaļ uz VPN',error:'Neizdevās ielādēt cenas. Pārlādējiet lapu.',
   choose:'Datu pakas apjoms',gb:'GB',base:'Salīdzinājuma paka',save:'Ietaupījums',
   packHelp:'Izvēlieties datu paku aprēķinam. Ietaupījums aprēķināts, salīdzinot ar tāda paša apjoma iegādi 50 GB pakās.',
   usage:'Jūsu diena ar VPN',web:'Vietnes un sarakste',music:'Mūzika',sd:'SD video',hd:'HD video',calls:'Videozvani',
   min:'min',hour:'h',none:'0 min',days:'d.',months:'mēn.',noUse:'Izvēlieties lietošanas laiku',time:'pietiks aptuveni',
   monthly:'30 dienās',value:'Patēriņa izmaksas',once:'Pakas cena',
   rates:'Norādiet tikai laiku ar ieslēgtu VPN. Patēriņš ir aptuvens un atkarīgs no video kvalitātes, lietotņu iestatījumiem un datu pārraides fonā.',
   sub:'Jūsu pašreizējais VPN, € mēnesī',compareHelp:'Ievadiet cenu, lai salīdzinātu gada izmaksas. Tas nav obligāti.',
   invalid:'Ievadiet summu no 0 līdz 999 999,99 € ar precizitāti līdz centam.',
   cheaper:'Ar TOLF gadā ietaupīsiet',dearer:'Ar savu abonementu gadā ietaupīsiet',equal:'Gada izmaksas ir vienādas',
   subscription:'Abonements',left:'Atlikums',connect:'Izvēlēties pieslēguma veidu',more:'Kā aprēķinām izmaksas un patēriņu',
   math:'Mēnesī pieņemam 30 dienas. Katras darbības ilgumu reizinām ar aptuveno patēriņu stundā un rezultātus saskaitām. Uzskaitām gan saņemtos, gan nosūtītos datus caur VPN. 1 GB ir 1000 MB. Izmantoto datu izmaksas nosaka gigabaita cena izvēlētajā pakā.',
   annual:'Salīdzinām 12 šādus mēnešus. Iegādājamies veselas izvēlētā apjoma pakas ar sākotnējo atlikumu 0 GB, bez izmēģinājuma datiem. Neizmantotie dati paliek kontā.'
  }
 };
 const $=id=>document.getElementById(id);
 const packs=[...document.querySelectorAll('.pack')];
 const subscription=$('subscription');
 const rates={web:150,music:150,sd:700,hd:3000,calls:1400}; // Estimated decimal MB/hour.
 const initial={web:60,sd:30};
 const query=new URL(location.href).searchParams;
 let saved;
 try { saved = localStorage.getItem('tolfLanguage'); } catch {}
 let lang = [query.get('lang'), saved, navigator.language?.slice(0,2)].find(l=>Object.hasOwn(messages,l)) || 'en';
 let t,decimal,price,unit;
 const gb=mb=>decimal.format(mb/1000)+' '+t.gb;
 const euro=cents=>price.format(cents/100);
 const quote=window.TolfPricingCurve?.quote;
 function compare(pack,monthly){
  const value=subscription.value.trim();
  const valid=/^(?:\d{1,6}(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(value);
  subscription.setAttribute('aria-invalid',String(!!value&&!valid));
  $('comparison').hidden=!valid;
  $('compare-help').hidden=valid;
  $('compare-help').textContent=value?t.invalid:t.compareHelp;
  if(!valid)return;
  const [whole,fraction='']=value.split(/[.,]/);
  const annual=(Number(whole)*100+Number(fraction.padEnd(2,'0')))*12;
  const yearMB=monthly*12;
  const count=Math.ceil(yearMB/(pack.gb*1000));
  const cash=count*pack.cents;
  const difference=annual-cash;
  $('difference').textContent=difference===0?t.equal:(difference>0?t.cheaper:t.dearer)+' '+euro(Math.abs(difference));
  $('year-total').textContent=t.subscription+' '+euro(annual)+' · TOLF '+euro(cash);
  $('year-left').textContent=count+' × '+pack.gb+' '+t.gb+' · '+t.left+' '+gb(count*pack.gb*1000-yearMB);
 }
 function calculate(){
  const pack=quote(Number(document.querySelector('[name=pack]:checked').value));
  // With quarter-hour options, 30 days of each activity always yield whole MB.
  const monthly=Object.entries(rates).reduce((sum,[key,rate])=>sum+Number($(key).value)*rate*30/60,0);
  const volume=pack.gb*1000;
  $('duration-title').textContent=pack.gb+' '+t.gb+(monthly?' '+t.time:'');
  if(!monthly)$('duration').textContent=t.noUse;
  else{
   const inDays=monthly>volume;
   const amount=volume/monthly*(inDays?30:1);
   $('duration').textContent=decimal.format(Math.round(amount*10)/10)+' '+(inDays?t.days:t.months);
  }
  $('usage').textContent=gb(monthly);
  $('cost').textContent=euro(Math.round(monthly*pack.cents/volume));
  $('once').textContent=euro(pack.cents);
  compare(pack,monthly);
 }
 function render(){
  t=messages[lang];
  const locale={ru:'ru-RU',en:'en-IE',lv:'lv-LV'}[lang];
  decimal=new Intl.NumberFormat(locale,{maximumFractionDigits:3});
  price=new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'});
  unit=new Intl.NumberFormat(locale,{style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:4});
  window.welcomeChrome.render(lang);
  document.title='TOLF · '+t.title;
  const home=window.welcomeChrome.link('/',lang);
  document.querySelector('.price-back').href=$('about-link').href=home;
  document.querySelector('.continue').href=home+'#welcome-workspace';
  for(const node of document.querySelectorAll('[data-price]'))node.textContent=t[node.dataset.price];
  if(typeof quote!=='function'){
   $('pricing-error').hidden=false;
   return;
  }
  document.querySelector('.packs').setAttribute('aria-label',t.choose);
  const reference=quote(50);
  for(const card of packs){
   const pack=quote(Number(card.querySelector('input').value));
   const savings=reference.cents*(pack.gb/reference.gb)-pack.cents;
   card.querySelector('.size').textContent=pack.gb+' '+t.gb;
   card.querySelector('.amount').textContent=euro(pack.cents);
   card.querySelector('.unit').textContent=unit.format(pack.unitEuros)+' / '+t.gb;
   card.querySelector('.saving').textContent=savings?t.save+' '+euro(savings):t.base;
  }
  for(const [key,rate] of Object.entries(rates)){
   const select=$(key);
   const selected=select.value||String(initial[key]||0);
   $(key+'-rate').textContent=gb(rate)+'/'+t.hour;
   select.replaceChildren();
   for(const minutes of [0,15,30,60,120,240,480]){
    const label=minutes===0?t.none:minutes<60?minutes+' '+t.min:minutes/60+' '+t.hour;
    select.add(new Option(label,String(minutes)));
   }
   select.value=selected;
  }
  subscription.placeholder=decimal.format(1.1).includes(',')?'0,00':'0.00';
  calculate();
  $('price-content').hidden=false;
 }
 for(const button of document.querySelectorAll('[data-lang]'))button.onclick=()=>{
  lang=button.dataset.lang;
  try { localStorage.setItem('tolfLanguage',lang); } catch {}
  const url=new URL(location.href);
  url.searchParams.set('lang',lang);
  history.replaceState(null,'',url);
  render();
 };
 subscription.addEventListener('input',calculate);
 $('price-content').addEventListener('change',calculate);
 render();
})();
