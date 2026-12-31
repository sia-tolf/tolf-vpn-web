const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
(async()=>{
const dom=new JSDOM(fs.readFileSync('my-vpn/index.html','utf8'),{runScripts:'outside-only',url:'https://vpn.tolf.is/'});
const w=dom.window,d=w.document;
try{
d.documentElement.lang='ru';d.body.classList.add('manual-setup-open');
w.currentPlatform='ios';w.getVpnTransport=()=> 'ikev2';
w.tolfIosManual={active:()=>w.currentPlatform==='ios',client:()=> 'native'};
w.tolfMobileIkev2Ready=w.tolfMobileSpbReady=true;w.t=key=>key;
w.LOCAL_ID_DEFAULTS={riga:'sr',moscow:'',us:'auto',spb:'auto'};
w.LOCAL_ID_OPTIONS={riga:{sr:'sr',ru:'ru'},moscow:{'':'empty',ru:'ru'},us:{auto:'auto'},spb:{auto:'auto'}};
w.tolfAccountState={authenticated:true,userId:'ordinary-user'};
const device={id:'ordinary-ios',name:'iPhone',platform:'ios',server:null,created:1760000000,state:'active',mode:'profile',revision:'v1',confirmed:true,installPending:false,
originalRoutes:{riga:'auto',moscow:'auto',spb:'auto',us:'auto'},routes:{riga:'profile',moscow:'profile',spb:'profile',us:'profile'},confirmedRoutes:{riga:true,moscow:true,spb:true,us:true}};
const state={enabled:true,androidEnabled:false,sharedEnabled:false,revision:'initial',mode:'profile',confirmed:false,devices:[device]};
w.apiRequest=async path=>path.includes('options')?{localIds:{riga:['sr','ru'],moscow:['','ru'],us:['auto'],spb:['auto']}}:structuredClone(state);
w.setInterval=fn=>{w.sync=fn;};w.setInstallLink=()=>{};
w.eval(fs.readFileSync('js/vpn-compact-selectors.js','utf8'));
await new Promise(resolve=>setImmediate(resolve));w.sync();
const menu=d.querySelector('#vpnEntryDropdown'),all=menu.querySelector('[data-value="all"]');
assert(all&&!all.disabled);
all.click();
const name=d.querySelector('#ikeDeviceNameRow input');
assert.equal(name.parentElement.hidden,false);name.value='New iPhone';
assert.equal((await w.tolfIkeDevice.prepare()).deviceName,'New iPhone');
const panel=d.querySelector('#ikeCurrentRoute');
assert.equal(panel.hidden,false);assert.equal(panel.querySelectorAll('.ike-device-card').length,1);
assert.equal(panel.querySelectorAll('[data-route-city]').length,4);
w.currentPlatform='android';w.sync();await new Promise(resolve=>setImmediate(resolve));w.sync();
assert.equal(panel.hidden,true);
assert.equal(menu.querySelector('[data-value="all"]'),null);
assert.deepEqual(Object.keys(await w.tolfIkeDevice.prepare()),[]);
console.log('PASS ordinary-account iOS named bundle and four-route editor; Android remains unavailable');
}finally{dom.window.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

