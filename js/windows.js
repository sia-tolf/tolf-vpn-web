let windowsDevices = [];
let expandedWindowsDevice = null;
let windowsEpoch = 0;
let windowsRequestId = null;
const windowsProfileLinks = new Map();
let windowsReady = false;
let windowsPasswordManagement = false;
let windowsCertificatePackages = false;
const windowsPackageFiles = new Map();
function windowsCertificateCopy(key) {
  const copy = {ru:{save:"Загрузить PPKG",wait:"Подготовка PPKG…",retry:"Не удалось подготовить файл. Повторите загрузку.",help:"PPKG — это файл с настройками VPN и личным сертификатом доступа. Windows открывает его без дополнительных программ. Откройте файл двойным щелчком на компьютере с Windows и подтвердите установку. Для подключения к VPN логин и пароль не нужны."},en:{save:"Download PPKG",wait:"Preparing PPKG…",retry:"Could not prepare the file. Try downloading again.",help:"A PPKG file contains your VPN settings and personal access certificate. Windows opens it without additional software. Double-click the file on your Windows PC and confirm installation. No VPN username or password is needed."},lv:{save:"Lejupielādēt PPKG",wait:"Gatavojam PPKG…",retry:"Neizdevās sagatavot failu. Mēģiniet lejupielādēt vēlreiz.",help:"PPKG fails satur VPN iestatījumus un jūsu personīgo piekļuves sertifikātu. Windows to atver bez papildu programmām. Windows datorā atveriet failu ar dubultklikšķi un apstipriniet instalēšanu. Lai izveidotu VPN savienojumu, lietotājvārds un parole nav vajadzīgi."}};
  return (copy[currentLanguage] || copy.en)[key];
}
const windowsPasswords = new Map();
let windowsPasswordEpoch = 0;
function forgetWindowsPasswords() {
  windowsPasswordEpoch++;
  for (const item of windowsPasswords.values()) clearTimeout(item.timer);
  windowsPasswords.clear();
}
function rememberWindowsPassword(id, value) {
  forgetWindowsPasswords();
  windowsPasswords.set(id, {value, timer: setTimeout(() => {
    forgetWindowsPasswords(); renderWindowsDevices();
  }, 60000)});
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { forgetWindowsPasswords(); renderWindowsDevices(); }
});
let windowsServers = new Set(['riga']);
let windowsRoutingModes = {riga: ['sr']};
let windowsAdding = false;
const windowsList = document.getElementById('windowsDeviceList');
const windowsMessage = document.getElementById('windowsMessage');
const windowsForm = document.getElementById('windowsCreateForm');
const windowsName = document.getElementById('windowsDeviceName');
const windowsServer = document.getElementById('windowsDeviceServer');
const windowsMode = document.getElementById('windowsDeviceMode');


