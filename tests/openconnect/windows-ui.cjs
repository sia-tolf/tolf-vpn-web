const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('assert/strict');
const id='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',username='tolf-oc-'+id.replaceAll('-',''),device={id,username,platform:'windows',label:'Windows',state:'active',expires_at:'2030-01-01T00:00:00Z',mode:'auto'};
const ingresses=Object.entries({moscow:'oc.tolf.is:4443',riga:'oc-riga.tolf.is:443',spb:'oc-spb.tolf.is:4443',us:'oc-us.tolf.is:4443'}).map(([id,host])=>({id,host}));
const grant={deviceId:id,username,password:'x',expiresAt:device.expires_at,certificateUrl:'https://api.tolf.is/oc/access/import/'+'x'.repeat(43)+'.p12',connections:ingresses};
const tick=()=>new Promise(r=>setTimeout(r,25));
let windowsSetup,links=0;
async function receive(files,options){
 const w=new JSDOM(fs.readFileSync('anyconnect-setup.html','utf8'),{url:'https://vpn.tolf.is/anyconnect-setup.html#'+'z'.repeat(43),runScripts:'outside-only'}).window;
 try{
 Object.defineProperty(w.navigator,'userAgent',{value:'Windows NT 10.0'});
 w.TextEncoder=TextEncoder;w.URL.createObjectURL=b=>{files.push(b);return 'blob:test'};
 w.HTMLAnchorElement.prototype.click=()=>{};
 let claims=0;
 w.fetch=async (url,opts)=>{
  assert.equal(opts.credentials,'omit');
  if(opts.method==='POST'){assert(url.endsWith('/claim'));claims++;return {ok:true,json:()=>({...grant,windowsSetup:options})}}
  return {ok:true,json:()=>({label:'Windows',windowsPoints:options.points})}
 };
 for(const name of ['openconnect-windows-setup','anyconnect-setup'])w.eval(fs.readFileSync('js/'+name+'.js','utf8'));
 await tick();assert.equal(claims,0);
 const button=w.document.querySelector('#anyConnectAccess button');
 assert.equal(button.textContent,'Download setup file');button.click();await tick();assert.equal(claims,1);
 }finally{w.close()}
}
async function test(quick){
const w=new JSDOM(fs.readFileSync(quick?'quick/index.html':'index.html','utf8'),{url:'https://vpn.tolf.is/'+(quick?'quick/?platform=windows&protocol=anyconnect&lang=ru':'?ocDevice='+id),runScripts:'outside-only'}).window;
try{
const d=w.document,get=id=>d.getElementById(id);
Object.defineProperty(w.navigator,'userAgent',{value:quick?'Windows NT 10.0':'Macintosh; Intel Mac OS X'});
Object.assign(w,{TextEncoder,TextDecoder,AbortSignal,currentPlatform:'windows',isCiscoClientConfirmed:()=>true,tolfAccountState:{authenticated:true,userId:'test'},API:'https://api.tolf.is'});
let files=[],imports=0,creates=0;
w.URL.createObjectURL=b=>{files.push(b);return 'blob:test'};w.HTMLAnchorElement.prototype.click=()=>{};w.URL.revokeObjectURL=()=>{};
w.apiRequest=async (path,opts={})=>{
 if(path.endsWith('/windows-setup-link')){
  links++;windowsSetup=JSON.parse(opts.body);
  return {deviceId:id,setupUrl:'https://vpn.tolf.is/anyconnect-setup.html#'+'z'.repeat(43),expiresAt:device.expires_at};
 }
 if(path.endsWith('/import')){imports++;return grant}
 if(path.includes('/policy?'))return {mode:'auto',applied:true};
 if(path.endsWith('/devices')){if(opts.method==='POST'){assert.equal(JSON.parse(opts.body).platform,'windows');creates++}
 return {devices:[device,{...device,id:'tablet',label:'iPad',platform:'ios'}],device}}
 if(path.endsWith('/capabilities'))return {version:1,issuance:true,guestSetup:true,ingresses};
 if(path==='/me')return w.tolfAccountState;
 throw Error('Unexpected '+path)
};
w.fetch=async (url,opts)=>({ok:true,json:()=>w.apiRequest(url.replace(w.API,''),opts)});
if(!quick){
 Object.defineProperties(w.navigator,{platform:{value:'MacIntel'},maxTouchPoints:{value:5}});
 w.sessionStorage.setItem('tolfCiscoInstalled:windows','true');
 w.getVpnTransport=()=>'anyconnect';
 w.eval(fs.readFileSync('js/cisco-client-install.js','utf8'));
 assert.equal(w.tolfClientPlatform,'ios');
}
const scripts=['js/openconnect-windows-setup.js',...(quick?['quick/strings-1.js','quick/windows-1.js','js/anyconnect-on-demand.js','quick/quick-1.js']:['js/anyconnect-access.js'])];
w.eval(scripts.map(p=>fs.readFileSync(p,'utf8')).join('\n;\n'));
await tick();
async function verify(list){
 assert.equal(files.length,1,d.querySelector('.oc-message')?.textContent||get('message')?.textContent);
 const cmd=await new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(files.pop())});
 assert(cmd.includes('openconnect-setup-v2.ps1')&&cmd.length<8191);
 const config=JSON.parse(Buffer.from(cmd.match(/-ConfigBase64 '([^']+)'/)[1],'base64'));
 assert.deepEqual(config.profiles.map(p=>p.gateway),list.map(p=>'https://'+p.host));
 assert.deepEqual(config.excludedNetworks,quick?[]:['192.168.3.0/24']);
}
if(quick){
 get('quickClientConfirmed').click();get('prepare').click();await tick();get('ocWindowsAutoDownload').click();await tick();await verify(ingresses);get('ocWindowsManual').click();
 const picker=get('ocManualPoint');assert.equal(picker.options.length,4);
 picker.value='spb';picker.dispatchEvent(new w.Event('change'));
 assert.equal(get('ocWindowsGateway').value,'https://oc-spb.tolf.is:4443');
 assert.equal(creates,1);assert.equal(imports,1);
}else{
 assert.equal(get('ocDeviceSelect').options.length,1);
 assert.equal(get('ocDeviceSelect').options[0].textContent,'Windows');
 assert(!d.querySelector('.oc-destinations').textContent.includes('Set up on this device'));
 assert(d.querySelector('.oc-destinations').textContent.includes('Download setup file'));
 const boxes=()=>[...d.querySelectorAll('.oc-win-points input')];
 const btn=()=>get('ocWinDownload');
 assert.equal(boxes().length,4);assert(boxes().every(b=>b.checked));
 const field=get('ocWindowsExcludedNetworks');field.value='192.168.3.22/24';field.dispatchEvent(new w.Event('input'));
 for(let mask=0;mask<=15;mask++){
  for(let i=0;i<4;i++)if(boxes()[i].checked!==Boolean(mask&(1<<i)))boxes()[i].click();
  assert.equal(btn().disabled,!mask);assert.equal(get("ocWinSend").disabled,!mask);
  assert.equal(d.querySelector('.oc-win-points .oc-note'),null);
  assert.equal(Boolean(d.querySelector('.oc-win-points .oc-error')),!mask);
  if(!mask)continue;
  const selected=ingresses.filter((p,i)=>mask&(1<<i));
  btn().click();await tick();await verify(selected);
  get('ocWinSend').click();await tick();
  assert(get('ocWindowsTransfer'));assert.equal(links,mask);
  assert.deepEqual(windowsSetup.points,selected.map(p=>p.id));
  assert.equal(windowsSetup.mode,'auto');
  await receive(files,windowsSetup);await verify(selected);
 }
 assert.equal(imports,15);
 w.tolfClientPlatform='windows';
 w.dispatchEvent(new w.Event('vpntransportchange'));
 assert.equal(get('ocWinSend').textContent,'Create installation link');
 w.isCiscoClientConfirmed=()=>true;
 w.currentPlatform='ios';w.dispatchEvent(new w.Event('vpnplatformchange'));
 assert.deepEqual([...get('ocDeviceSelect').options].map(o=>o.value),['','tablet']);
 assert.equal(w.ocAccess.selected(),null);
 w.currentPlatform='android';w.dispatchEvent(new w.Event('vpnplatformchange'));
 assert(!get('ocDeviceSelect'));assert(d.querySelector('#anyConnectAccess input[type=text]'));
 w.currentPlatform='windows';w.dispatchEvent(new w.Event('vpnplatformchange'));
 assert.deepEqual([...get('ocDeviceSelect').options].map(o=>o.value),['',id]);
}
console.log('PASS',quick?'quick':'manual',imports,'imports');
}finally{w.close()}
}
(async()=>{await test(true);await test(false)})().catch(e=>{console.error(e);process.exitCode=1});
