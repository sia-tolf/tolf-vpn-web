
const $=id=>document.getElementById(id);
const passkeyList=$('passkeyList'), passkeyMessage=$('passkeyMessage'), addPasskeyButton=$('addPasskeyButton'), deleteAccountButton=$('deleteAccountButton');
const generateRecoveryButton=$('generateRecoveryButton'), accountRecoveryCode=$('accountRecoveryCode'), accountRecoveryBox=$('accountRecoveryBox'), copyAccountRecoveryButton=$('copyAccountRecoveryButton'), savedAccountRecoveryButton=$('savedAccountRecoveryButton'), recoveryMessage=$('recoveryMessage');
for(const [lang,title] of Object.entries({en:'My account',ru:'Личный кабинет',lv:'Mans konts'})) Object.assign(I18N[lang],{accountTitle:title});
for(const [lang,labels] of Object.entries({
 en:{userAgreement:'User agreement',accountUserNumber:'User number',accountUsername:'Username',accountVpnUsername:'VPN username',accountUsernameUnset:'Not set'},
 ru:{userAgreement:'Пользовательское соглашение',accountUserNumber:'Номер пользователя',accountUsername:'Имя пользователя',accountVpnUsername:'Имя пользователя VPN',accountUsernameUnset:'Не задано'},
 lv:{userAgreement:'Lietotāja līgums',accountUserNumber:'Lietotāja numurs',accountUsername:'Lietotājvārds',accountVpnUsername:'VPN lietotājvārds',accountUsernameUnset:'Nav iestatīts'}
}))Object.assign(I18N[lang],labels);
let accountIdentity=null;
function renderAccountIdentity(){
 if(!accountIdentity)return;
 const login=accountIdentity.username, vpn=accountIdentity.vpn?.username;
 $('accountUsernameLabel').textContent=t(!login&&vpn?'accountVpnUsername':'accountUsername');
 $('accountUserNumber').textContent=accountIdentity.number??'—';
 $('accountUsername').textContent=login||vpn||t('accountUsernameUnset');
 $('accountVpnUsername').textContent=vpn||'—';
 $('accountVpnIdentity').classList.toggle('hidden',!login||!vpn||login===vpn);
}
window.setAccountIdentityUsername=login=>{if(accountIdentity){accountIdentity.username=login;renderAccountIdentity();}};
function t(key,replacements={}){let value=I18N[currentLanguage]?.[key]??I18N.en[key]??key;for(const [k,v] of Object.entries(replacements))value=value.replaceAll('{'+k+'}',v);return value;}
function confirmLocalized(title,body,replacements={}){return confirm(t(title)+'\n\n'+t(body,replacements));}
function setAdminLabel(lang){const el=document.querySelector('[data-admin-label]');if(el)el.textContent=({en:'Admin panel',ru:'Панель администратора',lv:'Administratora panelis'}[lang]||'Admin panel');}
function setLanguage(lang){
 if(!['en','ru','lv'].includes(lang))return;
 currentLanguage=lang;document.documentElement.lang=lang;renderInvites();
 try{localStorage.setItem('tolfLanguage',lang);localStorage.setItem('tolf-language',lang);}catch{}
 document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
 for(const key of ['en','ru','lv']){$('lang'+key[0].toUpperCase()+key.slice(1)).setAttribute('aria-pressed',String(key===lang));}
 $('backHome').href='https://tolf.is/?lang='+lang;
 $('backHome').setAttribute('aria-label',{en:'TOLF home',ru:'На главную TOLF',lv:'Uz TOLF sākumlapu'}[lang]);
 $('vpnNavigation').href='../?lang='+lang;
 $('agreementNavigation').href=lang==='en'?'/en/terms.html':'/lv/terms.html';
 $('billingNavigation').href='../billing/?lang='+lang;
 $('smartDnsNavigation').href='https://smartdns.tolf.is/?lang='+encodeURIComponent(lang);
 document.title=t('accountTitle');setAdminLabel(lang);renderAccountIdentity();
 const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
 if(lastPasskeys.length)renderPasskeys(lastPasskeys);
}
async function apiRequest(path,options={}){
 const response=await fetch(API+path,{credentials:'include',cache:'no-store',...options,headers:{'Content-Type':'application/json',...options.headers}});
 let data=null;try{data=await response.json();}catch{}
 if(!response.ok){const e=new Error(data?.detail||t('requestFailed'));e.status=response.status;throw e;}return data;
}
async function copyText(value){
 try{await navigator.clipboard.writeText(value);return;}catch{}
 const el=document.createElement('textarea');el.value=value;el.style.position='fixed';el.style.opacity='0';document.body.append(el);el.select();
 let copied=false;try{copied=document.execCommand('copy');}finally{el.remove();}if(!copied)throw Error('copy_failed');
}
function showAccountRecoveryCode(code){accountRecoveryCode.textContent=code;accountRecoveryBox.classList.remove('hidden');}
function hideAccountRecoveryCode(){accountRecoveryCode.textContent='';accountRecoveryBox.classList.add('hidden');}
function signIn(){location.replace('../auth/?mode=signin&next=account&lang='+currentLanguage);}
async function loadSettings(){
 $('adminPanelCard').classList.add('hidden');
 try{accountIdentity=await apiRequest('/me');renderAccountIdentity();}
 catch(e){if(e.status===401){signIn();return;}$('accountStatus').textContent=e.message;return;}
 $('accountContent').classList.remove('hidden');
 loadInvites();
 try{const admin=await apiRequest('/admin/me');if(admin && (admin.isAdmin===true || admin.is_admin===true || admin.admin===true))$('adminPanelCard')?.classList.remove('hidden');}catch{}
 await Promise.all([loadAccountPassword(),loadPasskeys(),apiRequest('/vpn/invitations/status').then(d=>{invitationProtected=d.protected===true;}).catch(()=>{})]);
}
$('accountSignOut').onclick=async()=>{
 $('accountSignOut').disabled=true;
 try{await apiRequest('/logout',{method:'POST',body:'{}'});clearAccountPassword();hideAccountRecoveryCode();window.$chatwoot?.reset();location.assign('https://tolf.is/?lang='+currentLanguage);}
 catch(e){$('accountStatus').textContent=e.message;$('accountSignOut').disabled=false;}
};
deleteAccountButton.onclick=async()=>{
 if(invitationProtected){alert(t('protectedAccountDelete'));return;}
 if(!confirmLocalized('deleteAccountConfirmTitle','deleteAccountConfirmBody'))return;
 deleteAccountButton.disabled=true;$('accountStatus').textContent=t('deletingAccount');
 try{await apiRequest('/account/delete',{method:'POST',body:JSON.stringify({confirm:'DELETE'})});clearAccountPassword();hideAccountRecoveryCode();window.$chatwoot?.reset();$('accountContent').classList.add('hidden');$('accountSignOut').classList.add('hidden');$('accountStatus').textContent=t('accountDeleted');}
 catch(e){$('accountStatus').textContent=e.message;}finally{deleteAccountButton.disabled=false;}
};
for(const lang of ['en','ru','lv'])$('lang'+lang[0].toUpperCase()+lang.slice(1)).onclick=()=>setLanguage(lang);
const inviteLabels={
 ru:['Пригласить друга','Друг получит 1 ГБ пробного трафика при регистрации на сайте или в Telegram. После его первой оплаты вы получите 5 ГБ.','Скопировать','Поделиться','Зарегистрировались','Оплатили','Начислено','Осталось','ГБ','Ссылка скопирована','Скопируйте ссылку вручную','Не удалось загрузить приглашение','Повторить'],
 en:['Invite a friend','Your friend gets 1 GB of trial traffic when signing up on the website or via Telegram. You get 5 GB after their first payment.','Copy link','Share','Signed up','Paid','Awarded','Remaining','GB','Link copied','Copy the link manually','Could not load invitation','Retry'],
 lv:['Uzaicināt draugu','Reģistrējoties vietnē vai Telegram, draugs saņems 1 GB izmēģinājuma datplūsmas. Pēc drauga pirmā maksājuma jūs saņemsiet 5 GB.','Kopēt saiti','Kopīgot','Reģistrējušies','Samaksājuši','Piešķirts','Atlikums','GB','Saite nokopēta','Kopējiet saiti manuāli','Neizdevās ielādēt ielūgumu','Mēģināt vēlreiz']
};
let inviteInfo=null,inviteMessage=0,inviteRequest=0;
function renderInvites(){
 const l=inviteLabels[currentLanguage]||inviteLabels.en;
 ['Title','Terms','Copy','Share'].forEach((key,i)=>$('invite'+key).textContent=l[i]);
 $('inviteStatus').textContent=inviteMessage?l[inviteMessage]:'';
 $('inviteRetry').textContent=l[12];
 $('inviteRetry').hidden=inviteMessage!==11;
 $('inviteDetails').hidden=!inviteInfo;
 $('inviteCard').hidden=!inviteInfo && !inviteMessage;
 $('inviteStats').replaceChildren();
 $('inviteUrl').value=inviteInfo?'https://tolf.is/ref/?code='+inviteInfo.code:'';
 if(!inviteInfo)return;
 const gb=n=>(n/1e9).toLocaleString(currentLanguage,{minimumFractionDigits:3,maximumFractionDigits:3})+' '+l[8];
 [inviteInfo.registered,inviteInfo.paid,gb(inviteInfo.bonusBytes),gb(inviteInfo.remaining)].forEach((value,i)=>{
  const group=document.createElement('div'),label=document.createElement('dt'),amount=document.createElement('dd');
  label.textContent=l[4+i];amount.textContent=value;group.append(label,amount);$('inviteStats').append(group);
 });
}
async function loadInvites(){
 const request=++inviteRequest;
 $('inviteRetry').disabled=true;
 try{
  const result=await apiRequest('/account/referrals',{method:'POST',body:'{}'});
  if(request!==inviteRequest)return;
  if(!/^[A-Za-z0-9_-]{24}$/.test(result.code))throw Error('invalid_invite');
  inviteInfo=result;inviteMessage=0;
 }catch{if(request!==inviteRequest)return;inviteInfo=null;inviteMessage=11;}
 $('inviteRetry').disabled=false;
 renderInvites();
}
$('inviteRetry').onclick=loadInvites;
$('inviteUrl').onclick=e=>e.target.select();
async function copyInvite(){
 try{await copyText($('inviteUrl').value);inviteMessage=9;}
 catch{inviteMessage=10;}
 renderInvites();
 if(inviteMessage===10){$('inviteUrl').focus();$('inviteUrl').select();}
}
$('inviteCopy').onclick=copyInvite;
$('inviteShare').onclick=async()=>{
 $('inviteStatus').textContent='';inviteMessage=0;
 if(navigator.share){
  try{await navigator.share({title:'TOLF VPN',url:$('inviteUrl').value});return;}
  catch(e){if(e.name==='AbortError')return;}
 }
 await copyInvite();
};
window.addEventListener('pagehide',()=>{inviteRequest++;inviteInfo=null;inviteMessage=0;renderInvites();});

setLanguage(currentLanguage);
window.addEventListener('DOMContentLoaded',loadSettings,{once:true});
window.addEventListener('pagehide',hideAccountRecoveryCode);
window.addEventListener('pageshow',e=>{if(e.persisted)loadSettings();});