const pointKeys={riga:'windowsServerRiga',moscow:'windowsServerMoscow',spb:'windowsServerSpb',us:'windowsServerUs'};
const chosenWindowsPoints=new Map();
const windowsPointCopy=()=>({
  ru:['Точки входа и маршрутизация','Выберите точки входа и маршрутизацию. Один файл установит все выбранные подключения.','Выберите хотя бы одну точку входа.'],
  en:['Entry points and routing','Choose entry points and routing. One file installs all selected connections.','Select at least one entry point.'],
  lv:['Ieejas punkti un maršrutēšana','Izvēlieties ieejas punktus un maršrutēšanu. Viens fails instalēs visus atlasītos savienojumus.','Izvēlieties vismaz vienu ieejas punktu.']
})[currentLanguage];
const windowsRoutes={
  routingRigaSr:['Россия → Москва, остальное → Рига','Russia → Moscow, other traffic → Riga','Krievija → Maskava, pārējais → Rīga'],
  routingMoscowSr:['DNS и выбранные сервером сайты → Рига, остальное → Москва','DNS and selected sites → Riga, other traffic → Moscow','DNS un atlasītās vietnes → Rīga, pārējais → Maskava'],
  routingRu:['Весь трафик → Москва','All traffic → Moscow','Visa datplūsma → Maskava'],
  routingLv:['Весь трафик → Рига','All traffic → Riga','Visa datplūsma → Rīga'],
  routingYt:['Россия и YouTube → Москва, остальное → Рига','Russia and YouTube → Moscow, other traffic → Riga','Krievija un YouTube → Maskava, pārējais → Rīga'],
  routingSpbAuto:['Весь трафик → Санкт-Петербург','All traffic → Saint Petersburg','Visa datplūsma → Sanktpēterburga'],
  routingSpbYt:['YouTube → Рига, остальное → Санкт-Петербург','YouTube → Riga, other traffic → Saint Petersburg','YouTube → Rīga, pārējais → Sanktpēterburga'],
  routingUsAuto:['Россия → Москва, остальное → Нью-Йорк','Russia → Moscow, other traffic → New York','Krievija → Maskava, pārējais → Ņujorka'],
  routingUsYt:['Россия и YouTube → Москва, остальное → Нью-Йорк','Russia and YouTube → Moscow, other traffic → New York','Krievija un YouTube → Maskava, pārējais → Ņujorka']
};
function windowsRouteLabel(key){
  const alias={routingMoscowDefault:'routingRigaSr',routingSpbRu:'routingSpbAuto'};
  return windowsRoutes[alias[key]||key]?.[{ru:0,en:1,lv:2}[currentLanguage]]||t(key);
}
const windowsRouteMenus=[];
function resetWindowsPoints(){
  chosenWindowsPoints.clear();
  for(const id of Object.keys(pointKeys)){
    if(windowsServers.has(id)&&windowsRoutingModes[id]?.length)chosenWindowsPoints.set(id,windowsRoutingModes[id][0]);
  }
}
function renderWindowsPoints(){
  const group=document.getElementById('windowsPoints');
  const copy=windowsPointCopy();
  document.getElementById('windowsSinglePoint').hidden=true;
  const intro=document.querySelector('[data-i18n="windowsRoutingIntro"]');
  if(intro)intro.textContent=copy[1];
  const description=document.querySelector('[data-i18n="windowsDescription"]');
  if(description)description.hidden=true;
  group.hidden=false;
  const legend=document.createElement('legend');legend.textContent=copy[0];
  for(const menu of windowsRouteMenus.splice(0))menu.destroy();
  group.replaceChildren(legend);
  const warning=document.createElement('span');warning.textContent=copy[2];warning.setAttribute('role','status');
  function validate(){
    warning.hidden=chosenWindowsPoints.size>0;
    document.getElementById('windowsCreateButton').disabled=vpnBusy||!chosenWindowsPoints.size;
    if(chosenWindowsPoints.size)windowsServer.value=chosenWindowsPoints.keys().next().value;
  }
  for(const [id,key] of Object.entries(pointKeys)){
    const row=document.createElement('div'),label=document.createElement('label');
    const box=document.createElement('input'),route=document.createElement('select');
    box.type='checkbox';box.value=id;box.checked=chosenWindowsPoints.has(id);
    box.disabled=vpnBusy||!windowsServers.has(id)||!windowsRoutingModes[id]?.length;
    label.append(box,document.createTextNode(t(key)));
    route.setAttribute('aria-label',t(key)+' — '+t('windowsRoutingLabel'));
    for(const mode of windowsRoutingModes[id]||[]){
      const option=document.createElement('option');
      option.value=mode;option.textContent=windowsRouteLabel(LOCAL_ID_OPTIONS[id][mode]);route.append(option);
    }
    if(box.checked)route.value=chosenWindowsPoints.get(id);
    route.hidden=!box.checked;route.disabled=vpnBusy||!box.checked;
    let menu;
    function change(){
      windowsRequestId=null;
      if(box.checked)chosenWindowsPoints.set(id,route.value);else chosenWindowsPoints.delete(id);
      route.hidden=route.disabled=!box.checked;menu?.update();validate();
    }
    box.onchange=route.onchange=change;
    row.className='windows-point-row';
    row.append(label,route);group.append(row);
    menu=window.windowsRouteDropdown?.(id,route,box);
    if(menu)windowsRouteMenus.push(menu);
  }
  group.append(warning);validate();
}

function renderWindowsModes() {
  const previous = windowsMode.value;
  windowsMode.replaceChildren();
  for (const mode of windowsRoutingModes[windowsServer.value] || []) {
    const option = document.createElement('option');
    option.value = mode;
    option.textContent = windowsRouteLabel(LOCAL_ID_OPTIONS[windowsServer.value][mode]);
    windowsMode.append(option);
  }
  if ((windowsRoutingModes[windowsServer.value] || []).includes(previous)) windowsMode.value = previous;
  windowsMode.disabled = vpnBusy;
  window.syncWindowsDropdowns?.();
}


