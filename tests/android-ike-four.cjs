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
const cities=['riga','moscow','spb','us'];
const device={id:'bundle',name:'Samsung',platform:'android',server:null,created:1760000000,state:'active',mode:'profile',revision:'v1',confirmed:true,installPending:true,
originalRoutes:{riga:'auto',moscow:'auto',spb:'auto',us:'auto'},routes:{riga:'profile',moscow:'profile',spb:'profile',us:'profile'},confirmedRoutes:{riga:true,moscow:true,spb:true,us:true}};
const state={enabled:true,androidEnabled:true,sharedEnabled:true,revision:'initial',mode:'profile',confirmed:true,devices:[device]};
const profileUrls=Object.fromEntries(cities.map((city,i)=>[city,'https://config.tolf.is/p/'+String(i).repeat(16)+'/TOLF-VPN.sswan']));
const actions=[];
w.apiRequest=async (path,options)=>{
  if(path.endsWith('/links')){actions.push('links');return {ok:true,profileUrls};}
  if(path.endsWith('/installed')){actions.push('installed');device.installPending=false;return {ok:true};}
  if(path.includes('options'))return {localIds:{riga:['sr','ru'],moscow:['','ru'],us:['auto'],spb:['auto']}};
  return structuredClone(state);
};
w.setInterval=fn=>{w.sync=fn;};w.setInstallLink=()=>{};
w.eval(fs.readFileSync('js/vpn-compact-selectors.js','utf8'));
await new Promise(resolve=>setImmediate(resolve));w.sync();
await new Promise(resolve=>setImmediate(resolve));w.sync();
const menu=d.querySelector('#vpnEntryDropdown');const all=menu.querySelector('[data-value="all"]');
assert(all&&!all.disabled);
all.click();
assert.equal(w.tolfManualEntry.selected(),'all');
assert.equal(d.querySelector('#ikeDeviceNameRow').hidden,false);
const pending=d.querySelector('#ikePendingInstall');
const links=[...pending.querySelectorAll('a[data-ike-android-city]')];
assert.deepEqual(links.map(a=>a.dataset.ikeAndroidCity),cities);
assert.equal(new Set(links.map(a=>a.href)).size,4);
assert(links.every(a=>a.href.startsWith('intent://config.tolf.is/p/')&&a.href.includes('package=org.strongswan.android')&&a.href.includes('S.browser_fallback_url=')));
assert.deepEqual(actions,['links']);
assert.equal(device.installPending,true);
pending.querySelector('button.secondary').click();
await new Promise(resolve=>setImmediate(resolve));w.sync();await new Promise(resolve=>setImmediate(resolve));
assert.deepEqual(actions,['links','installed']);
assert.equal(pending.hidden,true);
assert.equal(d.querySelectorAll('#ikeCurrentRoute [data-route-city]').length,4);
console.log('PASS Android 4-server option, four direct strongSwan links, explicit installation confirmation, grouped route editor');
}finally{dom.window.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

