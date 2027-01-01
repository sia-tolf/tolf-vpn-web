(() => {
'use strict';
const $ = id => document.getElementById(id);
const API = 'https://api.tolf.is';
const nativePlatform = /Android/i.test(navigator.userAgent) ? 'android' : /Windows NT/i.test(navigator.userAgent) ? 'windows' : /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1) ? 'ios' : null;
const get = (key, fallback) => { try { return sessionStorage.getItem(key) || fallback; } catch { return fallback; } };
const put = (key, value) => { try { if(value) sessionStorage.setItem(key, value); else sessionStorage.removeItem(key); } catch {} };
const requestedPlatform=new URL(location.href).searchParams.get('platform');
const deviceQuickBlocked=['ios','android','windows'].includes(requestedPlatform)&&requestedPlatform!==nativePlatform;
const requestedProtocol=new URL(location.href).searchParams.get('protocol');
const protocol=requestedProtocol==='anyconnect' || (!requestedProtocol&&get('quickProtocol')==='anyconnect')?'anyconnect':'ikev2';
const requestedIngress=new URL(location.href).searchParams.get('ingress') || get('quickIngress', null);
const OC_HOSTS={spb:'oc-spb.tolf.is:4443',riga:'oc-riga.tolf.is:443',moscow:'oc.tolf.is:4443',us:'oc-us.tolf.is:4443'};
const ocHostAllowed=(id,host)=>host===OC_HOSTS[id]||(id==='us'&&host==='oc-us-moscow.tolf.is:4443');
let ocGrant=null,ocPoint=null,ocDevice=null,ocConfirmed=false,ocImported=false,accountId=null,ocExpiryTimer=null;
let ocWindowsManual=false,ocWindowsCommand='';
let lang; try { lang = localStorage.getItem('tolfLanguage'); } catch {}
if (!QUICK_TEXT[lang]) lang = /^ru/i.test(navigator.language) ? 'ru' : /^lv/i.test(navigator.language) ? 'lv' : 'en';
for(const [language,text] of Object.entries({
 ru:'На компьютере Windows откройте vpn.tolf.is, выберите Windows, нужный протокол и «Быстрая настройка». Настройки устанавливаются на этом компьютере.',
 en:'Open vpn.tolf.is on your Windows computer, select Windows, the desired protocol and “Quick setup”. The settings are installed on that computer.',
 lv:'Windows datorā atveriet vpn.tolf.is, atlasiet Windows, vajadzīgo protokolu un “Ātrā iestatīšana”. Iestatījumi tiek instalēti šajā datorā.'
}))QUICK_TEXT[language].windowsQuickOnly=text;
if(deviceQuickBlocked&&requestedPlatform!=='windows'){
 const device=requestedPlatform==='android'?'Android':'iPhone / iPad';
 QUICK_TEXT.ru.windowsQuickOnly='Откройте vpn.tolf.is на устройстве '+device+', выберите нужный протокол и «Быстрая настройка». Настройки устанавливаются на том устройстве, на котором открыт сайт.';
 QUICK_TEXT.en.windowsQuickOnly='Open vpn.tolf.is on your '+device+' device, select the desired protocol and “Quick setup”. Setup runs on the device where the website is open.';
 QUICK_TEXT.lv.windowsQuickOnly='Atveriet vpn.tolf.is '+device+' ierīcē, atlasiet vajadzīgo protokolu un “Ātrā iestatīšana”. Iestatīšana notiek ierīcē, kurā atvērta vietne.';
}
for(const [language,city] of Object.entries({ru:'Санкт-Петербург',en:'Saint Petersburg',lv:'Sanktpēterburga'}))QUICK_TEXT[language].spb=city;
for(const [language,city] of Object.entries({ru:'Нью-Йорк',en:'New York',lv:'Ņujorka'}))QUICK_TEXT[language].us=city;
for(const [language,messages] of Object.entries({
 ru:{ocGrantInvalid:'Не удалось проверить ответ с сертификатом. Код проверки:',ocDownloadFailed:'Не удалось скачать сертификат. Нажмите «Получить сертификат» и повторите скачивание.'},
 en:{ocGrantInvalid:'The certificate response could not be verified. Check code:',ocDownloadFailed:'The certificate download failed. Get a new certificate and download it again.'},
 lv:{ocGrantInvalid:'Neizdevās pārbaudīt sertifikāta atbildi. Pārbaudes kods:',ocDownloadFailed:'Neizdevās lejupielādēt sertifikātu. Iegūstiet jaunu sertifikātu un mēģiniet vēlreiz.'}
}))Object.assign(QUICK_TEXT[language],messages);
const t = key => QUICK_TEXT[lang][key] || key;
for(const [language,messages] of Object.entries({
 ru:{
  device_config:'Настройки устройств не прошли проверку.',
  node_unavailable:'Сервер не подтвердил готовность.',
  ocPaused:'Выдача профилей AnyConnect временно приостановлена. Повторите попытку позже.',
  ocInactive:'Выдача профилей AnyConnect ещё не активирована.',
  ocCheck:'Не удалось проверить доступность AnyConnect.',
  ocPointInvalid:'Для выбранной точки входа нет корректного адреса AnyConnect.',
  recommendationFailed:'Не удалось определить рекомендуемую точку входа.',
  accountFailed:'Не удалось загрузить данные личного кабинета.',
  setupFailed:'Не удалось загрузить параметры быстрой установки.'
 },
 en:{
  device_config:'Device configuration failed validation.',
  node_unavailable:'The server did not confirm readiness.',
  ocPaused:'AnyConnect profile issuance is temporarily paused. Try again later.',
  ocInactive:'AnyConnect profile issuance has not been activated yet.',
  ocCheck:'Could not check AnyConnect availability.',
  ocPointInvalid:'No valid AnyConnect address is available for this entry point.',
  recommendationFailed:'Could not determine the recommended entry point.',
  accountFailed:'Could not load account details.',
  setupFailed:'Could not load quick setup settings.'
 },
 lv:{
  device_config:'Ierīču iestatījumi neizturēja pārbaudi.',
  node_unavailable:'Serveris neapstiprināja gatavību.',
  ocPaused:'AnyConnect profilu izsniegšana uz laiku apturēta. Mēģiniet vēlreiz vēlāk.',
  ocInactive:'AnyConnect profilu izsniegšana vēl nav aktivizēta.',
  ocCheck:'Neizdevās pārbaudīt AnyConnect pieejamību.',
  ocPointInvalid:'Šim ieejas punktam nav derīgas AnyConnect adreses.',
  recommendationFailed:'Neizdevās noteikt ieteicamo ieejas punktu.',
  accountFailed:'Neizdevās ielādēt konta datus.',
  setupFailed:'Neizdevās ielādēt ātrās iestatīšanas parametrus.'
 }
}))Object.assign(QUICK_TEXT[language],messages);
let unavailableNodes=[];
function readinessError(data){
 unavailableNodes=Array.isArray(data.unavailableNodes)?data.unavailableNodes.filter(n=>n&&Object.hasOwn(OC_HOSTS,n.id)):[];
 return data.reason==='node_activation_required'?'ocInactive':'ocPaused';
}
function statusText(key){
 if(key!=='ocPaused')return t(key);
 return [...unavailableNodes.map(n=>t(n.id)+' — '+t(n.issue==='device_config'?'device_config':'node_unavailable')),t(key)].join(' ');
}
const accountText = {en:['Create account','Sign in','Choose Passkey or username and password. No email address is required.'],ru:['Создать личный кабинет','Войти','Выберите Passkey или логин и пароль. Электронная почта не нужна.'],lv:['Izveidot kontu','Pieteikties','Izvēlieties Passkey vai lietotājvārdu un paroli. E-pasts nav nepieciešams.']};
const OC_WINDOWS_TEXT={
 ru:{copy:'Копировать',start:'Откройте OpenConnect GUI. Нажмите шестерёнку → New profile (advanced).',fields:'Скопируйте значения в одноимённые поля:',defaults:'VPN protocol: Cisco AnyConnect or OpenConnect.\nUsername, Groupname, CA Certificate, User Key — оставьте пустыми. Остальные параметры оставьте без изменений.\nНажмите Save, затем здесь — «Соединение добавлено».',certificate:'1. Нажмите «Получить сертификат», скопируйте пароль и скачайте файл .p12.\n2. В OpenConnect GUI выберите профиль → шестерёнка → Edit selected profile.\n3. Откройте Local Certificate. Нажмите … у User Certificate и выберите скачанный .p12. Поле User Key оставьте пустым.\n4. Введите пароль сертификата, когда программа его запросит. Нажмите Save.',enable:'В OpenConnect GUI выберите профиль и нажмите Connect. Если появится запрос пароля сертификата, вставьте пароль с этой страницы.',help:'Скачайте .p12 и выберите его в Local Certificate → User Certificate.'},
 en:{copy:'Copy',start:'Open OpenConnect GUI. Select the gear → New profile (advanced).',fields:'Copy these values into the matching fields:',defaults:'VPN protocol: Cisco AnyConnect or OpenConnect.\nLeave Username, Groupname, CA Certificate and User Key empty. Keep the other settings unchanged.\nSelect Save, then “Connection added” here.',certificate:'1. Get the certificate, copy its password and download the .p12 file.\n2. In OpenConnect GUI select the profile → gear → Edit selected profile.\n3. Open Local Certificate. Select … beside User Certificate and choose the downloaded .p12. Leave User Key empty.\n4. Enter the certificate password when prompted. Select Save.',enable:'Select the profile in OpenConnect GUI and select Connect. If prompted for the certificate password, paste the password from this page.',help:'Download the .p12 and select it under Local Certificate → User Certificate.'},
 lv:{copy:'Kopēt',start:'Atveriet OpenConnect GUI. Izvēlieties zobratu → New profile (advanced).',fields:'Iekopējiet vērtības atbilstošajos laukos:',defaults:'VPN protocol: Cisco AnyConnect or OpenConnect.\nAtstājiet Username, Groupname, CA Certificate un User Key tukšus. Pārējos iestatījumus nemainiet.\nNospiediet Save, tad šeit — “Savienojums pievienots”.',certificate:'1. Iegūstiet sertifikātu, nokopējiet paroli un lejupielādējiet .p12 failu.\n2. OpenConnect GUI izvēlieties profilu → zobratu → Edit selected profile.\n3. Atveriet Local Certificate. Nospiediet … pie User Certificate un izvēlieties lejupielādēto .p12. Atstājiet User Key tukšu.\n4. Ievadiet sertifikāta paroli, kad lietotne to pieprasa. Nospiediet Save.',enable:'OpenConnect GUI izvēlieties profilu un nospiediet Connect. Ja tiek pieprasīta sertifikāta parole, ielīmējiet paroli no šīs lapas.',help:'Lejupielādējiet .p12 un izvēlieties to sadaļā Local Certificate → User Certificate.'}
};
const OC_AUTO_TEXT={
 ru:{title:'2. Настройте OpenConnect GUI',copy:'Скопировать команду настройки',manual:'Ввести настройки вручную',label:'Команда PowerShell',help:'1. Если OpenConnect GUI открыт: Disconnect → File → Quit.\n2. Скопируйте команду настройки.\n3. Нажмите Win + R, введите powershell и нажмите Enter.\n4. Вставьте команду и нажмите Enter. Она создаст профиль с сертификатом и откроет OpenConnect GUI.\n5. Выберите новый профиль в Server и нажмите Connect.',copied:'Команда скопирована. Вставьте её в PowerShell на этом компьютере. Не передавайте команду другим: она содержит доступ к вашему сертификату.'},
 en:{title:'2. Configure OpenConnect GUI',copy:'Copy setup command',manual:'Enter settings manually',label:'PowerShell command',help:'1. If OpenConnect GUI is open: Disconnect → File → Quit.\n2. Copy the setup command.\n3. Press Win + R, enter powershell and press Enter.\n4. Paste the command and press Enter. It creates the profile with its certificate and opens OpenConnect GUI.\n5. Select the new profile under Server and click Connect.',copied:'Command copied. Paste it into PowerShell on this computer. Keep it private: it contains access to your certificate.'},
 lv:{title:'2. Iestatiet OpenConnect GUI',copy:'Kopēt iestatīšanas komandu',manual:'Ievadīt iestatījumus manuāli',label:'PowerShell komanda',help:'1. Ja OpenConnect GUI ir atvērts: Disconnect → File → Quit.\n2. Nokopējiet iestatīšanas komandu.\n3. Nospiediet Win + R, ievadiet powershell un nospiediet Enter.\n4. Ielīmējiet komandu un nospiediet Enter. Tā izveidos profilu ar sertifikātu un atvērs OpenConnect GUI.\n5. Laukā Server izvēlieties jauno profilu un nospiediet Connect.',copied:'Komanda nokopēta. Ielīmējiet to šī datora PowerShell. Neizplatiet komandu: tā satur piekļuvi jūsu sertifikātam.'}
};
for(const [language,copy] of Object.entries({
 ru:{download:'Скачать файл настройки',alternative:'Выполнить команду вручную',help:'1. Если OpenConnect GUI открыт: Disconnect → File → Quit.\n2. Скачайте файл настройки и откройте его двойным щелчком.\n3. После настройки выберите новый профиль в Server и нажмите Connect.',downloaded:'Файл настройки скачан. Откройте его на этом компьютере. Файл содержит доступ к вашему сертификату — не передавайте его другим.'},
 en:{download:'Download setup file',alternative:'Run the command manually',help:'1. If OpenConnect GUI is open: Disconnect → File → Quit.\n2. Download the setup file and double-click it.\n3. After setup, select the new profile under Server and click Connect.',downloaded:'Setup file downloaded. Open it on this computer. Keep it private: it contains access to your certificate.'},
 lv:{download:'Lejupielādēt iestatīšanas failu',alternative:'Izpildīt komandu manuāli',help:'1. Ja OpenConnect GUI ir atvērts: Disconnect → File → Quit.\n2. Lejupielādējiet iestatīšanas failu un atveriet to ar dubultklikšķi.\n3. Pēc iestatīšanas laukā Server izvēlieties jauno profilu un nospiediet Connect.',downloaded:'Iestatīšanas fails lejupielādēts. Atveriet to šajā datorā. Neizplatiet failu: tas satur piekļuvi jūsu sertifikātam.'}
}))Object.assign(OC_AUTO_TEXT[language],copy);
const windowsBundle=nativePlatform==='windows'&&protocol==='anyconnect';
const ikeWindows=nativePlatform==='windows'&&protocol==='ikev2';
const ikePoints={riga:'sr',moscow:'',spb:'auto',us:'auto'};
const ikeCopy={
 ru:['Рига, Москва, Санкт-Петербург, Нью-Йорк','Один файл установит четыре подключения IKEv2 в Windows.','PPKG — это файл с настройками VPN и личным сертификатом доступа. Windows открывает его без дополнительных программ. Откройте файл двойным щелчком на компьютере с Windows и подтвердите установку.','В разделе «Параметры → Сеть и Интернет → VPN» выберите нужный город.','Загрузить PPKG','Создать четыре подключения'],
 en:['Riga, Moscow, Saint Petersburg, New York','One file installs four IKEv2 connections in Windows.','A PPKG file contains your VPN settings and personal access certificate. Windows opens it without additional software. Double-click the file on your Windows PC and confirm installation.','Choose a city under Settings → Network & Internet → VPN.','Download PPKG','Create four connections'],
 lv:['Rīga, Maskava, Sanktpēterburga, Ņujorka','Viens fails instalēs četrus IKEv2 savienojumus sistēmā Windows.','PPKG fails satur VPN iestatījumus un jūsu personīgo piekļuves sertifikātu. Windows to atver bez papildu programmām. Windows datorā atveriet failu ar dubultklikšķi un apstipriniet instalēšanu.','Izvēlieties pilsētu sadaļā Iestatījumi → Tīkls un internets → VPN.','Lejupielādēt PPKG','Izveidot četrus savienojumus']
};
let windowsPoints=[];
const bundleText={
 ru:['Один файл установит четыре подключения в OpenConnect GUI.','Выберите точку входа в списке Server и нажмите Connect. Файлы Restore и Remove на рабочем столе восстанавливают и удаляют весь комплект в той же учётной записи Windows. Перед их запуском закройте OpenConnect через File → Quit. Для удаления введите REMOVE.'],
 en:['One file sets up four connections in OpenConnect GUI.','Choose an entry point under Server and click Connect. The Desktop Restore and Remove files manage the entire set in this Windows account. Exit OpenConnect via File → Quit first. Type REMOVE to confirm removal.'],
 lv:['Viens fails iestatīs četrus savienojumus OpenConnect GUI.','Sarakstā Server izvēlieties ieejas punktu un nospiediet Connect. Darbvirsmas faili Restore un Remove atjauno un dzēš visu komplektu tajā pašā Windows kontā. Vispirms aizveriet OpenConnect ar File → Quit. Lai apstiprinātu dzēšanu, ievadiet REMOVE.']
};
const windowsSetupCommand=grant=>window.TolfWindowsSetup.command(grant,windowsPoints,'auto');
const windowsCommandFile=command=>window.TolfWindowsSetup.file(command);
function accountAuth(mode) { persist(); window.location.assign('/auth/?mode='+mode+'&next=quick&lang='+lang); }
let busy = false, authenticated = false, ready = false, locked = false, choicesOpened = false, profile = '', messageKey = '', failed = false;
let server = null;
let platform = deviceQuickBlocked?requestedPlatform:nativePlatform;

const clientHandoff=(()=>{
 const raw=get('quickClientHandoff',null);
 put('quickClientHandoff','');
 try{
  const value=JSON.parse(raw),age=Date.now()-value.createdAt;
  return protocol==='anyconnect'&&value.platform===nativePlatform&&age>=0&&age<60000;
 }catch{return false;}
})();
let clientInstalled=clientHandoff;
const clientReady=()=>protocol!=='anyconnect'||clientInstalled;
const clientCopy=()=>{
 const name=nativePlatform==='windows'?'OpenConnect GUI':'Cisco Secure Client';
 return {
 ru:{install:'Установить '+name,confirmed:name+' установлен',required:'Подтвердите установку клиента, чтобы продолжить.'},
 en:{install:'Install '+name,confirmed:name+' is installed',required:'Confirm client installation to continue.'},
 lv:{install:'Instalēt '+name,confirmed:name+' ir instalēts',required:'Lai turpinātu, apstipriniet klienta instalēšanu.'}
 }[lang];
};
$('quickClientConfirmed').onchange=()=>{
 clientInstalled=$('quickClientConfirmed').checked;
 if(!clientInstalled){ocGrant=null;ocConfirmed=false;ocImported=false;clearTimeout(ocExpiryTimer);}
 if(ocDevice && nativePlatform!=='ios' && clientInstalled)panels('ocDelivery');else render();
};

let uncertain = get('quickRegistration') === 'pending';
let loadNumber = 0;
const suggestedPasskeyName = /iPad/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1) ? 'iPad' : nativePlatform==='ios'?'iPhone':nativePlatform==='windows'?'Windows':'Android';
$('passkeyName').value = suggestedPasskeyName;
function message(key, error = false) { messageKey = key; failed = error; render(); }
function persist() { if(protocol==='anyconnect')put('quickIngress',requestedIngress); put('quickServer', server); put('quickPlatform', platform);put('quickProtocol',protocol); }
let iosDemand;
function render() {
 $('prepare').hidden = false;
 $('iosVpnButtons').hidden = true;
 $('iosProfileSave').replaceChildren();
 document.documentElement.lang = lang;
 $('quickProtocolName').textContent=protocol==='anyconnect'?'AnyConnect':'IKEv2';
 const back=document.getElementById('backHome');
 if(back){back.href='/?lang='+lang;back.setAttribute('aria-label',({ru:'Назад в Мой VPN',en:'Back to My VPN',lv:'Atpakaļ uz Mans VPN'})[lang]);}
 document.querySelectorAll('[data-text]').forEach(el => el.textContent = t(el.dataset.text));
 $('passkeyHelp').textContent = accountText[lang][2];
 if(protocol==='anyconnect' && nativePlatform==='windows'){
  const copy=OC_WINDOWS_TEXT[lang];
  $('ocReturn').textContent=copy.start;
  $('ocWindowsConnection').textContent=copy.fields;
  $('ocWindowsDefaults').textContent=copy.defaults;
  $('ocWindowsCertificate').textContent=copy.certificate;
  $('ocEnable').textContent=copy.enable;
  for(const id of ['ocCopyName','ocCopyGateway']){$(id).textContent=copy.copy;$(id).disabled=busy;}
 }
 $('ocDemandOptions').replaceChildren();
 if (protocol === 'anyconnect' && platform === 'ios') {
   iosDemand ||= window.createAnyConnectOnDemand();
   $('ocDemandOptions').append(iosDemand.render(lang));
   $('prepare').textContent = t('ocIosInstall');
   const hint=document.querySelector('[data-text="defaults"]');
   if(hint){hint.textContent=t('ocIosInstallHelp');hint.style.whiteSpace='pre-line';}
 }
 $('windowsPrep').hidden = true;
 $('passkeyNameField').hidden = true;
 $('register').textContent = accountText[lang][0];
 $('login').textContent = accountText[lang][1];
 document.querySelectorAll('[data-lang]').forEach(el => { el.setAttribute('aria-pressed', String(el.dataset.lang === lang)); el.disabled = busy; });
 $('deviceSummary').textContent = platform === 'ios' ? 'iPhone / iPad' : platform === 'android' ? 'Android' : platform==='windows'?'Windows':t('unsupportedDevice');
 $('platform').value = platform||''; $('server').textContent = server?t(server):'—'; $('serverLabel').parentElement.hidden = protocol==='anyconnect' && nativePlatform==='ios';
 if(ikeWindows&&!deviceQuickBlocked){
  $('intro').textContent=ikeCopy[lang][1];
  $('serverLabel').textContent=({ru:'Точки входа',en:'Entry points',lv:'Ieejas punkti'})[lang];
  $('server').textContent=ikeCopy[lang][0];
  $('prepare').textContent=ikeCopy[lang][5];
  const hint=document.querySelector('[data-text="defaults"]');
  if(hint)hint.textContent=ikeCopy[lang][2];
 }
 if(windowsBundle){
  $('intro').textContent=bundleText[lang][0];
  $('serverLabel').textContent=({ru:'Точки входа',en:'Entry points',lv:'Ieejas punkti'})[lang];
  $('server').textContent=windowsPoints.map(p=>t(p.id)).join(', ')||'—';
 }
 $('message').textContent = statusText(messageKey); $('message').className = failed ? 'error' : '';
 for (const id of ['change','platform','server']) $(id).disabled = busy || locked;
 $('change').hidden = true; $('choices').hidden = true;
 for (const id of ['register','login','saved','prepare','copyCode','copyLink','copyChromeSettings','share','retry']) $(id).disabled = busy || (!ready && id==='prepare');
 $('register').hidden = uncertain;
 $('login').hidden = false;
 if(profile) renderDelivery();
 if(ocDevice)renderOcDelivery();
 const cc=clientCopy();
 $('quickClientInstall').hidden=protocol!=='anyconnect'||!nativePlatform||deviceQuickBlocked||clientInstalled;
 $('quickClientConfirmed').checked=clientInstalled;
 $('quickClientConfirmed').disabled=busy;
 $('quickClientConfirmedLabel').textContent=cc.confirmed;
 $('quickClientRequired').textContent=clientInstalled?'':cc.required;
 $('ocApp').textContent=cc.install;
 $('ocApp').href=nativePlatform==='ios'?'https://apps.apple.com/app/id1135064690':nativePlatform==='android'?'https://play.google.com/store/apps/details?id=com.cisco.anyconnect.vpn.android.avf':'https://www.infradead.org/openconnect-gui/download/openconnect-gui-1.6.2-win64.exe';
 $('ocControl').hidden=nativePlatform==='windows';
 $('prepare').disabled ||= !clientReady();
 if(!clientReady()){$('ocDelivery').hidden=true;$('iosProfileSave').replaceChildren();}


}
function panels(name) {
 for (const id of ['auth','recovery','preparePanel','delivery','ocDelivery']) $(id).hidden = id !== name;
 $('retry').hidden = true;
 render();
}
async function api(path, options={}) {
 if(typeof AbortSignal!=='undefined'&&AbortSignal.timeout&&!options.signal)options.signal=AbortSignal.timeout(70000);
 const response = await fetch(API+path,{credentials:'include',cache:'no-store',...options,
 headers:{'Content-Type':'application/json',...(options.headers||{})}});
 let data;
 try { data = await response.json(); } catch { data = {}; }
 if(!response.ok) { const e = new Error(data.detail || 'Request failed'); e.status = response.status; throw e; }
 return data;
}
function errorMessage(error) {
 if(error && error.messageKey)return error.messageKey;
 if(error?.certificateCheck)return t('ocGrantInvalid')+' '+error.certificateCheck;
 if(error && error.message==='Download failed')return 'ocDownloadFailed';
 if(error && error.name === 'NotAllowedError')return nativePlatform === 'windows' ? 'passkeyWindowsNotAllowed' : 'passkeyNotAllowed';
 if(error && (error.name === 'NotSupportedError' || error.name === 'SecurityError'))return 'passkeyUnavailable';
 if(error && error.name === 'AbortError')return 'passkeyCancelled';
 return 'failed';
}
async function action(fn,kind) {
 if(busy) return;
 const finish=kind?window.tolfProgress?.(kind):null;
 busy=true;
 try { render();await fn(); }
 catch(e) {
  if(e.status===401) { authenticated=false; panels('auth'); message('loginRequired',true); }
  else if(protocol==='anyconnect' && e.status===503 && e.message==='AnyConnect node activation is not completed'){
   const caps=await api('/oc/access/capabilities').catch(()=>({}));
   locked=false;ready=false;
   message(readinessError(caps),true);
   $('retry').hidden=false;
  }
  else message(errorMessage(e),true);
 }
 finally { finish?.();busy=false; render(); }
}
async function loadAccount() {
 const me = await api('/me');
 if(!me.authenticated) throw Object.assign(new Error('Sign in required'),{status:401});
 accountId=me.userId;authenticated=true; uncertain=false; put('quickRegistration','');
 if(protocol==='anyconnect' && nativePlatform==='ios'){
  let saved; try { saved=JSON.parse(get(ocKey('setup'),'null')); } catch {}
  if(saved && saved.expires>Date.now() && Object.hasOwn(OC_HOSTS,saved.server) && (!requestedIngress || requestedIngress===saved.server)){
   const caps=await api('/oc/access/capabilities');
   const point=caps.ingresses?.find(p=>p.id===saved.server);
   const list=await api('/oc/access/devices');
   const device=list.devices?.find(d=>d.platform===nativePlatform && d.id===saved.device && d.state==='active' && Date.parse(d.expires_at)>Date.now());
   if(point && ocHostAllowed(saved.server,point.host) && device){server=saved.server;ocPoint=point;ocDevice=device;persist();}
   else put(ocKey('setup'),'');
  }
 }
 panels('preparePanel');
}
function saveIosSetup(){
 if(accountId && ocDevice && nativePlatform==='ios')
  put(ocKey('setup'),JSON.stringify({server,device:ocDevice.id,expires:Date.now()+7200000}));
}
async function initialize() {
 const number=++loadNumber;
 let failure='setupFailed';
 const finish=window.tolfProgress?.('load');
 busy=true; ready=false; panels(''); message('loading');
 try {
  if(deviceQuickBlocked){ready=false;message('windowsQuickOnly');return;}
  const capabilities=await api('/quick-setup/capabilities');
  if(capabilities.version!==1) throw new Error('Unavailable');
  if(!nativePlatform){ready=false;message('unsupportedDevice',true);return;}
  failure='recommendationFailed';
  if(ikeWindows)server='riga';
  else if(windowsBundle)server='moscow';
  else {
  const r=await fetch(API+'/entry-point-recommendation',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(6000)});
  if(!r.ok)throw new Error('Recommendation unavailable');
  const recommendation=await r.json();
  server=protocol==='anyconnect'&&requestedIngress&&nativePlatform!=='windows'?requestedIngress:recommendation.entryPoint;
  if(!(protocol==='anyconnect'?Object.hasOwn(OC_HOSTS,server):['riga','moscow'].includes(server)))throw new Error('Invalid recommendation');
  }
  platform=nativePlatform;
  if(protocol==='anyconnect'){
   failure='ocCheck';
   const oc=await api('/oc/access/capabilities');
   if(oc.issuance!==true){failure=readinessError(oc);throw new Error(failure);}
   failure='ocPointInvalid';
   if(windowsBundle){
    windowsPoints=['moscow','riga','spb','us'].map(id=>oc.ingresses?.find(p=>p.id===id&&ocHostAllowed(id,p.host)));
    if(windowsPoints.includes(undefined)){windowsPoints=[];throw Error('Missing Windows gateway');}
   }
   ocPoint=oc.ingresses?.find(p=>p.id===server);
   if(!ocPoint||!ocHostAllowed(server,ocPoint.host))throw new Error('AnyConnect node unavailable');
  }
  if(number!==loadNumber)return;
  ready=true;failure='accountFailed';
  persist();
  try { await loadAccount(); if(!locked) message(''); }
  catch(e) { if(e.status!==401)throw e; panels('auth'); message(uncertain?'uncertain':'',uncertain); }
 } catch { ready=false; message(failure,true); $('retry').hidden=false; }
 finally { finish?.();busy=false;render(); }
}
document.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>{lang=el.dataset.lang;try{localStorage.setItem('tolfLanguage',lang);}catch{}render();});
$('retry').onclick=()=>initialize();
$('register').onclick=()=>accountAuth('signup');
$('login').onclick=()=>accountAuth('signin');
async function prepare() {
 if(!clientReady()||!authenticated||!ready||!nativePlatform||(deviceQuickBlocked))return;
 locked=true;$('choices').hidden=true; message('busy');
 if(protocol==='anyconnect'){await prepareOc();return;}
 let data;
 if(ikeWindows){
  const key='tolfIkeWindowsRequest:'+accountId;
  const requestId=get(key)||crypto.randomUUID();
  put(key,requestId);
  try{
   data=await api('/windows/devices',{method:'POST',body:JSON.stringify({
    requestId,name:'Windows',points:ikePoints,language:lang,packageFormat:'ppkg'
   })});
  }catch(e){if(e.status===410)put(key,'');throw e;}
 }else data=await api('/quick-setup/prepare',{method:'POST',body:JSON.stringify({platform:nativePlatform,server,language:lang,currentDevice:true})});
 const url=new URL(data.profileUrl);
 const allowed=['api.tolf.is','config.tolf.is','install-ru.tolf.is'];
 if(url.protocol!=='https:' || !allowed.includes(url.hostname) || url.username || url.password)throw new Error('Invalid profile link');
 profile=url.href;panels('delivery');message('');
}
$('saved').onclick=()=>action(async()=>{$('code').value='';panels('preparePanel');await prepare();},'access');
$('prepare').onclick=()=>action(prepare,protocol==='anyconnect'?'access':'file');
function renderDelivery(){
 const other=platform!==nativePlatform;
 $('deliveryHelp').textContent=t(other?'otherHelp':platform+'Help');
 $('downloadHelp').textContent=other?'':t(platform+'Steps');
 $('download').hidden=other;
 let url=new URL(profile);
 if(platform!=='android' && !/\.(mobileconfig|sswan)$/i.test(url.pathname) && !url.pathname.endsWith('/download'))url.pathname=url.pathname.replace(/\/$/,'')+'/download';
 $('download').href=url.href;$('download').textContent=t(platform+'Download');
 if(ikeWindows){
  $('deliveryHelp').textContent=ikeCopy[lang][1];
  $('downloadHelp').textContent=ikeCopy[lang][2]+' '+ikeCopy[lang][3];
  $('download').textContent=ikeCopy[lang][4];
 }
 $('android').hidden=other || platform!=='android';
 $('sharing').hidden=!other;$('profileLink').value=profile;
 $('share').hidden=typeof navigator.share!=='function';
}
$('download').onclick=()=>message('started');
async function copy(id){
 const input=$(id);input.focus();input.select();
 try {await navigator.clipboard.writeText(input.value);message('copied');}
 catch { /* Keep the actual text selected for manual copying, no false success. */ }
}
$('copyCode').onclick=()=>copy('code');$('copyLink').onclick=()=>copy('profileLink');
$('copyChromeSettings').onclick=()=>copy('chromeSettings');
$('share').onclick=async()=>{try{await navigator.share({title:'TOLF VPN',url:profile});}catch(e){if(e.name!=='AbortError')message('failed',true);}};
window.addEventListener('pagehide',()=>{ocWindowsCommand='';$('ocWindowsCommand').value='';clearTimeout(ocExpiryTimer);ocGrant=null;$('ocPassword').value='';$('ocImport').removeAttribute('href');});
window.addEventListener('pageshow',e=>{if(!e.persisted)render();if(e.persisted && nativePlatform==='ios' && ocDevice){render();return;}if(e.persisted){profile='';ocGrant=null;ocDevice=null;ocConfirmed=false;ocImported=false;$('code').value='';initialize();}});

