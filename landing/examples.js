(() => {
 'use strict';
 const translations = {
  ru: {
   title:'Один VPN, три маршрута', intro:'Вы открываете три сайта одновременно. Каждый видит IP-адрес выбранного для него сервера TOLF.',
   outbound:'От вас к сайту', inbound:'От сайта к вам',
   ruSites:'Российские сайты', moscow:'Москва, Россия',
   usSites:'Американские сайты', ny:'Нью-Йорк, США',
   euSites:'Европейские сайты', riga:'Рига, Латвия',
   note:'Это пример. Маршруты зависят от правил вашего профиля.',
   balance:'Остаток не сгорает', carry:'После перерыва гигабайты остаются на счёте. Новый пакет прибавляется к остатку.',
   remaining:'На счёте', gb:'ГБ', step:'Действие', change:'Изменение', left:'Остаток',
   bought:'Купили пакет', used:'Использовали', break:'Три месяца без VPN', another:'Купили ещё пакет',
   replay:'Показать ещё раз', pause:'Приостановить анимацию', play:'Запустить анимацию', close:'Закрыть'
  },
  en: {
   title:'One VPN, three routes', intro:'Open three sites at once. Each one sees the IP address of the server TOLF selects for it.',
   outbound:'To the website', inbound:'Back to you',
   ruSites:'Russian websites', moscow:'Moscow, Russia',
   usSites:'US websites', ny:'New York, USA',
   euSites:'European websites', riga:'Riga, Latvia',
   note:'This is an example. Your routes depend on the rules in your profile.',
   balance:'Your data never expires', carry:'Take a break and keep your unused data. Your next pack adds to the balance.',
   remaining:'Available', gb:'GB', step:'Activity', change:'Change', left:'Balance',
   bought:'Bought a pack', used:'Data used', break:'Three months without VPN', another:'Bought another pack',
   replay:'Play again', pause:'Pause animation', play:'Play animation', close:'Close'
  },
  lv: {
   title:'Viens VPN, trīs maršruti', intro:'Atveriet trīs vietnes vienlaikus. Katra vietne redz tā servera IP adresi, kuru TOLF tai izvēlas.',
   outbound:'Uz vietni', inbound:'No vietnes',
   ruSites:'Krievijas vietnes', moscow:'Maskava, Krievija',
   usSites:'ASV vietnes', ny:'Ņujorka, ASV',
   euSites:'Eiropas vietnes', riga:'Rīga, Latvija',
   note:'Šis ir piemērs. Maršruti ir atkarīgi no jūsu profila noteikumiem.',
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
 const motion=$('motion');
 const rows=[...balance.querySelectorAll('tbody tr')];
 const counter=$('counter');
 let active=null, frame=0, elapsed=0, playing=false;

 // Use CSS pixels so arrowheads keep their proportions on narrow screens.
 const diagram=routing.querySelector('.fork svg');
 const phone=routing.querySelector('.handset');
 const routes=[...diagram.querySelectorAll('.route')].map((route,i)=>({
  site:routing.querySelectorAll('.site')[i],
  line:phone.querySelectorAll('.phone-line')[i],
  lanes:[...route.children].map(group=>({
   reverse:group.classList.contains('inbound'),
   path:group.querySelector('.lane'),
   arrow:group.querySelector('.arrow')
  }))
 }));
 let width=0, scale=1;
 function layoutRoutes(){
  if(active!==routing || !routing.open)return;
  const box=diagram.getBoundingClientRect();
  width=box.width;
  if(!width)return;
  scale=Math.max(.5,Math.min(1,width/202));
  const spread=Math.min(box.height*.14,phone.getBoundingClientRect().height*.24);
  const gap=Math.min(spread*.255,10.5*scale+1);
  routes.forEach(({site,lanes},i)=>{
   const card=site.getBoundingClientRect();
   const start=box.height/2+(i-1)*spread;
   const end=card.top+card.height/2-box.top;
   for(const lane of lanes){
    const offset=lane.reverse?gap:-gap;
    lane.start=start+offset;
    lane.dy=end-start;
    // Keep the two lanes separate on the steeper curves of narrow displays.
    lane.bow=offset*(Math.hypot(1,1.5*lane.dy/width)-1);
    const y=lane.start, z=y+lane.dy, b=lane.bow*4/3;
    lane.path.setAttribute('d',`M0 ${y} C${width/3} ${y+b} ${2*width/3} ${z+b} ${width} ${z}`);
   }
  });
  paintRoutes();
 }
 function drawArrow(lane,progress){
  const t=lane.reverse?1-progress:progress;
  // Evaluate the lane's cubic and its tangent without measuring layout on each frame.
  const y=lane.start+lane.dy*t*t*(3-2*t)+4*lane.bow*t*(1-t);
  const slope=6*lane.dy*t*(1-t)+4*lane.bow*(1-2*t);
  const angle=Math.atan2(slope,width)*180/Math.PI+(lane.reverse?180:0);
  lane.arrow.setAttribute('transform',`translate(${width*t} ${y}) rotate(${angle}) scale(${scale})`);
  lane.arrow.setAttribute('opacity',Math.min(1,progress*7,(1-progress)*7));
 }
 function paintRoutes(){
  if(!width)return;
  const phase=(elapsed%2400)/2400;
  routes.forEach(({site,line,lanes},i)=>{
   for(const lane of lanes){
    const progress=(phase+1-i*.09-(lane.reverse ? .12 : 0))%1;
    drawArrow(lane,progress);
    (lane.reverse?line:site).classList.toggle(lane.reverse?'received':'arrived',progress>.94||progress<.055);
   }
  });
 }
 if(window.ResizeObserver){
  const observer=new ResizeObserver(layoutRoutes);
  observer.observe(diagram);
  observer.observe(phone);
 }else window.addEventListener('resize',layoutRoutes);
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
   elapsed=reduce.matches?1320:984;
   layoutRoutes();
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
