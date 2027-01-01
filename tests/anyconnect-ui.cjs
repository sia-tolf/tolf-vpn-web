const {withShares}=require('./ios-city-share-fixture.cjs');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
class Element {
  constructor(tag = 'div') {
    this.tagName = tag; this.children = []; this.events = {}; this.attributes = {};
    this.dataset = {}; this.disabled = false; this.value = ''; this._text = '';
    this.style = {};
    const classes = new Set();
    this.classList = {toggle(name, on) { if (on) classes.add(name); else classes.delete(name); },
      contains: name => classes.has(name), remove: name => classes.delete(name), add: name => classes.add(name)};
  }
  set textContent(text) { this._text = text; this.children = []; }
  get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
  append(...items) { this.children.push(...items); }
  appendChild(item) { this.append(item); }
  replaceChildren(...items) { this._text = ''; this.children = items; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(name, fn) { const previous=this.events[name]; this.events[name]=(...args)=>{previous?.(...args); return fn(...args);}; }
  click() { assert.equal(this.disabled, false); this.clicked = true; return this.events.click?.(); }
  remove() { this.removed = true; }
  get options() { return this.children.filter(n=>n.tagName==='option'); }
  contains(node) { return node===this || descendants(this).includes(node); }
  querySelector(selector) { return descendants(this).find(n=>n.className?.split(' ').includes(selector.slice(1))); }
  dispatchEvent(event) { return this.events[event.type]?.(event); }
  focus() {}
  select() { this.selectedText = this.value; }
  setSelectionRange(start,end) { this.selectedText=this.value.slice(start,end); }
  scrollIntoView(options) { this.scrolled = options; }
}
function descendants(node) { return node.children.flatMap(child => [child, ...descendants(child)]); }
function button(panel, name) {
  const node = descendants(panel).find(n => n.tagName === 'button' && n.textContent === name);
  assert(node, name); return node;
}
async function settle() { for (let i = 0; i < 10; i++) await new Promise(resolve => setImmediate(resolve)); }
(async () => {
  const ids = {};
  for (const name of ['vpnTransportSelector','vpnTransportIkev2','vpnTransportAnyConnect','vpnOverviewTitle',
    'vpnStatus','serverRow','usernameRow','vpnUsername','anyConnectModeRow','anyConnectModeLabel','anyConnectModeHelp',
    'anyConnectModeStatus','anyConnectModeSelector','anyConnectAccess','serverRiga','serverMoscow','networkMetrics','networkMetricMeasuredAt']) ids[name] = new Element();
  ids.serverRiga.value='riga';ids.serverRiga.checked=true;ids.serverMoscow.value='moscow';
  const modes = ['auto','ru','lv','us','yt'].map(mode => { const n = new Element('button'); n.dataset.mode = mode; return n; });
  ids.anyConnectModeAuto = modes[0];
  const document = {documentElement:{lang:'ru',dataset:{}}, hidden:false,
    body:new Element('body'),
    getElementById: id => ids[id], querySelectorAll: () => modes,
    createElement: tag => new Element(tag), addEventListener() {}, removeEventListener() {}};
  document.querySelector=()=>[ids.serverRiga,ids.serverMoscow].find(input=>input.checked);
  let ciscoConfirmed = false;
  const handlers = {}, window = {tolfAccountState:{authenticated:true,userId:'owner',vpn:{username:'user0_ipad'}},
    addEventListener(name, fn) { (handlers[name] ||= []).push(fn); },
    dispatchEvent(event) { for (const fn of handlers[event.type] || []) fn(event); },
    isCiscoClientConfirmed: () => ciscoConfirmed, confirm: () => true, setInterval(){}};
  const first = {id:'phone1',platform:'android',label:'iPad',username:'tolf-oc-'+'1'.repeat(32),state:'active',mode:'auto'};
  const second = {id:'two',platform:'android',label:'Phone',username:'tolf-oc-'+'2'.repeat(32),state:'active',mode:'lv'};
  const tablet={...first,id:'one',platform:'ios',username:'tolf-oc-'+'4'.repeat(32),iosDemandPilot:{enabled:false,cities:['moscow','riga','spb','us']}};
  const devices = [tablet,first,second], calls = [];
  const downloads = [], revokedUrls = [], setupBlobs=[], iosDownloads=[], iosShares=[];
  const navigator={canShare:()=>true,userActivation:{isActive:true},share:async data=>iosShares.push(data)};
  let windowsGrant=false;
  let heldSession = null, connected = true, sessionError = false, sessionNodes = null, policyApplied = true;
  async function request(url, options = {}) {
    const p = url.replace('https://api.tolf.is','').split('?')[0]; calls.push([options.method || 'GET',p,options.credentials]);
    if (p.endsWith('/capabilities')) return {issuance:true,nodeReady:true,version:2,guestSetup:true,ingresses:[{id:'moscow',host:'oc.tolf.is:4443'},{id:'riga',host:'oc-riga.tolf.is:443'},{id:'us',host:'oc-us-moscow.tolf.is:4443'}]};
    if (p === '/oc/access/devices') {
      if (options.method === 'POST') {
        const data=JSON.parse(options.body),device={id:'three',platform:data.platform,label:data.label,username:'tolf-oc-'+'3'.repeat(32),state:'active',mode:'auto'};
        devices.push(device);return {device};
      }
      return {devices};
    }
    const d = devices.find(d => p.includes('/'+d.id+'/'));
    if(p.endsWith('/ios-on-demand'))return {saved:true};
    if(p.endsWith('/setup-link'))return {deviceId:d.id,setupUrl:'https://vpn.tolf.is/anyconnect-setup.html#'+'A'.repeat(43),expiresAt:new Date(Date.now()+86400000).toISOString()};
    if (p.endsWith('/session')) {
      if (sessionError) throw Error('Session unavailable');
      if (heldSession) await heldSession;
      return {username:d.username,mode:d.mode,connected,nodes:sessionNodes};
    }
    if (p.endsWith('/policy')) {
      if (options.method === 'POST') d.mode = JSON.parse(options.body).mode;
      return {username:d.username,mode:d.mode,applied:policyApplied,supportedModes:new URL(url,'https://api.tolf.is').searchParams.get('ingress')==='moscow'?['auto','ru','lv','us','yt']:['auto','ru','lv','yt']};
    }
    if(p.endsWith('/import') && windowsGrant)return {connections:(await request('/oc/access/capabilities')).ingresses,deviceId:d.id,username:d.username,password:'test-only',certificateUrl:'https://api.tolf.is/oc/access/import/'+'A'.repeat(43)+'.p12'};
    if (p.endsWith('/import')) return {deviceId:d.id,password:'private-import-password',
      expiresAt:new Date(Date.now()+600000).toISOString(),certificateUrl:'https://api.tolf.is/import/token.p12',
      importUri:'anyconnect://import/?type=pkcs12',connectionUri:'anyconnect://create/?host=oc.tolf.is'};
    throw Error('Unexpected endpoint: '+p);
  }
  const storage = new Map();
  const c = vm.createContext({sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},window,document,API:'https://api.tolf.is',currentPlatform:'ios',serverRow:ids.serverRow,
    serverInputs:[ids.serverRiga,ids.serverMoscow],
    allowedServers:['riga','moscow'],
    console,crypto:require('node:crypto').webcrypto,Date,Promise,
    URLSearchParams,Event:class {constructor(type){this.type=type;}},
    MutationObserver:class {observe(){}},
    setInterval(){},setTimeout(fn,ms){const timer=setTimeout(fn,ms);if(ms===60000)timer.unref();return timer;},clearTimeout,navigator,AbortSignal,
    apiRequest:request,copyText:async value=>{c.copied=value;},Blob,File,AbortController,TextEncoder,btoa:s=>Buffer.from(s,"binary").toString("base64"),
    URL:class extends URL {static createObjectURL(blob){assert.equal(blob.type,'application/octet-stream');if(blob instanceof File){if(blob.name==='TOLF-AnyConnect.mobileconfig')return 'blob:test-ios';assert.equal(blob.name,'TOLF VPN Setup.cmd');setupBlobs.push(blob);return 'blob:test-setup';}return 'blob:test-package';}
      static revokeObjectURL(url){revokedUrls.push(url);}},
    fetch:async (url,options)=>{
      if(url==='https://api.tolf.is/network-metrics') return {ok:true,json:async()=>({pairs:[{source:'riga',target:'moscow'},{source:'riga',target:'us'},{source:'moscow',target:'us'}]})};
      if(url.includes('/ios-all.mobileconfig')){iosDownloads.push(url);assert.equal(options.credentials,'include');return {ok:true,arrayBuffer:async()=>new Uint8Array([48,2,1,0]).buffer};}
      if(url==='https://api.tolf.is/import/token.p12'){
        downloads.push(url);return {ok:true,arrayBuffer:async()=>new Uint8Array([48,2,1,0]).buffer};
      }
      return {ok:true,json:async()=>request(url,options)};
    }});
  const uiSource=fs.readFileSync(path.join(root,'js','ui.js'),'utf8');
  vm.runInContext(uiSource.slice(0,uiSource.indexOf('function updateSelectedServerAddress')),c);
  for (const file of ['ios-vpn-buttons.js','transport-selector.js','anyconnect-on-demand.js','anyconnect-access.js']) {
    vm.runInContext(withShares(fs.readFileSync(path.join(root,'js',file),'utf8')),c);
  }
  c.getConnectionTestServerKey=()=>c.getSelectedServerKey();
  vm.runInContext(fs.readFileSync(path.join(root,'js/network-metrics.js'),'utf8'),c);
  const dropdownSource=fs.readFileSync(path.join(root,'js/vpn-compact-selectors.js'),'utf8');
  const factory=dropdownSource.slice(dropdownSource.indexOf('  function makeDropdown('),dropdownSource.indexOf('  // Expose'));
  vm.runInContext(factory+';window.makeVpnDropdown=makeDropdown;',c);
  ids.vpnTransportAnyConnect.click(); await settle();
  assert(!descendants(ids.anyConnectAccess).some(n=>n.textContent==='Установить профиль AnyConnect'));
  assert.equal(window.ocAccess.selected(),null);
  ciscoConfirmed=true;window.dispatchEvent(new c.Event('tolf:cisco-install-confirmed'));await settle();
  assert.equal(window.ocAccess.selected(),null,'Initial manual setup requires explicit selection');
  assert(!descendants(ids.anyConnectAccess).some(n=>n.textContent==='Отозвать доступ'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.textContent==='Настроить на этом устройстве'));
  function chooseAccess(id){
    const select=descendants(ids.anyConnectAccess).find(n=>n.id==='ocDeviceSelect');
    assert(select);select.value=id;select.events.change();
  }
  chooseAccess(tablet.id);await settle();
  const usButton=modes.find(n=>n.dataset.mode==='us');
  assert(!usButton.classList.contains('hidden'));
  assert.deepEqual(modes.map(n=>n.textContent),['Авто','Россия','Рига','Нью-Йорк','YouTube']);
  assert(ids.serverRow.classList.contains('hidden'),'iOS AnyConnect overview has no entry point');
  assert(descendants(ids.anyConnectAccess).some(n=>n.classList.contains('oc-docs')),'Cisco documentation has full-width styling');
  usButton.click();await settle();
  assert(usButton.classList.contains('active'),'US uses the normal selected segment style');
  assert(usButton.attributes['data-tooltip'].includes('Нью-Йорк'));
  assert.equal(ids.anyConnectModeHelp.hidden,true);
  usButton.events.pointerenter({pointerType:'mouse'});
  assert(usButton.classList.contains('tooltip-hover'),'pointer hover shows the tooltip on touch-first devices');
  usButton.events.pointerleave();
  assert(!usButton.classList.contains('tooltip-hover'));
  usButton.events.mouseenter();
  assert(usButton.classList.contains('tooltip-hover'));
  usButton.events.mouseleave();
  assert(!usButton.classList.contains('tooltip-hover'));
  const postsBefore=calls.filter(x=>x[0]==='POST').length;
  usButton.click();await settle();
  assert(usButton.classList.contains('tooltip-open'));
  assert.equal(calls.filter(x=>x[0]==='POST').length,postsBefore);
  modes[0].click();await settle();
  assert(modes[0].attributes['data-tooltip'].includes('Рига'),'Auto describes Riga');
  for (const city of ['Москва:', 'Рига:', 'Нью-Йорк:', 'Санкт-Петербург:']) assert(modes[0].attributes['data-tooltip'].includes(city));
  const customMenus=descendants(ids.anyConnectAccess).filter(n=>n.className==='vpn-dropdown');
  assert.equal(customMenus.length,1,'iOS has a device dropdown but no ingress dropdown');
  const opener=customMenus[0].querySelector('.vpn-dropdown-button');
  opener.events.click({stopPropagation(){}});
  assert.equal(opener.attributes['aria-expanded'],'true');
  assert.equal(customMenus[0].querySelector('.vpn-dropdown-menu').hidden,false);
  const nativeSelects=descendants(ids.anyConnectAccess).filter(n=>n.tagName==='select');
  assert(nativeSelects.every(n=>n.hidden),'native menu UI is replaced');
  assert(!ids.anyConnectAccess.textContent.includes('Для Москвы, Риги и Нью-Йорка'));
  // iPhone now uses one authenticated MobileConfig with a linked certificate.
  let iosInstall=descendants(ids.anyConnectAccess).find(n=>n.tagName==='a'&&n.textContent==='Установить профиль AnyConnect');
  assert(iosInstall,'a single profile installation button is offered on iOS');
  assert.equal(iosInstall.href,'https://api.tolf.is/oc/access/devices/one/ios-all.mobileconfig');
  assert(!descendants(ids.anyConnectAccess).some(n=>n.id==='ocIosAllPilot'||n.id==='ocIngress'));
  assert(descendants(ids.anyConnectAccess).some(n=>n.textContent==='Скачать MobileConfig'&&n.href===iosInstall.href));
  assert.equal(descendants(ids.anyConnectAccess).find(n=>n.tagName==='option'&&n.value===tablet.id).textContent,'iPad','Pilot state must not change the device display name');
  const saveIos=()=>descendants(ids.anyConnectAccess).find(n=>n.textContent==='Скачать MobileConfig'&&n.href);
  await saveIos().events.click({preventDefault(){}});
  assert.equal(iosDownloads.length,1);
  assert.equal(iosShares.length,1);
  assert.equal(iosShares[0].files[0].name,'TOLF-AnyConnect.mobileconfig');
  assert.equal(iosShares[0].files[0].size,4);
  assert(!document.body.children.some(n=>n.download==='TOLF-AnyConnect.mobileconfig'),'Native share must not additionally download');
  navigator.userActivation.isActive=false;
  await saveIos().events.click({preventDefault(){}});
  assert.equal(iosShares.length,1);
  assert(ids.anyConnectAccess.textContent.includes('ещё раз'));
  navigator.userActivation.isActive=true;
  await saveIos().events.click({preventDefault(){}});
  assert.equal(iosDownloads.length,2,'Second tap reuses the downloaded file');
  assert.equal(iosShares.length,2);
  navigator.share=async()=>{throw Object.assign(Error('Cancelled'),{name:'AbortError'});};
  await saveIos().events.click({preventDefault(){}});
  assert(!document.body.children.some(n=>n.download==='TOLF-AnyConnect.mobileconfig'),'Cancellation does not trigger a download');
  navigator.canShare=()=>false;
  await saveIos().events.click({preventDefault(){}});
  assert(document.body.children.some(n=>n.download==='TOLF-AnyConnect.mobileconfig'&&n.clicked),'Unsupported sharing uses download');
  navigator.canShare=()=>true;
  navigator.share=async data=>iosShares.push(data);
  iosInstall=descendants(ids.anyConnectAccess).find(n=>n.tagName==='a'&&n.textContent==='Установить профиль AnyConnect');
  const demandChecks=descendants(ids.anyConnectAccess).filter(n=>n.type==='checkbox');
  assert.equal(demandChecks.length,5);
  demandChecks[0].checked=true;demandChecks[0].events.change();
  demandChecks[1].checked=false;demandChecks[1].events.change();
  assert.equal(new URL(iosInstall.href).searchParams.get('on_demand'),'riga,spb,us');
  assert(descendants(ids.anyConnectAccess).some(n=>n.textContent==='Скачать MobileConfig'&&n.href===iosInstall.href));
  demandChecks[0].checked=false;demandChecks[0].events.change();
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Настроить на этом устройстве'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='a'&&n.textContent==='Добавить в AnyConnect'));
  // iOS share must preserve the entire invitation, including the fragment.
  button(ids.anyConnectAccess,'Создать ссылку для другого устройства').click();await settle();
  const iosSetupUrl=descendants(ids.anyConnectAccess).find(n=>n.className==='oc-transfer-input').value;
  let shared;
  navigator.share=async data=>{shared=data;};
  await button(ids.anyConnectAccess,'Поделиться ссылкой').click();
  assert.equal(shared.text,iosSetupUrl);
  assert.equal(shared.url,undefined);
  assert(iosSetupUrl.includes('#'));
  navigator.clipboard={writeText:async value=>{c.sharedCopy=value;}};
  navigator.share=async()=>{throw Object.assign(Error('Share denied'),{name:'NotAllowedError'});};
  await button(ids.anyConnectAccess,'Поделиться ссылкой').click();
  assert.equal(c.sharedCopy,iosSetupUrl);
  assert(ids.anyConnectAccess.textContent.includes('Меню «Поделиться» недоступно. Ссылка скопирована.'));
  c.sharedCopy=null;
  navigator.share=async()=>{throw Object.assign(Error('Cancelled'),{name:'AbortError'});};
  await button(ids.anyConnectAccess,'Поделиться ссылкой').click();
  assert.equal(c.sharedCopy,null,'Cancellation does not copy');
  assert(ids.anyConnectAccess.textContent.includes('Если меню не открылось'));
  navigator.canShare=()=>false;
  await button(ids.anyConnectAccess,'Поделиться ссылкой').click();
  assert.equal(c.sharedCopy,iosSetupUrl);
  navigator.clipboard.writeText=async()=>{throw Error('Clipboard denied');};
  await button(ids.anyConnectAccess,'Поделиться ссылкой').click();
  assert(ids.anyConnectAccess.textContent.includes('Скопируйте выделенную ссылку'));
  assert.equal(descendants(ids.anyConnectAccess).find(n=>n.className==='oc-transfer-input').selectedText,iosSetupUrl);
  delete navigator.clipboard;
  navigator.canShare=()=>true;
  navigator.share=async data=>iosShares.push(data);
  window.tolfClientPlatform='android';c.currentPlatform='android';
  window.dispatchEvent(new c.Event('vpnplatformchange'));await settle();
  assert.equal(window.ocAccess.selected(),null);
  chooseAccess(first.id);await settle();
  // Legacy Android/manual flow remains available; further tests cover it.
  assert(descendants(ids.anyConnectAccess).includes(ids.anyConnectModeRow), 'routing is in the selected device section');
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='ol'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='a'&&n.textContent==='Установить Cisco Secure Client'));
  assert(!ids.anyConnectAccess.textContent.includes('Перед импортом сертификата'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Получить сертификат'));
  button(ids.anyConnectAccess,'Настроить на этом устройстве').click();
  assert(!ids.serverRiga.disabled,'Riga is enabled for activated AnyConnect access');
  ids.serverRiga.events.change();
  assert.equal(window.ocAccess.ingress().id,'riga');
  c.allowedServers=['moscow'];assert.equal(c.getSelectedServerKey(),'riga','AnyConnect ingress is independent of IKEv2 grants');c.allowedServers=['riga','moscow'];
  assert(ids.serverRiga.checked&&!ids.serverMoscow.checked);
  const connectionLink=()=>descendants(ids.anyConnectAccess).find(n=>n.tagName==='a'&&n.textContent==='Добавить в AnyConnect');
  assert.equal(new URLSearchParams(connectionLink().href.split('?')[1]).get('host'),'oc-riga.tolf.is:443');
  assert.equal(new URLSearchParams(connectionLink().href.split('?')[1]).get('certcommonname'),first.username);
  assert.equal(new URLSearchParams(connectionLink().href.split('?')[1]).get('name'),'TOLF Riga iPad');
  ids.serverMoscow.events.change();await settle();
  assert.equal(window.ocAccess.ingress().id,'moscow');
  assert.equal(new URLSearchParams(connectionLink().href.split('?')[1]).get('name'),'TOLF Moscow iPad');
  assert(descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Получить сертификат'));
  assert.equal(descendants(ids.anyConnectAccess).filter(n=>n.tagName==='input').length,0);
  const deviceRow = ids.anyConnectAccess.children.find(n=>n.className==='oc-device-row');
  assert(descendants(deviceRow).some(n=>n.tagName==='select'));
  assert(deviceRow.children.some(n=>n.tagName==='button'&&n.textContent==='Отозвать доступ'));
  assert(ids.anyConnectAccess.children.some(n=>n.className==='oc-access-header'&&
    n.children.some(child=>child.textContent==='Создать дополнительный доступ')));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Обновить'));
  button(ids.anyConnectAccess,'Создать дополнительный доступ').click();
  assert.equal(descendants(ids.anyConnectAccess).filter(n=>n.tagName==='input').length,1);
  button(ids.anyConnectAccess,'Отмена').click();
  assert.equal(descendants(ids.anyConnectAccess).filter(n=>n.tagName==='input').length,0);
  assert.equal(ids.vpnUsername.textContent,'user0_ipad');
  const statusBadge=()=>descendants(ids.anyConnectAccess).find(n=>n.className?.startsWith('oc-device-status'));
  assert.equal(statusBadge().textContent,'Подключено');
  assert(statusBadge().className.includes('oc-session-connected'));
  sessionNodes={moscow:{connected:false,available:true},riga:{connected:true,available:true}};
  window.dispatchEvent(new c.Event('focus'));await settle();
  assert.equal(statusBadge().textContent,'Подключено · Рига');
  sessionNodes=null;window.dispatchEvent(new c.Event('focus'));await settle();
  policyApplied=false;window.refreshAnyConnectTransport();await settle();
  assert(!ids.anyConnectModeSelector.classList.contains('policy-confirmed'),'pending multi-node policy cannot show the green dot');
  policyApplied=true;window.dispatchEvent(new c.Event('focus'));await settle();
  assert(ids.anyConnectModeSelector.classList.contains('policy-confirmed'),'a confirmed retry restores the indicator');
  let finishPoll;heldSession=new Promise(resolve=>{finishPoll=resolve;});
  window.dispatchEvent(new c.Event('focus'));await settle();
  assert.equal(statusBadge().textContent,'Подключено','background polling retains the confirmed status');
  finishPoll();heldSession=null;await settle();
  connected=false;window.dispatchEvent(new c.Event('focus'));await settle();
  assert.equal(statusBadge().textContent,'Не подключено');
  sessionError=true;window.dispatchEvent(new c.Event('focus'));await settle();
  assert.equal(statusBadge().textContent,'Не удалось проверить');
  sessionError=false;connected=true;window.dispatchEvent(new c.Event('focus'));await settle();
  assert(ids.anyConnectModeSelector.classList.contains('policy-confirmed'));
  const linksBefore=calls.filter(x=>x[0]==='POST'&&x[1].endsWith('/setup-link')).length;
  button(ids.anyConnectAccess,'Создать ссылку для другого устройства').click();await settle();
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Получить сертификат'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Создать ссылку для установки'));
  assert.equal(calls.filter(x=>x[0]==='POST'&&x[1].endsWith('/setup-link')).length,linksBefore+1);
  const setupUrl='https://vpn.tolf.is/anyconnect-setup.html#'+'A'.repeat(43);
  assert(descendants(ids.anyConnectAccess).some(n=>n.tagName==='input'&&n.readOnly&&n.value===setupUrl));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Скопировать ссылку'));
  const copyLink=descendants(ids.anyConnectAccess).find(n=>n.tagName==='button'&&n.attributes['aria-label']==='Скопировать ссылку');
  copyLink.click();await settle();
  assert.equal(c.copied,setupUrl);
  assert(ids.anyConnectAccess.textContent.includes('Ссылка скопирована'));
  button(ids.anyConnectAccess,'Настроить на этом устройстве').click();
  const beforeImport=calls.filter(call=>call[1].endsWith('/import')).length;
  assert(button(ids.anyConnectAccess,'Получить сертификат').disabled);
  assert(button(ids.anyConnectAccess,'Сертификат уже импортирован').disabled);
  button(ids.anyConnectAccess,'Получить сертификат').events.click();await settle();
  assert.equal(calls.filter(call=>call[1].endsWith('/import')).length,beforeImport);
  button(ids.anyConnectAccess,'Соединение добавлено').click();
  assert(!descendants(ids.anyConnectAccess).some(n=>n.textContent==='Соединение добавлено'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='a'&&n.textContent==='Добавить в AnyConnect'));
  assert(ids.anyConnectAccess.textContent.includes('✓ Соединение добавлено'));
  button(ids.anyConnectAccess,'Добавить заново').click();
  assert(button(ids.anyConnectAccess,'Получить сертификат').disabled);
  button(ids.anyConnectAccess,'Соединение добавлено').click();
  assert(!button(ids.anyConnectAccess,'Получить сертификат').disabled);
  button(ids.anyConnectAccess,'Сертификат уже импортирован').click();await settle();
  assert(ids.anyConnectAccess.textContent.includes('✓ Сертификат уже импортирован'));
  assert.equal(calls.filter(call=>call[1].endsWith('/import')).length,beforeImport,'existing certificate does not issue a bundle');
  const ingressSelect=()=>descendants(ids.anyConnectAccess).find(n=>n.id==='ocIngress');
  ingressSelect().value='riga';ingressSelect().events.change();
  button(ids.anyConnectAccess,'Настроить на этом устройстве').click();
  assert.equal(descendants(ids.anyConnectAccess).find(n=>n.className==='oc-steps').scrolled.block,'start','repeated local setup opens the selected ingress steps');
  assert(button(ids.anyConnectAccess,'Получить сертификат').disabled,'a different ingress needs connection confirmation');
  button(ids.anyConnectAccess,'Соединение добавлено').click();
  assert(ids.anyConnectAccess.textContent.includes('✓ Сертификат уже импортирован'),'the certificate belongs to the device across ingress changes');
  assert.equal(calls.filter(call=>call[1].endsWith('/import')).length,beforeImport);
  ingressSelect().value='moscow';ingressSelect().events.change();button(ids.anyConnectAccess,'Соединение добавлено').click();
  assert(!descendants(ids.anyConnectAccess).some(n=>n.attributes['aria-label']==='Скопировать пароль'));
  button(ids.anyConnectAccess,'Получить сертификат').click(); await settle();
  assert(ids.anyConnectAccess.textContent.includes('private-import-password'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Скопировать пароль'));
  const copyIcon = descendants(ids.anyConnectAccess).find(n=>n.tagName==='button'&&n.attributes['aria-label']==='Скопировать пароль');
  assert(copyIcon);copyIcon.click();await settle();
  assert.equal(c.copied,'private-import-password');
  const copyControl = descendants(ids.anyConnectAccess).find(n=>n.className==='oc-copy-control');
  assert(copyControl.children.some(n=>n.className==='oc-copy-feedback'&&n.textContent==='Пароль скопирован'));
  assert(!descendants(ids.anyConnectAccess).find(n=>n.className==='oc-message').textContent.includes('Пароль скопирован'));
  const certificateStep = descendants(ids.anyConnectAccess).find(n=>n.className==='oc-step'&&n.textContent.startsWith('4.'));
  const importPosition = certificateStep.children.findIndex(n=>n.className==='oc-actions oc-import-actions');
  assert(certificateStep.children[importPosition-1].textContent.includes('Перед импортом сертификата'));
  assert(certificateStep.children[importPosition+1].className==='oc-note');
  assert(certificateStep.children.at(-1).className==='oc-note');
  assert(!ids.anyConnectAccess.textContent.includes(first.username));
  const connectionStep = descendants(ids.anyConnectAccess).find(n=>n.className==='oc-step'&&n.textContent.startsWith('3.'));
  const steps = descendants(ids.anyConnectAccess).find(n=>n.className==='oc-steps');
  assert.equal(steps.children[0],connectionStep);
  assert.equal(steps.children[1],certificateStep);
  assert(connectionStep.children[0].textContent.includes('«iPad»'));
  assert(certificateStep.children[0].textContent.includes('«iPad»'));
  assert(connectionStep.textContent.includes('Сначала добавьте соединение'));
  assert(button(ids.anyConnectAccess,'Получить сертификат').className.includes('oc-prepare'));
  assert(!connectionStep.children.some(n=>n.tagName==='a'));
  assert(connectionStep.textContent.includes('✓ Соединение добавлено'));
  const importLink = descendants(ids.anyConnectAccess).find(n=>n.tagName==='a'&&n.textContent==='Импортировать в AnyConnect');
  assert(importLink.className.includes('button-link')&&importLink.className.includes('primary'));
  button(ids.anyConnectAccess,'Скачать сертификат .p12').click();await settle();
  const downloadAnchor=document.body.children.at(-1);
  assert.equal(downloadAnchor.href,'blob:test-package');
  assert.equal(downloadAnchor.download,'TOLF-AnyConnect.p12');
  assert(downloadAnchor.clicked&&downloadAnchor.removed);
  button(ids.anyConnectAccess,'Скачать сертификат .p12').click();await settle();
  assert.equal(downloads.length,1,'repeat save reuses the one-time download in page memory');
  const select = descendants(ids.anyConnectAccess).find(n=>n.tagName==='select');
  select.value = second.id; select.events.change(); await settle();
  assert(descendants(ids.anyConnectAccess).includes(ids.anyConnectModeRow), 'routing survives device changes');
  assert(!ids.anyConnectAccess.textContent.includes('private-import-password'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.className==='oc-copy-feedback'));
  assert.deepEqual(revokedUrls,['blob:test-package']);
  assert.equal(ids.vpnUsername.textContent,'user0_ipad');
  button(ids.anyConnectAccess,'Настроить на этом устройстве').click();
  assert(button(ids.anyConnectAccess,'Получить сертификат').disabled,'a different device needs its own confirmation');
  assert(descendants(ids.anyConnectAccess).filter(n=>n.tagName==='h4').some(n=>n.textContent==='3. Добавьте соединение для «Phone» — Москва'));
  assert(descendants(ids.anyConnectAccess).filter(n=>n.tagName==='h4').some(n=>n.textContent==='4. Получите сертификат для импорта в AnyConnect — «Phone»'));
  modes[1].click(); await settle();
  assert.equal(first.mode,'auto'); assert.equal(second.mode,'ru');
  button(ids.anyConnectAccess,'Создать дополнительный доступ').click();
  const nameInput = descendants(ids.anyConnectAccess).find(n=>n.tagName==='input');
  nameInput.value='New device';nameInput.events.input();
  button(ids.anyConnectAccess,'Создать доступ').click();await settle();
  assert.equal(descendants(ids.anyConnectAccess).filter(n=>n.tagName==='input').length,0);
  assert.equal(ids.vpnUsername.textContent,'user0_ipad');
  assert(!ids.anyConnectAccess.textContent.includes('private-import-password'));
  assert(calls.every(call => !call[1].includes('/oc-test')));
  assert(calls.filter(call=>call[1].endsWith('/policy')||call[1].endsWith('/session')).every(call=>call[2]==='include'));
  window.setAnyConnectAccount({authenticated:true,userId:'owner'});
  assert.equal(ids.vpnUsername.textContent,'');
  assert(ids.usernameRow.classList.contains('hidden'));
  window.setAnyConnectAccount({authenticated:true,userId:'owner',vpn:{username:'user0_ipad'}});
  assert.equal(ids.vpnUsername.textContent,'user0_ipad');
  // A page reload must not silently restore the previous access.
  c.currentPlatform='ios';window.dispatchEvent(new c.Event('vpnplatformchange'));
  chooseAccess(tablet.id);await settle();
  ids.vpnTransportAnyConnect.click();
  window.ocAccess.selectIngress('moscow');
  await settle();
  const selectedBefore=window.ocAccess.selected().id;
  vm.runInContext(fs.readFileSync(path.join(root,'js/anyconnect-access.js'),'utf8'),c);
  await settle();
  assert.equal(window.ocAccess.selected(),null);
  const placeholder=descendants(ids.anyConnectAccess).find(n=>n.id==='ocDeviceSelect');
  assert.equal(placeholder.value,'');
  assert(placeholder.children.some(n=>n.value===''&&n.textContent==='Выберите устройство'));
  chooseAccess(selectedBefore);await settle();
  window.ocAccess.selectIngress('us');
  assert.equal(window.ocAccess.ingress().host,'oc-us-moscow.tolf.is:4443');
  // Simulate a reload: saved New York precedes asynchronous capabilities.
  vm.runInContext(fs.readFileSync(path.join(root,'js/anyconnect-access.js'),'utf8'),c);
  window.dispatchEvent(new c.Event('tolf:network-context-changed'));
  await settle();
  assert.equal(window.ocAccess.selected(),null);
  chooseAccess(selectedBefore);await settle();
  assert.equal(window.ocAccess.ingress().id,'us');
  assert.equal(descendants(ids.networkMetrics).filter(n=>n.className==='network-table-pair')[0].textContent,'Нью-Йорк ↔ Рига');
  assert.equal(descendants(ids.networkMetrics).filter(n=>n.className==='network-table-pair')[1].textContent,'Нью-Йорк ↔ Москва');

  let usPanel=descendants(ids.anyConnectAccess);
  assert.equal(usPanel.filter(n=>n.type==='checkbox').length,5,'Only the on-demand controls are offered');
  const usInstall=usPanel.find(n=>n.href?.includes('ios-all.mobileconfig'));
  assert(usInstall && !usInstall.hidden);
  assert(!new URL(usInstall.href).searchParams.has('buttons'));
  window.tolfClientPlatform='android';c.currentPlatform='android'; window.dispatchEvent(new c.Event('vpnplatformchange'));
  chooseAccess(second.id);await settle();
  button(ids.anyConnectAccess,'Настроить на этом устройстве').click();
  const usUri=descendants(ids.anyConnectAccess).find(n=>n.textContent==='Добавить в AnyConnect').href;
  const usParams=new URLSearchParams(usUri.split('?')[1]);
  assert.equal(usParams.get('host'),'oc-us-moscow.tolf.is:4443');
  assert(usParams.get('name').startsWith('TOLF New York '));
  await settle();
  // A late session response must not restore the green indicator after logout.
  let release; heldSession = new Promise(resolve=>{release=resolve;});
  window.dispatchEvent(new c.Event('focus')); await settle();
  window.setAnyConnectAccount(null); release(); await settle();
  assert.equal(ids.anyConnectAccess.textContent,'');
  assert(!ids.anyConnectModeSelector.classList.contains('policy-confirmed'));
  assert(modes.every(n=>n.disabled));
  window.location={search:'?ocDevice=two'};
  window.tolfAccountState={authenticated:true,userId:'owner',vpn:{username:'user0_ipad'}};
  vm.runInContext(fs.readFileSync(path.join(root,'js','anyconnect-access.js'),'utf8'),c);await settle();
  assert.equal(window.ocAccess.selected().id,'two','receiving link selects its device');
  window.setAnyConnectAccount(null);
  devices.length=0;
  window.setAnyConnectAccount({authenticated:true,userId:'different-owner'});await settle();
  assert.equal(window.ocAccess.selected(),null);
  assert(ids.anyConnectAccess.textContent.includes('В текущем личном кабинете нет этого доступа'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.tagName==='button'&&n.textContent==='Получить сертификат'));

  // Windows manual delivery uses the shared setup and the selected applied route.
  window.setAnyConnectAccount(null);
  windowsGrant=true;policyApplied=true;
  const winDevice={platform:'windows',id:'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',label:'Windows',username:'tolf-oc-aaaaaaaabbbbccccddddeeeeeeeeeeee',state:'active',mode:'us'};
  devices.push(winDevice);
  c.currentPlatform='windows';window.tolfClientPlatform='windows';
  vm.runInContext(fs.readFileSync(path.join(root,'js/openconnect-windows-setup.js'),'utf8'),c);
  window.location={search:''};
  window.tolfAccountState={authenticated:true,userId:'windows-owner',vpn:{username:'windows'}};
  vm.runInContext(fs.readFileSync(path.join(root,'js/anyconnect-access.js'),'utf8'),c);await settle();
  assert.equal(window.ocAccess.selected(),null,'Windows must not inherit another device');
  chooseAccess(winDevice.id);await settle();
  window.ocAccess.selectIngress('moscow');await settle();
  assert(!ids.anyConnectAccess.textContent.includes('Настроить на этом устройстве'));
  assert(!descendants(ids.anyConnectAccess).some(n=>n.textContent==='Соединение добавлено'),'Windows setup does not require manual certificate entry');
  const exclusionsField=descendants(ids.anyConnectAccess).find(n=>n.id==='ocWindowsExcludedNetworks');
  assert(exclusionsField);
  exclusionsField.value='192.168.200.118/24\n10.0.21.10';
  exclusionsField.events.input();
  await button(ids.anyConnectAccess,'Скачать файл настройки').click();await settle();
  assert.equal(setupBlobs.length,1);
  const cmd=await setupBlobs[0].text();
  const encoded=cmd.match(/-ConfigBase64 '([^']+)'/)[1];
  const config=JSON.parse(Buffer.from(encoded,'base64').toString('utf8'));
  assert.equal(config.profiles[0].name,'TOLF Moscow');
  assert.deepEqual(config.excludedNetworks,['192.168.200.0/24','10.0.21.10/32']);
  assert.equal(config.profiles[0].gateway,'https://oc.tolf.is:4443');
  assert.equal(config.deviceId,winDevice.id);
  assert(document.body.children.some(n=>n.download==='TOLF VPN Setup.cmd'));
  policyApplied=false;
  await button(ids.anyConnectAccess,'Скачать файл настройки').click();await settle();
  assert.equal(setupBlobs.length,1,'Unapplied policy blocks setup download');
  // A new page restores only the pilot's selection. Pending writes coalesce.
  let savedDemand, releaseDemand;
  const waitSave = new Promise(resolve=>{releaseDemand=resolve;});
  const pilot = window.createAnyConnectOnDemand({enabled:true,cities:['moscow']}, async value=>{
    await waitSave; savedDemand=value;
  });
  const choices = descendants(pilot.render('en')).filter(n=>n.type==='checkbox');
  assert.equal(pilot.profileUrl('file'),'file?on_demand=moscow');
  for(const i of [2,3,1]){choices[i].checked=!choices[i].checked;choices[i].events.change();}
  releaseDemand(); await settle();
  const restored = window.createAnyConnectOnDemand(savedDemand);
  assert.equal(restored.profileUrl('file'),'file?on_demand=riga%2Cspb');
  assert.equal(window.createAnyConnectOnDemand().profileUrl('file'),'file');
  console.log('PASS personal UI: device selection, import secret clearing, isolated routing, authenticated endpoints, stale session after logout');
})().catch(error=>{console.error(error);process.exitCode=1;});