function clearWindowsDevices() {
  windowsEpoch++;
  forgetWindowsPasswords();
  windowsDevices = [];
  expandedWindowsDevice = null;
  windowsRequestId = null;
  windowsName.value = '';
  windowsAdding = false;
  windowsMessage.textContent = '';
  windowsProfileLinks.clear();
  windowsPackageFiles.clear();
  renderWindowsDevices();
}

function rememberPackage(id,url){
  windowsProfileLinks.set(id,{url,until:Date.now()+23*3600000});
}
function packageUrl(id){
  const entry=windowsProfileLinks.get(id);
  if(entry && entry.until>Date.now())return entry.url;
  windowsProfileLinks.delete(id);
  return null;
}
async function requestWindowsPackage(id){
  const data=await apiRequest('/windows/devices/'+encodeURIComponent(id)+'/profile',{
    timeoutMs:70000,method:'POST',body:JSON.stringify({language:currentLanguage,packageFormat:'ppkg'})
  });
  return data.profileUrl;
}
function preparePackageFile(id){
  const existing=windowsPackageFiles.get(id);
  if(existing && (existing.pending||packageUrl(id)))return existing;
  const entry={started:Date.now(),pending:true};
  windowsPackageFiles.set(id,entry);
  const current=()=>windowsPackageFiles.get(id)===entry;
  entry.ready=(async()=>{
    try{
      let url=packageUrl(id);
      if(!url){
        url=await requestWindowsPackage(id);
        if(!current())return;
        rememberPackage(id,url);
      }
      const response=await fetch(url+'/download',{cache:'no-store',credentials:'omit',signal:globalThis.AbortSignal?.timeout?.(60000)});
      if(!current())return;
      if(!response.ok){
        if([404,410].includes(response.status))windowsProfileLinks.delete(id);
        throw Error();
      }
      const file=new File([await response.blob()],'TOLF-Windows-'+id+'.ppkg',{type:'application/octet-stream'});
      if(!file.size)throw Error();
      entry.file=file;
    }catch{
      entry.failed=true;
      if(current())windowsPackageFiles.delete(id);
    }finally{entry.pending=false;}
  })();
  return entry;
}

function appendWindowsPackage(body,device){
  const id=device.id;
  const mobile=/iPad|iPhone|iPod|Android/i.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  const share=mobile && navigator.share && navigator.canShare;
  const delivery=document.createElement('div');
  delivery.className='windows-device-delivery';
  const save=document.createElement('button');
  save.type='button';save.disabled=vpnBusy;
  save.className='constructive windows-device-open';
  save.textContent=windowsCertificateCopy('save');
  const message=document.createElement('p');message.className='message';message.setAttribute('role','status');
  const hint=document.createElement('p');hint.className='hint';hint.textContent=windowsCertificateCopy('help');
  delivery.append(save,message,hint);body.append(delivery);
  function download(file){
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download=file.name;
    document.body.append(link);
    link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  }
  let file=null;
  async function prepare(){
    const entry=preparePackageFile(id);
    save.disabled=true;
    const tick=()=>{
      const seconds=Math.floor((Date.now()-entry.started)/1000);
      message.textContent=windowsCertificateCopy('wait')+' '+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    };
    tick();
    const timer=setInterval(tick,1000);
    await entry.ready;
    clearInterval(timer);
    if(!delivery.isConnected)return;
    message.textContent=entry.failed?windowsCertificateCopy('retry'):'';
    file=entry.file;
    save.disabled=vpnBusy;
  }
  if(share && expandedWindowsDevice===id && !vpnBusy)prepare();
  save.addEventListener('click',async ()=>{
    if(vpnBusy||save.disabled)return;
    if(file && share){
      try{
        if(navigator.canShare({files:[file]})){
          save.focus({preventScroll:true});
          await navigator.share({files:[file],title:'TOLF VPN — Windows'});
          return;
        }
      }catch(error){if(error.name==='AbortError')return;}
      download(file);
      return;
    }
    if(share){await prepare();return;}
    windowsAction(async epoch=>{
      const entry=preparePackageFile(id);
      await entry.ready;
      if(epoch!==windowsEpoch)return;
      if(!entry.file)throw Error(windowsCertificateCopy('retry'));
      windowsMessage.textContent='';
      download(entry.file);
    });
  });
}

