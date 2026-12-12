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
  const copy = {ru:{save:"Сохранить PPKG",share:"Поделиться PPKG",auth:"Авторизация сертификатом",help:"Откройте PPKG на компьютере Windows и подтвердите установку. Логин и пароль не требуются."},en:{save:"Save PPKG",share:"Share PPKG",auth:"Certificate authentication",help:"Open the PPKG on your Windows computer and confirm installation. No username or password is needed."},lv:{save:"Saglabāt PPKG",share:"Kopīgot PPKG",auth:"Sertifikāta autentifikācija",help:"Atveriet PPKG Windows datorā un apstipriniet instalēšanu. Lietotājvārds un parole nav vajadzīgi."}};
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

function appendWindowsDelivery(card, device) {
  const url = windowsProfileLinks.get(device.id);
  if (device.state !== 'active' || !url) return;
  const delivery = document.createElement('div');
  delivery.className = 'windows-device-delivery';
  const label = document.createElement('label');
  label.htmlFor = 'windows-link-' + device.id;
  label.textContent = t('windowsLinkLabel');
  const row = document.createElement('div');
  row.className = 'windows-link-row';
  const field = document.createElement('input');
  field.id = label.htmlFor; field.className = 'windows-link-value';
  field.type = 'text'; field.readOnly = true; field.value = url;
  field.autocomplete = 'off'; field.spellcheck = false;
  field.addEventListener('click', () => field.select());
  const feedback = document.createElement('p');
  feedback.className = 'message';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  const copy = document.createElement('button');
  copy.type = 'button'; copy.className = 'secondary';
  copy.textContent = t('windowsCopy'); copy.disabled = vpnBusy;
  copy.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      feedback.textContent = t('windowsLinkCopied');
    } catch {
      field.focus(); field.select();
      feedback.textContent = t('windowsLinkCopyManual');
    }
  });
  row.append(field, copy); delivery.append(label, row, feedback);
  if (device.authentication === 'certificate') {
    const downloadUrl = url + '/download';
    const save = document.createElement('a');
    save.className = 'button-link constructive windows-device-open';
    save.href = downloadUrl; save.textContent = windowsCertificateCopy('save');
    delivery.append(save);
    const hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = windowsCertificateCopy('help');
    delivery.append(hint);
    if (navigator.share && navigator.canShare) {
      const share = document.createElement('button'); share.type = 'button'; share.className = 'secondary';
      share.textContent = windowsCertificateCopy('share'); share.disabled = true;
      delivery.append(share);
      let pending = windowsPackageFiles.get(url);
      if (!pending) {
        pending = fetch(downloadUrl, {cache:'no-store',credentials:'omit'}).then(async response => {
          if (!response.ok) throw new Error('PPKG download failed');
          return new File([await response.blob()], 'TOLF-Windows-' + device.id + '.ppkg', {type:'application/octet-stream'});
        });
        windowsPackageFiles.set(url, pending);
      }
      pending.then(file => {
        share.disabled = vpnBusy || !navigator.canShare({files:[file]});
        share.addEventListener('click', async () => {
          try { await navigator.share({title:'TOLF VPN — Windows',files:[file]}); }
          catch (error) { if (error.name !== 'AbortError') feedback.textContent = error.message; }
        });
      }).catch(error => { feedback.textContent = error.message; windowsPackageFiles.delete(url); });
    }
  } else if (/Windows NT/i.test(navigator.userAgent || '')) {
    const open = document.createElement('a');
    open.className = 'button-link primary windows-device-open';
    open.href = url; open.target = '_blank'; open.rel = 'noopener noreferrer';
    open.textContent = t('windowsOpen'); delivery.append(open);
  }
  card.append(delivery);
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
    const user = document.createElement('p');
    user.textContent = t(device.server === 'spb' ? 'windowsServerSpb' : device.server === 'us' ? 'windowsServerUs' : device.server === 'moscow' ? 'windowsServerMoscow' : 'windowsServerRiga') + ' · ' + (device.authentication === 'certificate' ? windowsCertificateCopy('auth') : device.username || t('windowsPreparing'));
    const points=Object.entries(device.points||{});
    if(points.length)user.textContent=windowsCertificateCopy('auth');
    user.className = 'windows-device-username';
    const actions = document.createElement('div'); actions.className = 'actions windows-device-links windows-link-create';
    const download = document.createElement('button'); download.type = 'button';
    download.className = 'constructive';
    download.textContent = t(device.state !== 'active' ? 'windowsContinue' : windowsProfileLinks.has(device.id) ? 'windowsLinkNew' : 'windowsReissue');
    download.disabled = vpnBusy || device.state === 'deleting' || (!setupAllowed && device.state !== 'active');
    download.classList.toggle('hidden', !setupAllowed && device.state !== 'active');
    download.addEventListener('click', () => windowsAction(async epoch => {
      const data = await apiRequest(`/windows/devices/${encodeURIComponent(device.id)}/profile`, {timeoutMs:70000,
        method: 'POST', body: JSON.stringify({language: currentLanguage,...(windowsCertificatePackages ? {packageFormat:"ppkg"} : {})})
      });
      if (epoch !== windowsEpoch) return;
      windowsProfileLinks.set(device.id, data.profileUrl);
      windowsRequestId = null;
      windowsMessage.textContent = '';
    }));
    const remove = document.createElement('button'); remove.type = 'button';
    remove.className = 'danger windows-device-delete'; remove.textContent = t('windowsDelete'); remove.disabled = vpnBusy;
    remove.addEventListener('click', () => {
      if (!window.confirm(t('windowsDeleteConfirm', {name: device.name}))) return;
      windowsAction(async epoch => {
        await apiRequest(`/windows/devices/${encodeURIComponent(device.id)}/delete`, {timeoutMs:70000,method:'POST',body:'{}'});
        windowsRequestId = null;
        if (epoch !== windowsEpoch) return;
        windowsProfileLinks.delete(device.id);
        forgetWindowsPasswords();
        windowsMessage.textContent = t('windowsDeleted');
      },'revoke');
    });
    actions.append(download); body.append(user, actions);
    appendWindowsDelivery(body, device);
    appendWindowsPassword(body, device);
    const route = document.createElement('p');
    const mode = device.localId === undefined ? 'sr' : device.localId;
    const key = (LOCAL_ID_OPTIONS[device.server || 'riga'] || {})[mode];
    if(points.length){
      route.textContent=points.map(([id,m])=>t(pointKeys[id])+' — '+windowsRouteLabel(LOCAL_ID_OPTIONS[id][m])).join('\n');
      route.style.whiteSpace='pre-line';body.prepend(route);
    }else if (key) { route.textContent = windowsRouteLabel(key); body.prepend(route); }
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
  document.getElementById("windowsBackButton").disabled = vpnBusy;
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
    windowsProfileLinks.set(data.device.id, data.profileUrl);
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
