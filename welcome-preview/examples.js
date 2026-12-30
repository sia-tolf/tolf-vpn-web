(() => {
 'use strict';
 const translations = {
  ru: {
   title:'Один VPN, два маршрута', intro:'Вы открываете два сайта одновременно. TOLF выбирает маршрут для каждого по правилам профиля.',
   local:'Российский сайт', moscow:'Москва', russia:'Сайт видит IP России',
   foreign:'Зарубежный сайт', riga:'Рига', ny:'Нью-Йорк', latvia:'Сайт видит IP Латвии', usa:'Сайт видит IP США',
   via:'Маршрут зарубежного сайта', note:'Это пример. Ваши настройки VPN не изменятся.',
   balance:'Остаток не сгорает', carry:'После перерыва гигабайты остаются на счёте. Новый пакет прибавляется к остатку.',
   remaining:'На счёте', gb:'ГБ', step:'Действие', change:'Изменение', left:'Остаток',
   bought:'Купили пакет', used:'Использовали', break:'Три месяца без VPN', another:'Купили ещё пакет',
   replay:'Показать ещё раз', pause:'Приостановить анимацию', play:'Запустить анимацию', close:'Закрыть'
  },
  en: {
   title:'One VPN, two routes', intro:'Open two sites at once. TOLF routes each one according to the rules in your profile.',
   local:'Russian website', moscow:'Moscow', russia:'The site sees a Russian IP',
   foreign:'International website', riga:'Riga', ny:'New York', latvia:'The site sees a Latvian IP', usa:'The site sees a US IP',
   via:'Route for the international site', note:'This example does not change your VPN settings.',
   balance:'Your data never expires', carry:'Take a break and keep your unused data. Your next pack adds to the balance.',
   remaining:'Available', gb:'GB', step:'Activity', change:'Change', left:'Balance',
   bought:'Bought a pack', used:'Data used', break:'Three months without VPN', another:'Bought another pack',
   replay:'Play again', pause:'Pause animation', play:'Play animation', close:'Close'
  },
  lv: {
   title:'Viens VPN, divi maršruti', intro:'Atveriet divas vietnes vienlaikus. TOLF izvēlas katrai savu maršrutu atbilstoši profila noteikumiem.',
   local:'Krievijas vietne', moscow:'Maskava', russia:'Vietne redz Krievijas IP',
   foreign:'Citas valsts vietne', riga:'Rīga', ny:'Ņujorka', latvia:'Vietne redz Latvijas IP', usa:'Vietne redz ASV IP',
   via:'Ārvalstu vietnes maršruts', note:'Šis piemērs nemaina jūsu VPN iestatījumus.',
   balance:'Dati bez termiņa', carry:'Arī pēc pārtraukuma atlikums saglabājas. Jaunā datu paka tiek pieskaitīta atlikumam.',
   remaining:'Kontā', gb:'GB', step:'Darbība', change:'Izmaiņas', left:'Atlikums',
   bought:'Iegādājāties datu paku', used:'Izlietojāt', break:'Trīs mēneši bez VPN', another:'Iegādājāties vēl vienu paku',
   replay:'Rādīt vēlreiz', pause:'Apturēt animāciju', play:'Atskaņot animāciju', close:'Aizvērt'
  }
 };
 const $=id=>document.getElementById(id);
 const copy=()=>translations[document.documentElement.lang]||translations.ru;
 const routing=$('routing-example'), balance=$('balance-example');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const places=[...routing.querySelectorAll('[data-city]')];
 const motion=$('motion');
 const packets=[...routing.querySelectorAll('.packet')];
 const rows=[...balance.querySelectorAll('tbody tr')];
 const counter=$('counter');
 let active=null, frame=0, elapsed=0, playing=false;

 // Sample once in viewBox coordinates so the packets stay round on any screen.
 const paths=[...routing.querySelectorAll('.fork path')].map(path=>{
  const length=path.getTotalLength();
  return Array.from({length:181},(_,i)=>path.getPointAtLength(length*i/180));
 });
 function paintRoutes(){
  const phase=(elapsed%2300)/2300;
  const step=Math.min(1,phase*1.22);
  packets.forEach((packet,i)=>{
   const point=paths[i][Math.round(180*step)];
   packet.style.left=point.x/2+'%';
   packet.style.top=point.y/2+'%';
   packet.style.opacity=String(Math.max(0,Math.min(1,step*9,(1-step)*10)));
  });
  routing.classList.toggle('arrived',step>.91 && phase<.98);
 }
 function move(on){
  cancelAnimationFrame(frame);
  playing=on;
  motion.setAttribute('aria-label',on?copy().pause:copy().play);
  motion.title=motion.getAttribute('aria-label');
  motion.classList.toggle('stopped',!on);
  paintRoutes();
  if(!on) return;
  let previous=performance.now();
  function animate(now){
   elapsed+=Math.max(0,Math.min(now-previous,80));
   previous=now;
   paintRoutes();
   frame=requestAnimationFrame(animate);
  }
  frame=requestAnimationFrame(animate);
 }
 function chooseCity(city){
  const t=copy();
  places.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.city===city)));
  $('foreign-city').textContent=t[city];
  $('foreign-ip').textContent=city==='ny'?t.usa:t.latvia;
  $('riga-art').toggleAttribute('hidden',city==='ny');
  $('ny-art').toggleAttribute('hidden',city!=='ny');
  if(!reduce.matches && routing.open){
   routing.querySelector('.site.abroad').animate([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  }
 }
 for(const button of places)button.onclick=()=>chooseCity(button.dataset.city);
 motion.onclick=()=>move(!playing);

 // The table is always readable, including when motion is disabled.
 function showBalance(){
  cancelAnimationFrame(frame);
  const t=copy(), start=performance.now();
  let current=-1;
  rows.forEach(row=>row.querySelectorAll('td').forEach(cell=>{
   cell.textContent=cell.textContent.split(' ')[0]+' '+t.gb;
  }));
  function tick(now){
   const position=reduce.matches?4:Math.max(0,now-start)/1190;
   const index=Math.min(3,Math.floor(position));
   if(index!==current){
    rows.forEach((row,i)=>row.classList.toggle('current',i===index));
    current=index;
   }
   const from=index?parseInt(rows[index-1].lastElementChild.textContent,10):0;
   const end=parseInt(rows[index].lastElementChild.textContent,10);
   const fraction=1-Math.pow(1-Math.min(1,(position-index)*1.75),3);
   counter.textContent=String(Math.round(from+(end-from)*fraction));
   if(position<3.6)frame=requestAnimationFrame(tick);
  }
  $('replay').hidden=reduce.matches;
  tick(start);
 }
 $('replay').onclick=showBalance;
 function start(){
  if(active===routing){
   elapsed=reduce.matches?920:0;
   move(!reduce.matches);
  }else if(active===balance)showBalance();
 }
 reduce.addEventListener('change',start);
 function sync(){
  const next=location.hash==='#routing'?routing:location.hash==='#balance'?balance:null;
  if(active===next)return;
  cancelAnimationFrame(frame);
  if(active)active.close();
  active=next;
  if(!active)return;
  const t=copy();
  for(const node of active.querySelectorAll('[data-example]'))node.textContent=t[node.dataset.example];
  active.querySelector('[data-close]').setAttribute('aria-label',t.close);
  if(active===routing)chooseCity('riga');
  active.showModal();
  active.scrollTop=0;
  start();
 }
 function dismiss(){
  if(history.state?.example===location.hash){
   history.back();
  }else{
   history.replaceState(null,'',location.pathname+location.search);
   sync();
  }
 }
 for(const link of document.querySelectorAll('.benefits a[aria-haspopup]')){
  link.addEventListener('click',event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   history.pushState({example:link.hash},'',link.hash);
   sync();
  });
 }
 for(const dialog of [routing,balance]){
  dialog.querySelector('[data-close]').onclick=dismiss;
  dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
  dialog.addEventListener('click',event=>{
   if(event.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss();
  });
 }
 window.addEventListener('hashchange',sync);
 window.addEventListener('popstate',sync);
 sync();
})();