function appendWindowsPassword(body, device) {
  if (!windowsPasswordManagement || device.state !== 'active' || device.authentication === 'certificate') return;
  const section = document.createElement('section');
  section.className = 'windows-password';
  const title = document.createElement('h4'); title.textContent = t('windowsPasswordTitle');
  const actions = document.createElement('div'); actions.className = 'windows-device-links';
  const reveal = document.createElement('button'); reveal.type = 'button'; reveal.className = 'secondary';
  const visible = windowsPasswords.has(device.id);
  reveal.textContent = t(visible ? 'windowsPasswordHide' : 'windowsPasswordShow');
  reveal.disabled = vpnBusy;
  reveal.addEventListener('click', () => {
    if (visible) { forgetWindowsPasswords(); renderWindowsDevices(); return; }
    forgetWindowsPasswords();
    const passwordEpoch = windowsPasswordEpoch;
    windowsAction(async epoch => {
      const data = await apiRequest(`/windows/devices/${encodeURIComponent(device.id)}/password`, {timeoutMs:70000,method:'POST',body:'{}'});
      if (epoch !== windowsEpoch || passwordEpoch !== windowsPasswordEpoch || document.hidden) return;
      rememberWindowsPassword(device.id, data.password);
      windowsMessage.textContent = '';
    },'load');
  });
  const rotate = document.createElement('button'); rotate.type = 'button'; rotate.className = 'danger';
  rotate.textContent = t('windowsPasswordRotate'); rotate.disabled = vpnBusy;
  rotate.addEventListener('click', () => {
    if (!window.confirm(t('windowsPasswordConfirm', {name:device.name}))) return;
    forgetWindowsPasswords(); windowsProfileLinks.delete(device.id);
    const passwordEpoch = windowsPasswordEpoch;
    const requestId = crypto.randomUUID();
    windowsAction(async epoch => {
      let data;
      try {
        data = await apiRequest(`/windows/devices/${encodeURIComponent(device.id)}/password/rotate`, {timeoutMs:70000,method:'POST',body:JSON.stringify({requestId})});
      } catch (error) { throw new Error(t('windowsPasswordUncertain')); }
      if (epoch !== windowsEpoch) return;
      if (passwordEpoch === windowsPasswordEpoch && !document.hidden) rememberWindowsPassword(device.id, data.password);
      windowsMessage.textContent = t('windowsPasswordChanged');
    },'settings');
  });
  actions.append(reveal, rotate); section.append(title, actions);
  if (visible) {
    const row = document.createElement('div'); row.className = 'windows-password-row';
    const field = document.createElement('input'); field.className = 'windows-password-value';
    field.type = 'text'; field.readOnly = true; field.autocomplete = 'off'; field.spellcheck = false;
    field.setAttribute('aria-label', t('windowsPasswordTitle'));
    field.value = windowsPasswords.get(device.id).value;
    const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'constructive'; copy.textContent = t('windowsPasswordCopy');
    copy.disabled = vpnBusy;
    copy.addEventListener('click', async () => {
      const item = windowsPasswords.get(device.id); if (!item) return;
      try { await copyText(item.value); windowsMessage.textContent = t('windowsPasswordCopied'); }
      catch { field.focus(); field.select(); windowsMessage.textContent = t('windowsPasswordCopyManual'); }
    });
    row.append(field, copy); section.append(row);
  }
  const hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = t('windowsPasswordHelp');
  section.append(hint); body.append(section);
}

