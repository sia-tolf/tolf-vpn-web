(() => {
'use strict';
const API='https://api.tolf.is',params=new URL(location.href).searchParams;
let language=['ru','en','lv'].includes(params.get('lang'))?params.get('lang'):'ru';
const mode=params.get('mode')==='signup'?'signup':'signin';
// Keep the API's account flow. Return to the service only after the session is established.
const landing=window.tolfLanding(params.get('next'),language)?params.get('next'):'';
const destination=['account','quick','manual','billing'].includes(params.get('next'))?params.get('next'):'account';
const copy={
ru:{title:'Вход через Telegram',signupTitle:'Регистрация через Telegram',intro:'Подтвердите запрос в боте TOLF. Вход завершится в этой вкладке браузера.',qrCaption:'Отсканируйте камерой другого устройства',qrAlt:'QR-код подтверждения входа TOLF в Telegram',code:'Код запроса',match:'Код в браузере и в боте должен совпадать.',step1:'Откройте Telegram кнопкой ниже или отсканируйте QR-код.',step2:'Нажмите «Начать», сверьте код и подтвердите запрос в боте TOLF.',step3:'Вернитесь в эту вкладку Safari. Если Telegram открыт на другом устройстве, вкладка завершит вход сама.',open:'Открыть Telegram',waiting:'Ожидаем подтверждения в Telegram',preparing:'Подготавливаем запрос входа…',approved:'Подтверждение получено. Завершаем вход в этом браузере…',newCode:'Получить новый QR-код',other:'Другой способ входа',expires:'Код действует ещё',seconds:'сек.',expired:'Срок запроса истёк. Нажмите «Получить новый QR-код».',denied:'Запрос отменён в Telegram. Для повторного входа получите новый QR-код.',network:'Нет связи с TOLF. Проверяем соединение повторно…',failed:'Не удалось подготовить вход. Нажмите «Получить новый QR-код», чтобы повторить.',conflict:'В этой вкладке уже открыт другой личный кабинет TOLF. Выберите другой способ входа, чтобы открыть его настройки.',busy:'Слишком много новых запросов. Повторите попытку через 15 минут.',agreement:'Новый пользователь принимает соглашение при подтверждении в боте.',terms:'Пользовательское соглашение',note:'Ссылку на личный кабинет внутри Telegram открывать не нужно.',footerVpn:'VPN',footerPrivacy:'Конфиденциальность',footerTerms:'Пользовательское соглашение',footerContact:'Контакты',footerWhy:'Почему TOLF?',footerGuides:'Инструкции',footerArchitecture:'Архитектура',footerSitemap:'Карта сайта',footerMenu:'Меню'},
en:{title:'Sign in with Telegram',signupTitle:'Register with Telegram',intro:'Approve the request in the TOLF bot. Sign-in will finish in this browser tab.',qrCaption:'Scan with another device’s camera',qrAlt:'QR code to approve TOLF sign-in in Telegram',code:'Request code',match:'The code in your browser and in the bot must match.',step1:'Open Telegram with the button below, or scan the QR code.',step2:'Tap Start, check the code, and approve the request in the TOLF bot.',step3:'Return to this Safari tab. If Telegram is on another device, this tab will finish signing in automatically.',open:'Open Telegram',waiting:'Waiting for approval in Telegram',preparing:'Preparing your sign-in request…',approved:'Approved. Completing sign-in in this browser…',newCode:'Get a new QR code',other:'Another sign-in method',expires:'Code expires in',seconds:'sec.',expired:'Request expired. Choose “Get a new QR code”.',denied:'Request cancelled in Telegram. Get a new QR code to try again.',network:'Cannot reach TOLF. Checking the connection again…',failed:'Could not prepare sign-in. Choose “Get a new QR code” to try again.',conflict:'Another TOLF account is already open in this tab. Choose another sign-in method to open its settings.',busy:'Too many new requests. Try again in 15 minutes.',agreement:'New users accept the agreement when confirming in the bot.',terms:'User agreement',note:'You do not need to open an account link inside Telegram.',footerVpn:'VPN',footerPrivacy:'Privacy',footerTerms:'User agreement',footerContact:'Contact',footerWhy:'Why TOLF?',footerGuides:'Guides',footerArchitecture:'Architecture',footerSitemap:'Sitemap',footerMenu:'Menu'},
lv:{title:'Pieteikties ar Telegram',signupTitle:'Reģistrēties ar Telegram',intro:'Apstipriniet pieprasījumu TOLF botā. Pieteikšanās tiks pabeigta šajā pārlūka cilnē.',qrCaption:'Skenējiet ar citas ierīces kameru',qrAlt:'QR kods TOLF pieteikšanās apstiprināšanai Telegram',code:'Pieprasījuma kods',match:'Kodam pārlūkā un botā jāsakrīt.',step1:'Atveriet Telegram ar pogu zemāk vai skenējiet QR kodu.',step2:'Nospiediet Start, pārbaudiet kodu un apstipriniet pieprasījumu TOLF botā.',step3:'Atgriezieties šajā Safari cilnē. Ja Telegram ir citā ierīcē, šī cilne automātiski pabeigs pieteikšanos.',open:'Atvērt Telegram',waiting:'Gaidām apstiprinājumu Telegram',preparing:'Sagatavojam pieteikšanās pieprasījumu…',approved:'Apstiprināts. Pabeidzam pieteikšanos šajā pārlūkā…',newCode:'Iegūt jaunu QR kodu',other:'Cits pieteikšanās veids',expires:'Kods derīgs vēl',seconds:'sek.',expired:'Pieprasījuma termiņš beidzies. Izvēlieties “Iegūt jaunu QR kodu”.',denied:'Pieprasījums atcelts Telegram. Lai mēģinātu vēlreiz, iegūstiet jaunu QR kodu.',network:'Neizdevās sasniegt TOLF. Pārbaudām savienojumu vēlreiz…',failed:'Neizdevās sagatavot pieteikšanos. Izvēlieties “Iegūt jaunu QR kodu”, lai mēģinātu vēlreiz.',conflict:'Šajā cilnē jau ir atvērts cits TOLF konts. Izvēlieties citu pieteikšanās veidu, lai atvērtu tā iestatījumus.',busy:'Pārāk daudz jaunu pieprasījumu. Mēģiniet pēc 15 minūtēm.',agreement:'Jauni lietotāji piekrīt līgumam, apstiprinot pieprasījumu botā.',terms:'Lietotāja līgums',note:'Telegram iekšējā pārlūkā konta saite nav jāatver.',footerVpn:'VPN',footerPrivacy:'Privātums',footerTerms:'Lietotāja līgums',footerContact:'Kontakti',footerWhy:'Kāpēc TOLF?',footerGuides:'Instrukcijas',footerArchitecture:'Arhitektūra',footerSitemap:'Vietnes karte',footerMenu:'Izvēlne'}
};
const el=id=>document.getElementById(id),t=key=>copy[language][key];
let serial=0,challenge=null,pollTimer=null,clockTimer=null,deadline=0,checking=false;
function status(key){el('status').textContent=t(key);}
function clearTimers(){clearTimeout(pollTimer);clearInterval(clockTimer);pollTimer=null;clockTimer=null;}
function stop(key){clearTimers();status(key);el('qr-block').hidden=true;el('open-telegram').hidden=true;el('request-code-block').hidden=true;el('countdown').textContent='';}
function localize(){
 document.documentElement.lang=language;document.title='TOLF · '+t(mode==='signup'?'signupTitle':'title');
 document.querySelectorAll('[data-copy]').forEach(node=>{node.textContent=t(node.dataset.copy);});
 el('title').textContent=t(mode==='signup'?'signupTitle':'title');
 document.querySelectorAll('[data-lang]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.lang===language)));
 el('qr').alt=t('qrAlt');el('other').href='/auth/?mode='+mode+'&lang='+language+'&next='+(landing||(destination==='manual'?'vpn':destination))+(mode==='signup'||params.get('purpose')==='trial'?'&purpose=trial':'')+'&from='+(landing==='home'?'project':landing==='dns'?'dns':'vpn')+(landing?'&method=password':'')+(params.get('client')==='shadowrocket'?'&client=shadowrocket':'');
 const legal=language==='en'?'en':'lv';el('terms').href='/'+legal+'/terms.html';
 for(const link of document.querySelectorAll('[data-footer-route]')){const route=link.dataset.footerRoute;link.href='/'+(route==='terms'?legal:language)+'/'+route+(route==='guides'?'/':'.html');}
 for(const link of document.querySelectorAll('[data-home-route]'))link.href='https://tolf.is/'+language+'/'+link.dataset.homeRoute+'.html';
 document.querySelector('.brand').href='https://tolf.is/'+language+'/';el('year').textContent=String(new Date().getFullYear());
}
async function api(action,payload){
 const response=await fetch(API+'/telegram/browser/'+action,{method:'POST',credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 let data;try{data=await response.json();}catch{throw new Error('network');}
 if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:'network');return data;
}
function navigate(url){const target=new URL(url,location.origin);if(target.origin!=='https://vpn.tolf.is'||!['/telegram/','/account/','/quick/','/','/billing/'].includes(target.pathname))throw new Error('invalid_destination');if(destination==='manual'){
  if (target.pathname==='/') {target.pathname='/my-vpn/';target.searchParams.set('mode','manual');}
  if(params.get('client')==='shadowrocket')target.searchParams.set('client','shadowrocket');
 }
 if (landing) {
  if (target.pathname==='/telegram/') {
   target.searchParams.set('next',landing);
   target.searchParams.set('lang',language);
  } else if (target.pathname==='/account/') {
   location.replace(window.tolfLanding(landing,language));
   return;
  }
 }
 location.replace(target.href);}
function errorKey(error){return error.message==='too_many_attempts'?'busy':error.message==='another_account'?'conflict':['browser_request_expired','invalid_browser_request'].includes(error.message)?'expired':'failed';}
function schedule(id,delay=2500){clearTimeout(pollTimer);if(!document.hidden&&challenge&&id===serial)pollTimer=setTimeout(()=>poll(id),delay);}
async function poll(id=serial){
 if(checking||document.hidden||!challenge||id!==serial)return;
 checking=true;
 try{
  const data=await api('status',{challenge});if(id!==serial)return;
  deadline=Date.now()+data.expiresIn*1000;
  if(data.state==='approved'){
   clearTimers();status('approved');el('new-code').disabled=true;
   const result=await api('finish',{challenge});if(id===serial)navigate(result.destination);return;
  }
  if(data.state==='denied'){stop('denied');challenge=null;return;}
  status('waiting');schedule(id);
 }catch(error){
  if(id!==serial)return;
  el('new-code').disabled=false;
  if(['browser_request_expired','invalid_browser_request','another_account'].includes(error.message)){stop(errorKey(error));challenge=null;}
  else{status('network');schedule(id,5000);}
 }finally{if(id===serial)checking=false;}
}
async function begin(){
 const id=++serial;clearTimers();checking=false;challenge=null;status('preparing');el('new-code').disabled=true;
 el('qr-block').hidden=true;el('open-telegram').hidden=true;el('request-code-block').hidden=true;el('countdown').textContent='';
 try{
  const payload={mode,language,destination};if(mode==='signup'||params.get('purpose')==='trial')payload.registrationPurpose='trial';
  const data=await api('begin',payload);if(id!==serial)return;
  if(data.state==='signed_in'){navigate(data.destination);return;}
  if(!/^[A-Za-z0-9_-]{32}$/.test(data.challenge)||!/^\d{6}$/.test(data.code)||data.botUrl!=='https://t.me/tolfVPNbot?start=web_'+data.challenge)throw new Error('invalid_response');
  challenge=data.challenge;deadline=Date.now()+data.expiresIn*1000;
  const qr=qrcode(0,'M');qr.addData(data.botUrl);qr.make();
  el('qr').src='data:image/svg+xml;base64,'+btoa(qr.createSvgTag(4,16));
  el('request-code').textContent=data.code;el('open-telegram').href=data.botUrl;
  el('qr-block').hidden=false;el('open-telegram').hidden=false;el('request-code-block').hidden=false;status('waiting');
  function tick(){const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));el('countdown').textContent=t('expires')+' '+remaining+' '+t('seconds');if(!remaining){stop('expired');challenge=null;}}
  tick();clockTimer=setInterval(tick,1000);schedule(id);
 }catch(error){if(id===serial)stop(errorKey(error));}
 finally{if(id===serial)el('new-code').disabled=false;}
}
el('new-code').onclick=begin;
el('other').onclick=async event=>{event.preventDefault();++serial;clearTimers();const old=challenge;challenge=null;if(old){try{await api('cancel',{challenge:old});}catch{}}location.assign(el('other').href);};
for(const node of document.querySelectorAll('[data-lang]'))node.onclick=()=>{language=node.dataset.lang;const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url.pathname+url.search);localize();begin();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(pollTimer);else poll();});
window.addEventListener('pagehide',clearTimers);
window.addEventListener('pageshow',event=>{if(event.persisted&&challenge)poll();});
const footer=document.querySelector('.footer-inner'),menu=document.querySelector('.footer-menu-toggle');
menu.onclick=()=>menu.setAttribute('aria-expanded',String(footer.classList.toggle('menu-open')));
document.addEventListener('keydown',event=>{if(event.key==='Escape'){footer.classList.remove('menu-open');menu.setAttribute('aria-expanded','false');}});
localize();if(window.top===window.self)begin();else status('failed');
})();
