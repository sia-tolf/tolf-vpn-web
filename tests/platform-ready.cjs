const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>console.error(e.message));
  let release,releaseAccount;
  const slow=new Promise(r=>release=r),account=new Promise(r=>releaseAccount=r);
  const calls=[];
  await page.route('**/*',async route=>{
   const request=route.request(),url=new URL(request.url()),path=url.pathname;
   if(url.hostname==='api.tolf.is'){
    const json=data=>route.fulfill({json:data,headers:{'Access-Control-Allow-Origin':'https://vpn.test','Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':request.headers()['access-control-request-headers']||'content-type'}});
    if(request.method()==='OPTIONS')return json({});
    calls.push(path);
    if(path==='/me'){await account;return json({authenticated:true,userId:'test',vpn:{configured:true,username:'test'}});}
    if(path.endsWith('/capabilities'))await slow;
    if(path==='/windows/capabilities')return json({version:'1.0',servers:['riga','moscow','spb','us'],certificatePackages:true,multipleEntryPoints:true,routingModes:{riga:['sr','ru','yt'],moscow:['','sr','ru','lv','yt'],spb:['auto','lv','yt'],us:['auto','ru','lv','yt']}});
    if(path==='/windows/devices')return json({devices:[{id:'sample',name:'Office',state:'active',server:'riga',authentication:'certificate',points:{riga:'sr',moscow:'',spb:'auto',us:'auto'}}]});
    if(path==='/windows/devices/sample/profile')return json({profileUrl:'https://api.tolf.is/windows/p/test'});
    if(path==='/windows/p/test/download')return route.fulfill({body:'sample-package',contentType:'application/octet-stream',headers:{'Content-Disposition':'attachment; filename="Office.ppkg"','Access-Control-Allow-Origin':'https://vpn.test'}});
    if(path.endsWith('/devices'))return json({devices:[]});
    return json({});
   }
   if(path==='/')return route.fulfill({path:'my-vpn/index.html'});
   if(url.hostname==='vpn.test'&&/\.(css|js)$/.test(path)&&fs.existsSync(path.slice(1)))return route.fulfill({path:path.slice(1)});
   return route.abort();
  });
  await page.goto('https://vpn.test/',{waitUntil:'domcontentloaded'});
  async function select(name){
   const b=page.locator('#platform'+name);
   await b.click();
   assert.equal(await b.getAttribute('aria-pressed'),'true');
  }
  for(const name of ['Android','Ios','Windows'])await select(name);
  await page.click('#quickSetupLink');
  await page.click('#manualSetupLink');
  assert.equal(await page.isVisible('#setupWait'),false);
  releaseAccount();
  await page.waitForFunction(()=>window.tolfAccountState?.authenticated);
  await page.evaluate(()=>document.getElementById('vpnTransportIkev2').click());
  await page.waitForSelector('#setupWait');
  await page.waitForFunction(()=>document.querySelector('#setupWait time').textContent!=='00:00');
  assert.ok(calls.includes('/windows/capabilities'));
  await page.click('#windowsAddButton');
  await select('Android');
  await page.waitForSelector('#setupWait',{state:'hidden'});
  release();
  await page.waitForFunction(()=>window.tolfWindowsPoints===true);
  assert.equal(await page.getAttribute('#platformAndroid','aria-pressed'),'true');
  await select('Windows');
  await page.waitForSelector('#windowsAddButton');
  assert.equal(await page.isVisible('#windowsCreateForm'),false);
  await page.click('#windowsAddButton');
  await page.waitForSelector('#windowsCreateForm');
  await page.waitForSelector('#setupWait',{state:'hidden'});
  const row=page.locator('#windowsPoints .windows-point-row').nth(1);
  const button=row.locator('.vpn-dropdown-button');
  const menu=row.locator('.vpn-dropdown-menu');
  for(const width of [1100,375]){
   await page.setViewportSize({width,height:900});
   await button.click();
   await menu.waitFor();
   const b=await button.boundingBox(),m=await menu.boundingBox(),l=await row.locator('label').boundingBox();
   console.log(engine.name(),width,b,m,l);
   assert.ok(Math.abs(m.width-b.width)<2 && m.width>235);
   assert.ok(width>600 ? b.x>=l.x+l.width-1 : b.y>=l.y+l.height-1);
   assert.doesNotMatch(await menu.innerText(),/local id|empty field|пустое поле|(?:sr|ru|lv|yt) —/i);
   assert.ok(await menu.locator('[role=option]').evaluateAll(opts=>opts.every(o=>o.scrollWidth<=o.clientWidth+1)));
   await menu.locator('[data-value=lv]').click();
   assert.equal(await row.locator('select').inputValue(),'lv');
   await row.locator('input').click();
   assert.equal(await button.isVisible(),false);
   await row.locator('input').click();
   assert.equal(await row.locator('select').inputValue(),'lv');
  }
  await page.click('#windowsCancelButton');
  const card=page.locator('#windowsDeviceList details');
  const save=card.locator('.windows-device-open');
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'userAgent',{configurable:true,value:'Windows NT 10.0'});
   navigator.canShare=()=>true;
   navigator.share=async data=>{window.sent=data;};
  });
  await card.locator('summary').click();
  await card.locator(".windows-route-summary").waitFor({state:"visible"});
  assert.equal(await page.locator('#windowsBackButton,.windows-device-username').count(),0);
  for(const width of [1100,375]){
   await page.setViewportSize({width,height:900});
   const start=await page.locator('#windowsStartActions').boundingBox();
   const add=await page.locator('#windowsAddButton').boundingBox();
   assert.ok(Math.abs(start.width-add.width)<1);
   await page.waitForFunction(()=>document.querySelector('.windows-route-summary td')?.getBoundingClientRect().width>0);
   const layout=await card.locator('.windows-route-summary').evaluate(el=>({
    left:[...el.querySelectorAll('thead th:last-child,tbody td')].map(x=>x.getBoundingClientRect().left),
    bold:[...el.querySelectorAll('tbody th')].every(x=>Number(getComputedStyle(x).fontWeight)>=600),
    fits:el.scrollWidth<=el.clientWidth+1
   }));
   assert.ok(layout.fits&&layout.bold&&layout.left.length===5&&new Set(layout.left).size===1,JSON.stringify(layout));
  }
  assert.equal(await card.locator('input,.windows-link-row,.windows-link-create').count(),0);
  assert.equal(await save.count(),1);
  assert.match(await save.innerText(),/PPKG/);
  const downloaded=page.waitForEvent('download');
  await save.click();
  assert.equal((await downloaded).suggestedFilename(),'TOLF-Windows-sample.ppkg');
  await page.waitForFunction(()=>!vpnBusy);
  assert.equal(await page.evaluate(()=>!!window.sent),false);
  await card.locator('summary').click();
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'userAgent',{configurable:true,value:'Macintosh'});
   Object.defineProperty(navigator,'platform',{configurable:true,value:'MacIntel'});
   Object.defineProperty(navigator,'maxTouchPoints',{configurable:true,value:5});
   windowsProfileLinks.clear();
  });
  await card.locator('summary').click();
  await card.locator('.windows-device-open:enabled').waitFor();
  await save.click();
  await page.waitForFunction(()=>!!window.sent);
  assert.deepEqual(await page.evaluate(async()=>[sent.files.length,sent.files[0].name,await sent.files[0].text(),!!sent.url]),[1,'TOLF-Windows-sample.ppkg','sample-package',false]);
  await card.locator('summary').click();
  await page.evaluate(()=>{navigator.canShare=()=>false;windowsPackageFiles.clear();});
  await card.locator('summary').click();
  await card.locator('.windows-device-open:enabled').waitFor();
  const fallback=page.waitForEvent('download');
  await save.click();
  assert.equal((await fallback).suggestedFilename(),'TOLF-Windows-sample.ppkg');
  for(const name of ['Windows','Ios','Android']){
   await select(name);
   // Manual setup uses the Cisco card on both mobile platforms.
   const mobile=name==='Ios'||name==='Android';
   const control=mobile?'[data-ios-client-select=cisco]':'#vpnProtocolDropdown';
   if(mobile)await page.click(control);
   else await page.evaluate(()=>document.getElementById('vpnTransportAnyConnect').click());
   await page.waitForFunction(()=>document.documentElement.dataset.vpnTransport==='anyconnect');
   assert.equal(await page.isVisible('#vpnOverviewTitle'),false);
   assert.equal(await page.isVisible('#usernameRow'),false);
   await page.waitForSelector(control);
   assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('serverRow')).display!=='none'),name==='Android');
   if(name!=='Android')assert.equal(await page.isVisible('#legacyVpnPanel .vpn-overview'),false);
  }
  await page.evaluate(()=>document.getElementById('vpnTransportIkev2').click());
  assert.notEqual(await page.evaluate(()=>getComputedStyle(document.querySelector('#vpnOverviewTitle').parentElement).display),'none');
  console.log('PASS',engine.name(),'AnyConnect summary and switch back to IKEv2');
  console.log('PASS',engine.name(),'Windows download, iPad file share and unsupported file fallback');
  console.log('PASS',engine.name(),'slow account and capabilities, timer, late response');
 }finally{await browser.close();}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine);})().catch(e=>{console.error(e);process.exit(1);});
