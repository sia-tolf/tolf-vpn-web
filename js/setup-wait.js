// Initial reads never take focus or lock the platform and setup controls.
(()=>{
 const status=document.getElementById('setupWait');
 const label=status.querySelector('span'),clock=status.querySelector('time');
 const pending=new Map();
 let interval,started;
 function tick(){
  const elapsed=Math.floor((Date.now()-started)/1000);
  clock.textContent=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0');
 }
 function sync(){
  const transport=window.getVpnTransport?.();
  const scope=transport==='anyconnect'?'anyconnect':currentPlatform==='windows'?'windows':'mobile';
  const visible=transport && window.tolfSetupMode?.get()==='manual' &&
    [...pending.values()].some(key=>key===scope||key==='account');
  if(!visible){
   clearInterval(interval);interval=null;status.hidden=true;return;
  }
  label.textContent=({ru:'Загружаем настройки…',lv:'Ielādējam iestatījumus…',en:'Loading settings…'})[document.documentElement.lang]||'Loading settings…';
  if(!interval){started=Date.now();tick();interval=setInterval(tick,1000);}
  status.hidden=false;
 }
 window.tolfSetupWait=scope=>{
  const id=Symbol();
  pending.set(id,scope);sync();
  return ()=>{pending.delete(id);sync();};
 };
 for(const name of ['vpntransportchange','vpnplatformchange','tolf:setup-mode-change','pageshow'])window.addEventListener(name,sync);
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