function renderWindowsDevices() {
  const setupAllowed = true; // Manual preparation is available on any device.
  if (windowsName.validity && windowsName.validity.customError) {
    windowsName.setCustomValidity(t('windowsNameRequired'));
  }
  document.getElementById("windowsDevicesHeading").classList.toggle("hidden", windowsDevices.length === 0);
  windowsList.replaceChildren();
  for (const device of windowsDevices) {
    const card = document.createElement('details');
    card.className = 'windows-device vpn-overview-card';
    card.name = 'windows-computers';
    card.open = expandedWindowsDevice === device.id;
    const name = document.createElement('summary'); name.textContent = device.name;
    const body = document.createElement('div'); body.className = 'windows-device-body';
    card.addEventListener('toggle', () => {
      if (!card.isConnected) return;
      if (card.open) {
        if (expandedWindowsDevice !== device.id) {
          forgetWindowsPasswords();
          windowsList.querySelectorAll('.windows-password-value').forEach(field => { field.value = ''; });
        }
        const changed = expandedWindowsDevice !== device.id;
        expandedWindowsDevice = device.id;
        if (changed) { renderWindowsDevices(); return; }
        for (const other of windowsList.children) {
          if (other !== card) other.open = false;
        }
      } else if (expandedWindowsDevice === device.id) {
        forgetWindowsPasswords();
        body.querySelectorAll('.windows-password-value').forEach(field => { field.value = ''; });
        expandedWindowsDevice = null;
        renderWindowsDevices();
      }
    });
    const points=Object.entries(device.points||{});
    if(!points.length)points.push([device.server||'riga',device.localId??'sr']);
    const routes=document.createElement('table');
    routes.className='windows-route-summary';
    routes.setAttribute('aria-label',device.name);
    const headings={ru:['Серверы','Маршрутизация'],en:['Servers','Routing'],lv:['Serveri','Maršrutēšana']};
    const head=document.createElement('thead'),titles=document.createElement('tr');
    for(const text of headings[currentLanguage]||headings.en){
      const title=document.createElement('th');
      title.scope='col';title.textContent=text;titles.append(title);
    }
    head.append(titles);
    const rows=document.createElement('tbody');
    routes.append(head,rows);
    for(const [id,mode] of points){
      if(!Object.hasOwn(pointKeys,id))continue;
      const row=document.createElement('tr');
      const city=document.createElement('th'),route=document.createElement('td');
      city.scope='row';
      city.textContent=t(pointKeys[id]);
      const key=LOCAL_ID_OPTIONS[id]?.[mode];
      route.textContent=key?windowsRouteLabel(key):'—';
      row.append(city,route);rows.append(row);
    }
    body.append(routes);
    if(device.authentication!=='certificate'){
      const user=document.createElement('p');
      user.textContent=device.username||t('windowsPreparing');
      user.className='windows-device-username';
      body.append(user);
    }
    if(device.state==='active' && device.authentication==='certificate'){
      appendWindowsPackage(body,device);
    }else{
      const actions = document.createElement('div'); actions.className = 'actions windows-device-links windows-link-create';
      const download = document.createElement('button'); download.type = 'button';
      download.className = 'constructive';
      download.textContent = t('windowsContinue');
      download.disabled = vpnBusy || device.state === 'deleting' || (!setupAllowed && device.state !== 'active');
      download.classList.toggle('hidden', !setupAllowed && device.state !== 'active');
      download.addEventListener('click', () => windowsAction(async epoch => {
        const data = await apiRequest(`/windows/devices/${encodeURIComponent(device.id)}/profile`, {timeoutMs:70000,
          method: 'POST', body: JSON.stringify({language: currentLanguage,...(windowsCertificatePackages ? {packageFormat:"ppkg"} : {})})
        });
        if (epoch !== windowsEpoch) return;
        rememberPackage(device.id,data.profileUrl);
        if(!windowsCertificatePackages)window.location.assign(data.profileUrl+'/download');
        windowsRequestId = null;
        windowsMessage.textContent = '';
      }));
      actions.append(download);body.append(actions);
    }
    const remove = document.createElement('button'); remove.type = 'button';
    remove.className = 'danger windows-device-delete'; remove.textContent = t('windowsDelete'); remove.disabled = vpnBusy;
    remove.addEventListener('click', () => {
      if (!window.confirm(t('windowsDeleteConfirm', {name: device.name}))) return;
      windowsAction(async epoch => {
        await apiRequest(`/windows/devices/${encodeURIComponent(device.id)}/delete`, {timeoutMs:70000,method:'POST',body:'{}'});
        windowsRequestId = null;
        if (epoch !== windowsEpoch) return;
        windowsProfileLinks.delete(device.id);windowsPackageFiles.delete(device.id);
        forgetWindowsPasswords();
        windowsMessage.textContent = t('windowsDeleted');
      },'revoke');
    });

    appendWindowsPassword(body, device);
    body.append(remove);
    card.append(name, body);
    windowsList.append(card);
  }
  windowsForm.classList.toggle('hidden', !windowsAdding);
  document.getElementById('windowsStartActions').classList.toggle('hidden', windowsAdding);
  document.getElementById('windowsAddButton').setAttribute('aria-expanded', String(windowsAdding));
  document.getElementById('windowsAddButton').disabled = vpnBusy || !setupAllowed;
  document.getElementById('windowsCancelButton').disabled = vpnBusy;
  document.getElementById('windowsCreateButton').disabled = vpnBusy || !windowsReady || !setupAllowed;
  windowsName.disabled = vpnBusy || !setupAllowed;
  windowsServer.disabled = vpnBusy || !setupAllowed;
  renderWindowsModes();
  windowsMode.disabled = vpnBusy || !setupAllowed;
  const spbOption = windowsServer.querySelector('option[value="spb"]');
  if (spbOption) {
    spbOption.disabled = !windowsServers.has('spb');
    const key = windowsServers.has('spb') ? 'windowsServerSpb' : 'windowsServerSpbUnavailable';
    spbOption.dataset.i18n = key;
    spbOption.textContent = t(key);
  }
  const usOption = windowsServer.querySelector('option[value="us"]');
  usOption.disabled = !windowsServers.has('us');
  const usKey = windowsServers.has('us') ? 'windowsServerUs' : 'windowsServerUsUnavailable';
  usOption.dataset.i18n = usKey;
  usOption.textContent = t(usKey);
  const moscowOption = windowsServer.querySelector('option[value="moscow"]');
  moscowOption.disabled = !windowsServers.has('moscow');
  moscowOption.textContent = t(windowsServers.has('moscow') ? 'windowsServerMoscow' : 'windowsServerMoscowUnavailable');
  document.getElementById('windowsServerHelp').textContent = t(windowsServers.has('moscow') ? 'windowsServerHelpReady' : 'windowsServerHelp');
  if(window.tolfWindowsPoints)renderWindowsPoints();
  window.syncWindowsDropdowns?.();
}

