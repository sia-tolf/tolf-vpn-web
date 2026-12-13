(()=>{
 const words={
 ru:['Привязать Telegram','Отключить Telegram','Вход через Telegram подключён.','Откройте бота и введите здесь код из своего Telegram. Код действует 5 минут. Не вводите чужой код — это даст доступ к вашему аккаунту.','Получить код в Telegram','Код из Telegram','Подтвердить привязку','Код неверный или устарел. Повторите привязку.','Сначала добавьте Passkey или задайте пароль.','Отключить Telegram и завершить сеансы входа через него?','Для независимого входа добавьте Passkey и сохраните код восстановления. При выпуске нового кода прежний перестанет действовать.','Добавить Passkey','Код восстановления','Отмена','Telegram уже связан с аккаунтом. Обновите страницу.','Не удалось получить ответ от TOLF. Повторите попытку.'],
 en:['Link Telegram','Disconnect Telegram','Telegram sign-in is enabled.','Open the bot and enter the code from your own Telegram here. It expires in 5 minutes. Someone else’s code gives them access to your account.','Get code in Telegram','Telegram code','Confirm link','Invalid or expired code. Start again.','Add a Passkey or set a password first.','Disconnect Telegram and end all Telegram sign-in sessions?','Add a Passkey and save a recovery code to sign in independently. Generating a new code invalidates the previous one.','Add Passkey','Recovery code','Cancel','Telegram is already linked. Refresh the page.','Could not reach TOLF. Please try again.'],
 lv:['Piesaistīt Telegram','Atvienot Telegram','Pierakstīšanās ar Telegram ir iespējota.','Atveriet botu un ievadiet šeit kodu no sava Telegram konta. Kods derīgs 5 minūtes. Svešs kods dos citam piekļuvi jūsu kontam.','Saņemt kodu Telegram','Telegram kods','Apstiprināt piesaisti','Kods nav pareizs vai ir beidzies tā derīguma termiņš. Sāciet no jauna.','Vispirms pievienojiet Passkey vai iestatiet paroli.','Atvienot Telegram un beigt visas ar Telegram sāktās sesijas?','Pievienojiet Passkey un saglabājiet atkopšanas kodu. Izveidojot jaunu kodu, iepriekšējais vairs nebūs derīgs.','Pievienot Passkey','Atkopšanas kods','Atcelt','Telegram jau ir piesaistīts. Atjauniniet lapu.','Neizdevās sazināties ar TOLF. Mēģiniet vēlreiz.']
 };
 const el=id=>document.getElementById('tg'+id);
 let linked=false,busy=false;
 const txt=n=>words[document.documentElement.lang]?.[n]||words.en[n];
 function paint(){
  el('Toggle').textContent=txt(linked?1:0);
  el('Info').hidden=!linked;
  el('Guide').hidden=!linked||new URLSearchParams(location.search).get('via')!=='telegram';
  el('Code').placeholder=txt(5);el('Code').setAttribute('aria-label',txt(5));
  document.querySelectorAll('[data-tg]').forEach(x=>x.textContent=txt(+x.dataset.tg));
 }
 async function run(op){
  if(busy)return;
  busy=true;el('Error').textContent='…';
  try{
   const code=el('Code').value.trim().toUpperCase();
   const data=await apiRequest('/telegram/manage',{method:'POST',body:JSON.stringify({op,code})});
   if(data.error)throw Error('code');
   if(op==='unlink'){location.replace('/account/?lang='+currentLanguage);return;}
   if(op==='begin'){
    el('Open').href='https://t.me/tolfVPNbot?start=pair_'+data.challenge;
    el('Code').value='';el('Form').hidden=false;el('Toggle').hidden=true;
   }else{
    linked=data.linked;el('Form').hidden=true;el('Toggle').hidden=false;el('Code').value='';
   }
   el('Error').textContent='';
  }catch(e){el('Error').textContent=txt(e.message==='passkey_required'?8:e.status===409?14:e.status===410||e.message==='code'?7:15);}
  finally{busy=false;paint();el('Card').hidden=false;}
 }
 el('Toggle').onclick=()=>{if(!linked)run('begin');else if(confirm(txt(9)))run('unlink');};
 el('Cancel').onclick=()=>{if(!busy)run('status');};
 el('Form').onsubmit=e=>{e.preventDefault();run('finish');};
 for(const [id,target] of [['Pass','addPasskeyName'],['Recovery','generateRecoveryButton']]){
  el(id).onclick=()=>{const x=document.getElementById(target);x.scrollIntoView({block:'center'});x.focus();};
 }
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('DOMContentLoaded',()=>run('status'));
 window.addEventListener('pageshow',e=>{if(e.persisted)run('status');});
})();
