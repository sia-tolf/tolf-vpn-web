(async()=>{
 const token=location.hash.slice(1);
 const lang=new URLSearchParams(location.search).get('lang');
 history.replaceState(null,'','/telegram/');
 if(window.top!==window.self)return;
 const l=['en','ru','lv'].includes(lang)?lang:'en';
 document.documentElement.lang=l;
 const txt={
 en:['Signing in…','This link has expired or was already used. Request a new link in the bot.','Another TOLF account is open. Sign out of it first, then request a new link.','Could not reach TOLF. Request a new link and try again.'],
 ru:['Входим в личный кабинет…','Ссылка устарела или уже использована. Запросите новую в боте.','В браузере открыт другой аккаунт TOLF. Сначала выйдите из него, затем запросите новую ссылку.','Сбой соединения с TOLF. Запросите новую ссылку и повторите вход.'],
 lv:['Notiek pierakstīšanās…','Saite ir izmantota vai vairs nav derīga. Pieprasiet jaunu saiti botā.','Pārlūkā ir atvērts cits TOLF konts. Izrakstieties un pieprasiet jaunu saiti.','Neizdevās sasniegt TOLF. Pieprasiet jaunu saiti un mēģiniet vēlreiz.']
 }[l];
 const state=document.getElementById('state'),back=document.getElementById('back');
 state.textContent=txt[0];
 try{
  if(!/^[A-Za-z0-9_-]{43}$/.test(token)){state.textContent=txt[1];back.hidden=false;return;}
  const r=await fetch('https://api.tolf.is/telegram/redeem',{method:'POST',credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant:token})});
  if(r.ok){location.replace('/account/?via=telegram&lang='+l);return;}
  state.textContent=txt[r.status===409?2:r.status===410?1:3];
  if(r.status===409){back.href='/account/?lang='+l;back.textContent='TOLF';}
 }catch{state.textContent=txt[3];}
 back.hidden=false;
})();