async function loadWindowsDevices() {
  if (!lastVpnState || !windowsReady) return;
  const epoch = windowsEpoch;
  const finishWait=window.tolfSetupWait?.('windows');
  try {
    const data = await apiRequest('/windows/devices', {timeoutMs:70000,method:'GET',cache:'no-store'});
    if (epoch !== windowsEpoch) return;
    windowsDevices = data.devices;
    const activeIds = new Set(windowsDevices.map(device => device.id));
    if (!activeIds.has(expandedWindowsDevice)) expandedWindowsDevice = null;
    for(const id of windowsPackageFiles.keys())if(!activeIds.has(id))windowsPackageFiles.delete(id);
    for (const id of windowsProfileLinks.keys()) {
      if (!activeIds.has(id)) windowsProfileLinks.delete(id);
    }
    renderWindowsDevices();
  } catch (error) {
    if (epoch === windowsEpoch) {
      windowsMessage.textContent = error.message;
      windowsMessage.className = 'message error';
    }
  } finally { finishWait?.(); }
}

async function windowsAction(action,kind='file') {
  if (vpnBusy || !lastVpnState || !windowsReady) return;
  const epoch = windowsEpoch;
  setVpnBusy(true,kind); renderWindowsDevices();
  windowsMessage.textContent = t('windowsWorking'); windowsMessage.className = 'message';
  try {
    await action(epoch);
    if (epoch === windowsEpoch) windowsMessage.className = 'message success';
  } catch (error) {
    if (epoch === windowsEpoch) {
      windowsMessage.textContent = error.message;
      windowsMessage.className = 'message error';
    }
  } finally {
    try { if (epoch === windowsEpoch) await loadWindowsDevices(); }
    finally { setVpnBusy(false); renderWindowsDevices(); }
  }
}

document.getElementById('windowsAddButton').addEventListener('click', async () => {
  if (vpnBusy || !lastVpnState || windowsAdding) return;
  if (!windowsReady) {
    const epoch=windowsEpoch;
    await ensureWindowsCapabilities();
    if (!windowsReady || epoch!==windowsEpoch || vpnBusy || windowsAdding ||
        currentPlatform!=='windows' || window.getVpnTransport?.()!=='ikev2' ||
        window.tolfSetupMode?.get()!=='manual') return;
  }
  if (!windowsServers.has(windowsServer.value)) windowsServer.value = 'riga';
  if(window.tolfWindowsPoints){resetWindowsPoints();windowsRequestId=null;}
  windowsAdding = true;
  renderWindowsDevices();
  windowsName.focus();
});
document.getElementById('windowsCancelButton').addEventListener('click', () => {
  if (vpnBusy) return;
  windowsAdding = false;
  windowsName.setCustomValidity('');
  renderWindowsDevices();
  document.getElementById('windowsAddButton').focus();
});

