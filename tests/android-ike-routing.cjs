const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
(async()=>{
const dom=new JSDOM(fs.readFileSync('my-vpn/index.html','utf8'),{runScripts:'outside-only',url:'https://vpn.tolf.is/'});
const w=dom.window,d=w.document;
try{
d.documentElement.lang='ru';d.body.classList.add('manual-setup-open');
w.currentPlatform='android';w.getVpnTransport=()=> 'ikev2';
w.tolfIosManual={active:()=> false,client:()=> 'native'};
w.tolfMobileIkev2Ready=w.tolfMobileSpbReady=true;
w.t=key=>key;
w.LOCAL_ID_DEFAULTS={riga:'sr',moscow:'',us:'auto',spb:'auto'};
w.LOCAL_ID_OPTIONS={riga:{sr:'sr',ru:'ru'},moscow:{'':'empty',ru:'ru'},us:{auto:'auto'},spb:{auto:'auto'}};
w.tolfAccountState={authenticated:true,userId:'owner'};
const base={created:1760000000,state:'active',mode:'profile',revision:'v1',confirmed:true,installPending:false,
originalRoutes:{riga:'auto',moscow:'auto',spb:'auto',us:'auto'},routes:{riga:'profile',moscow:'profile',spb:'profile',us:'profile'},confirmedRoutes:{riga:true,moscow:true,spb:true,us:true}};
const state={enabled:true,androidEnabled:true,sharedEnabled:true,revision:'initial',mode:'profile',confirmed:true,devices:[{...base,id:'a',name:'Samsung',platform:'android',server:'spb'},{...base,id:'i',name:'iPhone',platform:'ios'}]};
w.apiRequest=async path=>path.includes('options')?{localIds:{riga:['sr','ru'],moscow:['','ru'],us:['auto'],spb:['auto']}}:structuredClone(state);
w.setInterval=fn=>{w.sync=fn;};w.setInstallLink=()=>{};
w.eval(fs.readFileSync('js/vpn-compact-selectors.js','utf8'));
await new Promise(resolve=>setImmediate(resolve));w.sync();
const menu=d.querySelector('#vpnEntryDropdown');menu.querySelector('[data-value="riga"]').click();
await new Promise(resolve=>setImmediate(resolve));w.sync();
const panel=d.querySelector('#ikeCurrentRoute');
assert.equal(panel.hidden,false);
assert.equal(panel.querySelectorAll('.ike-device-card').length,1);
assert.equal(panel.querySelector('.ike-device-card').dataset.deviceId,'a');
assert.deepEqual([...panel.querySelectorAll('[data-route-city]')].map(x=>x.dataset.routeCity),['spb']);
const name=d.querySelector('#ikeDeviceNameRow input');
assert.equal(name.parentElement.hidden,false);name.value='New Android';
const params=await w.tolfIkeDevice.prepare();
assert.equal(params.deviceName,'New Android');assert(params.deviceRequest);
w.currentPlatform='ios';w.tolfIosManual.active=()=>true;w.sync();await new Promise(resolve=>setImmediate(resolve));
assert.equal(panel.querySelector('.ike-device-card').dataset.deviceId,'i');
assert.equal(panel.querySelectorAll('[data-route-city]').length,4);
console.log('PASS Android one-city route editor, named profile setup, platform isolation, unchanged iOS four-city editor');
}finally{dom.window.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

