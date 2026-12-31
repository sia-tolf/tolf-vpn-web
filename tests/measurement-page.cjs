const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function target(){const handlers={};return {addEventListener(n,f){(handlers[n]||=[]).push(f);},emit(n,e={}){for(const f of handlers[n]||[])f(e);}};}
function element(){return Object.assign(target(),{value:'',textContent:'',hidden:false,disabled:false,checked:false,dataset:{},attrs:{},classList:{toggle(){}},setAttribute(k,v){this.attrs[k]=v;}});}
const ids={};for(const id of ['measurementServer','measurementCancel','measurementBack','connectionTestButton','connectionTestTitle','connectionTestStatus','connectionTestLatency','connectionTestJitter','connectionTestDownload','connectionTestUpload'])ids[id]=element();
const languages=['en','ru','lv'].map(l=>{const e=element();e.dataset.language=l;return e;});
const translated=element();translated.dataset.i18n='connectionCheckTitle';
const document=Object.assign(target(),{documentElement:{lang:'en'},getElementById:id=>ids[id],querySelectorAll:s=>s==='[data-language]'?languages:s==='[data-i18n]'?[translated]:[]});
const window=target(),values=new Map([['tolfSelectedServer','moscow'],['tolfMeasurementServer','riga'],['tolfMeasurementMode','vpn']]);
const location={href:'https://vpn.tolf.is/connection/?lang=ru&server=us&mode=vpn'};
const pending=[];
const c=vm.createContext({window,document,location,URL,CustomEvent:class{constructor(type){this.type=type;}},history:{replaceState(_,__,url){location.href=new URL(url,location.href).href;}},localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},I18N:{},currentLanguage:'ru',API:'https://api.tolf.is',MEASUREMENT_TARGETS:{riga:{},moscow:{},us:{},spb:{}},fetch:(url,options)=>{assert.equal(url,'https://api.tolf.is/entry-point-recommendation');assert.equal(options.cache,'no-store');return new Promise((resolve,reject)=>pending.push({resolve,reject}));},renderConnectionTestTarget(){},resetConnectionTestContext(){window.updateMeasurementControls(false);}});
window.dispatchEvent=e=>window.emit(e.type,e);
for(const lang of ['en','ru','lv'])vm.runInContext(fs.readFileSync(path.join(root,'js/locales/'+lang+'.js'),'utf8'),c);
vm.runInContext(fs.readFileSync(path.join(root,'js/measurements-page.js'),'utf8'),c);
const tick = () => new Promise(resolve=>setImmediate(resolve));
async function recommend(entryPoint) {
  pending.shift().resolve({ok:true,json:async()=>({entryPoint})});
  await tick();
}
(async()=>{
document.emit('DOMContentLoaded');
window.emit('pageshow',{persisted:false});
assert.equal(pending.length,1);
assert.equal(ids.measurementServer.value,'','ignore legacy VPN selection, storage and URL');
assert.equal(ids.connectionTestButton.disabled,true);
assert.equal(ids.measurementServer.disabled,false,'manual selection is available immediately');
assert.equal(new URL(location.href).searchParams.has('mode'),false);
assert.equal(new URL(location.href).searchParams.has('server'),false);
pending.shift().reject(new Error('offline')); await tick();
assert.equal(ids.measurementServer.value,'');
window.emit('pageshow',{persisted:true});
await recommend('unknown');
assert.equal(window.canStartConnectionMeasurement(),false);
window.emit('pageshow',{persisted:true});
await recommend('moscow');
assert.equal(ids.measurementServer.value,'moscow');
assert.equal(ids.connectionTestButton.disabled,false);
assert.equal(window.canStartConnectionMeasurement(),true);
window.emit('pageshow',{persisted:true});
ids.measurementServer.value='spb'; ids.measurementServer.emit('change');
await recommend('riga');
assert.equal(ids.measurementServer.value,'spb','late recommendation must preserve manual choice');
assert.equal(window.canStartConnectionMeasurement(),true);
window.updateMeasurementControls(true);
assert.equal(ids.measurementServer.disabled,true);
assert.equal(ids.measurementCancel.hidden,false);
assert.equal(window.canStartConnectionMeasurement(),false);
ids.measurementCancel.emit('click');
assert.equal(ids.measurementCancel.hidden,true);
assert.equal(ids.measurementServer.disabled,false);
assert.equal(translated.textContent,'Проверка соединения');
languages[2].emit('click');
assert.equal(document.documentElement.lang,'lv');
assert.equal(translated.textContent,'Savienojuma pārbaude');
assert.equal(ids.measurementBack.href,'../?lang=lv');
assert.equal(values.get('tolfSelectedServer'),'moscow');
assert.equal(values.get('tolfMeasurementServer'),'riga');
assert.equal(ids.measurementServer.value,'spb');
for(const lang of ['en','ru','lv']) {
 assert.ok(c.I18N[lang].measurementDirectHelp);
 assert.ok(!/VPN|OpenConnect|туннел/i.test(c.I18N[lang].measurementDirectHelp));
}
const index=fs.readFileSync(path.join(root,'my-vpn/index.html'),'utf8');
for(const id of ['connectionTestCard','networkThroughputCard','connectionTestButton'])assert.ok(!index.includes('id="'+id+'"'),'measurement block removed from VPN setup');
for(const name of ['connection-test','network-metrics','latency','librespeed','measurement-targets','confirmed-upload'])assert.ok(!index.includes('src="js/'+name+'.js'),'measurement engine removed from setup');
assert.ok(index.includes('data-measurement-link'));
assert.ok(!index.includes('id="latencyRiga"'));
const html=fs.readFileSync(path.join(root,'connection/index.html'),'utf8');
for(const id of ['measurementServer','connectionTestCard','networkThroughputCard'])assert.ok(html.includes('id="'+id+'"'));
for(const id of ['measurementMode','measurementVpnConnected']) assert.ok(!html.includes('id="'+id+'"'));
assert.ok(html.includes('<details')&&html.includes('measurementNetworkHelp'));
assert.ok(!html.includes('measurementVpnOff'),'do not ask the user to disconnect VPN for a direct measurement');
const engine=fs.readFileSync(path.join(root,'js/connection-test.js'),'utf8'),lib=fs.readFileSync(path.join(root,'js/librespeed.js'),'utf8');
assert.ok(engine.includes('setParameter("workerFile", "/speedtest_worker.js")'));
assert.ok(lib.includes('this._settings.workerFile || "speedtest_worker.js"'));
console.log('PASS recommendation, manual override, unavailable service, public-only UI, cancellation and localization');
})().catch(error=>{console.error(error);process.exitCode=1;});