windowsServer.addEventListener('change', () => { windowsRequestId = null; windowsMode.value = ''; renderWindowsModes(); });
windowsMode.addEventListener('change', () => { windowsRequestId = null; });

windowsName.addEventListener('invalid', () => {
  if (!windowsName.value.trim()) windowsName.setCustomValidity(t('windowsNameRequired'));
});
windowsName.addEventListener('input', () => windowsName.setCustomValidity(''));

windowsForm.addEventListener('submit', event => {
  event.preventDefault();
  if (window.tolfManualEntry && !window.tolfManualEntry.ensure()) return;
  if (!windowsAdding || vpnBusy || !windowsReady || !lastVpnState) return;
  if (window.tolfWindowsPoints ? !chosenWindowsPoints.size : !windowsServers.has(windowsServer.value)) return;
  const name = windowsName.value.trim();
  if (!name) {
    windowsName.setCustomValidity(t('windowsNameRequired'));
    windowsName.reportValidity();
    return;
  }
  if (!windowsRequestId) windowsRequestId = crypto.randomUUID();
  windowsAction(async epoch => {
    const data = await apiRequest('/windows/devices', {timeoutMs:70000,
      method:'POST', body:JSON.stringify({requestId:windowsRequestId,name,...(window.tolfWindowsPoints?{points:Object.fromEntries(chosenWindowsPoints)}:{server:windowsServer.value,localId:windowsMode.value}),language:currentLanguage,...(windowsCertificatePackages ? {packageFormat:"ppkg"} : {})})
    });
    if (epoch !== windowsEpoch) return;
    rememberPackage(data.device.id,data.profileUrl);
    expandedWindowsDevice = data.device.id;
    windowsRequestId = null; windowsName.value = '';
    windowsAdding = false;
    windowsMessage.textContent = '';
  });
});

let windowsCapabilitiesRequest;
function ensureWindowsCapabilities(){
  if(!windowsCapabilitiesRequest){
    windowsCapabilitiesRequest=readWindowsCapabilities().finally(()=>{windowsCapabilitiesRequest=null;});
  }
  return windowsCapabilitiesRequest;
}
async function readWindowsCapabilities(){
  window.tolfWindowsPending=true;
  const finishWait=window.tolfSetupWait?.('windows');
  try {
    const capabilities = await apiRequest('/windows/capabilities', {timeoutMs:70000,method:'GET',cache:'no-store'});
    if (capabilities.version !== '1.0' || !capabilities.servers.includes('riga')) throw new Error('Windows unavailable');
    windowsPasswordManagement = capabilities.passwordManagement === true;
    windowsCertificatePackages = capabilities.certificatePackages === true;
    windowsServers = new Set(capabilities.servers.filter(server => ['riga', 'moscow', 'us', 'spb'].includes(server)));
    windowsRoutingModes = capabilities.routingModes || {riga: ['sr']};
    window.tolfWindowsPoints=windowsCertificatePackages&&capabilities.multipleEntryPoints===true;
    if(window.tolfWindowsPoints)resetWindowsPoints();
    windowsReady = true;
    windowsMessage.textContent='';
    window.tolfWindowsPending=false;
    renderWindowsDevices();
    window.dispatchEvent?.(new Event('vpncapabilitieschange'));
    if (currentPlatform === 'windows') await loadWindowsDevices();
  } catch {
    windowsMessage.textContent=({
      ru:'Не удалось загрузить настройки Windows. Нажмите кнопку добавления компьютера ещё раз.',
      en:'Could not load Windows settings. Click Add Windows device to retry.',
      lv:'Neizdevās ielādēt Windows iestatījumus. Mēģiniet pievienot datoru vēlreiz.'
    })[currentLanguage];
    windowsMessage.className='message error';
  } finally { finishWait?.(); }
}
ensureWindowsCapabilities();