function ocKey(suffix){return 'quickOc:'+accountId+':'+nativePlatform+':'+suffix;}
// POST /import issues a fresh two-hour grant. The server enforces expiry;
// use elapsed time locally so an incorrect Windows clock cannot reject it.
const OC_GRANT_LIFETIME=2*60*60*1000;
const ocGrantValid=grant=>!!grant&&Number.isFinite(grant.localDeadline)&&performance.now()<grant.localDeadline;
function certificateCheck(code){throw Object.assign(new Error('Certificate validation failed'),{certificateCheck:code});}
function validateOcGrant(grant){
 const point=grant.connections?.find(p=>p.id===server);
 if(!point)certificateCheck('entry_missing');
 if(typeof grant.password!=='string'||!grant.password)certificateCheck('password_missing');
 if(!Number.isFinite(Date.parse(grant.expiresAt)))certificateCheck('expiry_format');
 let certificate;
 try{certificate=new URL(grant.certificateUrl);}catch{certificateCheck('download_url_format');}
 if(certificate.protocol!=='https:'||certificate.hostname!=='api.tolf.is'||certificate.username||certificate.password||!certificate.pathname.startsWith('/oc/access/import/'))certificateCheck('download_url_identity');
 // Windows downloads PKCS12 directly. Cisco application links are mobile-only.
 if(nativePlatform!=='windows'){
  let connect,importLink;
  try{connect=new URL(point.connectionUri);importLink=new URL(grant.importUri);}catch{certificateCheck('mobile_url_format');}
  if(connect.protocol!=='anyconnect:'||connect.hostname!=='create')certificateCheck('mobile_connection_scheme');
  if(connect.searchParams.get('host')!==point.host||connect.searchParams.get('certcommonname')!==grant.username)certificateCheck('mobile_connection_identity');
  if(importLink.protocol!=='anyconnect:'||importLink.hostname!=='import'||importLink.searchParams.get('uri')!==grant.certificateUrl)certificateCheck('mobile_import_identity');
 }
 return point;
}
async function prepareOc(){
 if(!clientReady())return;
 if(!accountId)throw Error('Account unavailable');
 let deviceId=get(ocKey('device'));
 if(deviceId){
  const list=await api('/oc/access/devices');
  ocDevice=list.devices?.find(d=>d.platform===nativePlatform&&d.id===deviceId&&d.state==='active'&&Date.parse(d.expires_at)>Date.now());
  if(!ocDevice){
   deviceId=null;put(ocKey('device'),'');put(ocKey('request'),'');
  }
 }
 if(!deviceId){
  let requestId=get(ocKey('request'));
  if(!requestId){requestId=crypto.randomUUID();put(ocKey('request'),requestId);}
  const result=await api('/oc/access/devices',{method:'POST',body:JSON.stringify({requestId,label:suggestedPasskeyName,platform:nativePlatform})});
  if(result.device?.state!=='active'||!result.device?.id)throw Error('Device not ready');
  ocDevice=result.device;deviceId=ocDevice.id;put(ocKey('device'),deviceId);
 }
 if(!ocDevice.username)throw Error('Device identity unavailable');
 if(nativePlatform==='windows'){
  const policy=await api('/oc/access/devices/'+encodeURIComponent(ocDevice.id)+'/policy?ingress='+encodeURIComponent(server),{method:'POST',body:JSON.stringify({mode:'auto'})});
  if(policy.mode!=='auto'||policy.applied!==true)throw Error('Auto route not applied');
 }

 if(nativePlatform==='ios'){
  saveIosSetup();
  const url=new URL(API+'/oc/access/devices/'+encodeURIComponent(ocDevice.id)+'/ios-all.mobileconfig');
  locked=false;
  // Single real user click on the Quick Setup primary action:
  // prepare/reuse device identity, then navigate to authenticated
  // HTTPS MobileConfig directly. No extra page or PKCS12 import.
  window.location.assign(iosDemand.profileUrl(url.href));
  message('started');
  return;
 }
 ocConfirmed=false;ocImported=false;ocGrant=null;ocWindowsManual=false;ocWindowsCommand='';
 panels('ocDelivery');message('');
}
async function prepareOcImport(automatic=false){
 if(!clientReady()||!ocDevice||(!ocConfirmed&&!automatic))return;
 ocImported=false;ocGrant=null;
 const deviceId=ocDevice.id;
 const started=performance.now();
 const grant=await api('/oc/access/devices/'+encodeURIComponent(deviceId)+'/import',{method:'POST',body:'{}'});
 grant.localDeadline=started+OC_GRANT_LIFETIME;
 if(grant.deviceId!==deviceId)certificateCheck('device_identity');
 const point=validateOcGrant(grant);
 if(point.host!==ocPoint.host)certificateCheck('entry_identity');
 if(grant.username!==ocDevice.username)certificateCheck('certificate_identity');
 ocGrant=grant;
 clearTimeout(ocExpiryTimer);ocExpiryTimer=setTimeout(()=>{if(ocGrant===grant)render();},Math.max(0,grant.localDeadline-performance.now()));
 panels('ocDelivery');message('');
}
function renderOcDelivery(){
 const mobile=nativePlatform!=='windows',valid=ocGrantValid(ocGrant)&&ocConfirmed&&!ocImported;
 const automatic=!mobile&&!ocWindowsManual;
 $('ocWindowsAutoPanel').hidden=!automatic;
 for(const id of ['ocConnectionStep','ocCertificateStep','ocEnableStep'])$(id).hidden=automatic;
 const auto=OC_AUTO_TEXT[lang];
 $('ocWindowsAutoTitle').textContent=auto.title;$('ocWindowsAutoHelp').textContent=auto.help+'\n\n'+bundleText[lang][1];
 $('ocWindowsAutoCopy').textContent=auto.copy;$('ocWindowsAutoCopy').disabled=busy||!clientReady();
 $('ocWindowsAutoDownload').textContent=auto.download;$('ocWindowsAutoDownload').disabled=busy||!clientReady();
 $('ocWindowsAlternative').textContent=auto.alternative;
 $('ocWindowsManual').textContent=auto.manual;$('ocWindowsManual').disabled=busy;
 $('ocWindowsCommandLabel').textContent=auto.label;
 $('ocWindowsCommandPanel').hidden=!automatic||!ocWindowsCommand||!ocGrantValid(ocGrant);
 $('ocWindowsCommand').value=ocGrantValid(ocGrant)?ocWindowsCommand:'';
 $('ocApp').href=nativePlatform==='ios'?'https://apps.apple.com/app/id1135064690':nativePlatform==='android'?'https://play.google.com/store/apps/details?id=com.cisco.anyconnect.vpn.android.avf':'https://www.infradead.org/openconnect-gui/download/openconnect-gui-1.6.2-win64.exe';
 const prefix='TOLF '+({riga:'Riga',moscow:'Moscow',spb:'Saint Petersburg',us:'New York'}[server])+' ';
 const name=ocDevice.connectionNames?.[server]||Array.from(prefix+ocDevice.label).slice(0,24).join('').trimEnd();
 $('ocConnection').href='anyconnect://create/?'+new URLSearchParams({name,host:ocPoint.host,usecert:'true',certcommonname:ocDevice.username,netroam:'true'});
 $('ocServer').textContent=t(server)+': '+ocPoint.host;
 $('ocWindowsFields').hidden=mobile;
 $('ocWindowsName').value=name;
 $('ocWindowsGateway').value='https://'+ocPoint.host;
 if(windowsBundle&&ocWindowsManual){
  let picker=$('ocManualPoint');
  if(!picker){
   picker=document.createElement('select');picker.id='ocManualPoint';
   picker.onchange=()=>renderOcDelivery();
   $('ocWindowsFields').prepend(picker);
  }
  const current=picker.value||server;
  picker.setAttribute('aria-label',$('serverLabel').textContent);
  picker.replaceChildren(...windowsPoints.map(p=>new Option(t(p.id),p.id,false,p.id===current)));
  const point=windowsPoints.find(p=>p.id===current);
  $('ocWindowsName').value='TOLF '+({moscow:'Moscow',riga:'Riga',spb:'Saint Petersburg',us:'New York'})[current];
  $('ocWindowsGateway').value='https://'+point.host;
  $('ocServer').textContent=t(current)+': '+point.host;
 }
 $('ocConnection').hidden=!mobile;
 $('ocConnectionActions').hidden=ocConfirmed;$('ocConnectionCompleted').hidden=!ocConfirmed;
 for(const id of ['ocConfirmConnection','ocAgain'])$(id).disabled=busy;
 $('ocRenew').disabled=busy||!ocConfirmed;
 $('ocAlreadyImported').disabled=busy||!ocConfirmed;
 $('ocAlreadyImported').hidden=ocImported;
 $('ocCertificateDone').hidden=!ocImported;
 $('ocCertificateHint').textContent=t(!ocConfirmed?'ocBlocked':ocGrant&&!valid?'ocExpired':'ocCertificateHelp');
 if(!mobile){
  if(!ocConfirmed)$('ocCertificateHint').textContent=({ru:'Сначала сохраните профиль в OpenConnect GUI и нажмите «Соединение добавлено».',en:'Save the OpenConnect GUI profile first, then select “Connection added”.',lv:'Vispirms saglabājiet OpenConnect GUI profilu un nospiediet “Savienojums pievienots”.'})[lang];
  else if(!(ocGrant&&!valid))$('ocCertificateHint').textContent=OC_WINDOWS_TEXT[lang].help;
 }
 $('ocGrantPanel').hidden=!valid;
 if(valid)$('ocImport').href=ocGrant.importUri;else $('ocImport').removeAttribute('href');
 $('ocImport').hidden=!mobile||!valid;
 $('ocControl').hidden=!mobile;$('ocWindowsConnection').hidden=mobile;$('ocWindowsCertificate').hidden=mobile||ocImported;
 $('ocPassword').value=valid?ocGrant.password:'';
 $('ocCopyPassword').setAttribute('aria-label',t('ocCopyPassword'));
 $('ocCopyPassword').title=t('ocCopyPassword');
 $('ocCopyPassword').disabled=busy||!valid;$('ocDownload').disabled=busy||!valid;
}
$('ocWindowsManual').onclick=()=>{if(busy)return;ocWindowsManual=true;ocWindowsCommand='';render();};
async function prepareWindowsCommand(){
 if(nativePlatform!=='windows'||!clientReady()||!ocDevice)return false;
 ocWindowsCommand='';await prepareOcImport(true);
 if(!ocGrantValid(ocGrant))throw Error('Expired');
 ocWindowsCommand=windowsSetupCommand(ocGrant);render();return true;
}
$('ocWindowsAutoCopy').onclick=()=>action(async()=>{
 if(!await prepareWindowsCommand())return;
 try{await navigator.clipboard.writeText(ocWindowsCommand);message(OC_AUTO_TEXT[lang].copied);}
 catch{$('ocWindowsCommand').focus();$('ocWindowsCommand').select();message('');}
},'file');
$('ocWindowsAutoDownload').onclick=()=>action(async()=>{
 if(!await prepareWindowsCommand())return;
 const blob=new Blob([windowsCommandFile(ocWindowsCommand)],{type:'text/plain;charset=us-ascii'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='TOLF VPN Setup.cmd';document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);message(OC_AUTO_TEXT[lang].downloaded);
},'file');
$('ocConfirmConnection').onclick=()=>{if(!clientReady()||busy||!ocDevice)return;ocConfirmed=true;message('');};
$('ocAgain').onclick=()=>{if(busy)return;ocConfirmed=false;ocImported=false;ocGrant=null;clearTimeout(ocExpiryTimer);message('');};
$('ocAlreadyImported').onclick=()=>{if(!clientReady()||busy||!ocConfirmed)return;ocImported=true;ocGrant=null;clearTimeout(ocExpiryTimer);message('');};
$('ocConnection').onclick=event=>{if(!clientReady()||busy||!ocDevice)event.preventDefault();};

for(const [button,input] of [['ocCopyName','ocWindowsName'],['ocCopyGateway','ocWindowsGateway']]){
 $(button).onclick=()=>action(async()=>{
  if(!ocDevice||nativePlatform!=='windows')return;
  try{await navigator.clipboard.writeText($(input).value);message('copied');}
  catch{$(input).focus();$(input).select();message('');}
 });
}
$('ocCopyPassword').onclick=()=>action(async()=>{if(!clientReady()||!ocGrantValid(ocGrant))throw Error('Expired');await navigator.clipboard.writeText(ocGrant.password);message('copied');});
$('ocImport').onclick=event=>{if(!clientReady()||!ocGrantValid(ocGrant)){event.preventDefault();message('ocExpired',true);}};
$('ocRenew').onclick=()=>action(prepareOcImport,'cert');
$('ocDownload').onclick=()=>action(async()=>{
 if(!clientReady()||!ocGrantValid(ocGrant))throw Error('Expired');
 const response=await fetch(ocGrant.certificateUrl,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error('Download failed');
 const url=URL.createObjectURL(await response.blob()),a=document.createElement('a');
 a.href=url;a.download='TOLF-AnyConnect.p12';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);message('started');
},'cert');

render();
initialize();
})();

