(async()=>{
 const token=location.hash.slice(1);
 const lang=new URLSearchParams(location.search).get('lang');
 const next=new URLSearchParams(location.search).get('next');
 const shadowrocket=new URLSearchParams(location.search).get('client')==='shadowrocket';
 history.replaceState(null,'','/telegram/');
 if(window.top!==window.self)return;
 const l=['en','ru','lv'].includes(lang)?lang:'en';
 document.documentElement.lang=l;
 const txt={
 en:['Signing in…','This link has expired or was already used. Request a new link in the bot.','Another TOLF account is open. Sign out of it first, then request a new link.','Could not reach TOLF. Request a new link and try again.'],
 ru:['Входим в личный кабинет…','Ссылка устарела или уже использована. Запросите новую в боте.','В браузере открыт другой личный кабинет TOLF. Сначала выйдите из него, затем запросите новую ссылку.','Сбой соединения с TOLF. Запросите новую ссылку и повторите вход.'],
 lv:['Notiek pierakstīšanās…','Saite ir izmantota vai vairs nav derīga. Pieprasiet jaunu saiti botā.','Pārlūkā ir atvērts cits TOLF konts. Izrakstieties un pieprasiet jaunu saiti.','Neizdevās sasniegt TOLF. Pieprasiet jaunu saiti un mēģiniet vēlreiz.']
 }[l];
 const state=document.getElementById('state'),back=document.getElementById('back');
 state.textContent=txt[0];
 try{
  if(!/^[A-Za-z0-9_-]{43}$/.test(token)){state.textContent=txt[1];back.hidden=false;return;}
  const r=await fetch('https://api.tolf.is/telegram/redeem',{method:'POST',credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant:token})});
  if(r.ok){
   const data=await r.json();
   if(data.ok){enter();return;}
   if(!data.recoveryRequired||!data.code)throw Error();
   const t={
    ru:['Сохраните код восстановления','Он поможет вернуть доступ к TOLF, если вы потеряете доступ к Telegram. Сохраните код в менеджере паролей. Никому его не сообщайте.','Скопировать код','Код скопирован','Если у вас уже есть код TOLF, введите его вместо нового. Подтверждение нового кода отменит прежний.','Введите или вставьте сохранённый код','Подтвердить и войти','Код не совпадает. Проверьте его и повторите ввод.','Выделите и скопируйте код вручную.','Проверяем…'],
    en:['Save your recovery code','Use it to regain access to TOLF if you lose access to Telegram. Save it in your password manager and keep it private.','Copy code','Copied','If you already have a TOLF recovery code, enter it instead. Confirming the new code invalidates the old one.','Type or paste your saved code','Confirm and sign in','Code mismatch. Check the code and try again.','Select and copy the code manually.','Checking…'],
    lv:['Saglabājiet atkopšanas kodu','Ar šo kodu varēsiet atgūt piekļuvi TOLF, ja zaudēsiet piekļuvi Telegram. Saglabājiet to paroļu pārvaldniekā un nevienam neizpaudiet.','Kopēt kodu','Kods nokopēts','Ja jums jau ir TOLF atkopšanas kods, ievadiet to jaunā vietā. Apstiprinot jauno kodu, iepriekšējais vairs nebūs derīgs.','Ievadiet vai ielīmējiet saglabāto kodu','Apstiprināt un pierakstīties','Kods nesakrīt. Pārbaudiet to un mēģiniet vēlreiz.','Atlasiet un nokopējiet kodu manuāli.','Pārbauda…']
   }[l];
   const el=id=>document.getElementById(id);
   state.hidden=true;
   for(const [id,i] of Object.entries({title:0,hint:1,copy:2,old:4,label:5,submit:6}))el(id).textContent=t[i];
   el('value').textContent=data.code;
   el('gate').hidden=false;
   function clear(){el('gate').hidden=true;el('entry').value='';el('value').textContent='';data.code='';}
   window.addEventListener('pagehide',clear);
   el('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(data.code);el('copy').textContent=t[3];}
    catch{el('error').textContent=t[8];}
   };
   el('check').onsubmit=async e=>{
    e.preventDefault();
    const button=el('submit'),code=el('entry').value.trim();
    if(button.disabled)return;
    if(!code){el('error').textContent=t[7];return;}
    button.disabled=true;button.textContent=t[9];el('error').textContent='';
    try{
     const res=await fetch('https://api.tolf.is/telegram/recovery',{method:'POST',credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});
     if(!res.ok){clear();state.hidden=false;state.textContent=txt[res.status===409?2:res.status===410?1:3];back.hidden=false;return;}
     const result=await res.json();
     if(result.ok){clear();enter();return;}
     el('error').textContent=t[7];el('entry').focus();
    }catch{el('error').textContent=txt[3];}
    finally{button.disabled=false;button.textContent=t[6];}
   };
   return;
  }
  state.textContent=txt[r.status===409?2:r.status===410?1:3];
  if(r.status===409){back.href='/account/?lang='+l;back.textContent='TOLF';}
 }catch{state.textContent=txt[3];}
 back.hidden=false;
 function enter(){
  const landing=window.tolfLanding(next,l);
  if(landing){location.replace(landing);return;}
  const path=({billing:'/billing/',quick:'/quick/',manual:'/my-vpn/'})[next]||'/account/';const params=new URLSearchParams({via:'telegram',lang:l});
  if(next==='manual'){
   params.set('mode','manual');
   if(shadowrocket)params.set('client','shadowrocket');
  }
  location.replace(path+'?'+params);}
})();
