const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:375,height:720},acceptDownloads:true});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><body><div id="anyConnectAccess"></div></body></html>'}));
  for(const state of ['revoked','revoking','unknown','reconciled']){
   await page.goto('https://vpn.test/?ocDevice=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee');
   await page.addStyleTag({path:'css/operation-progress.css'});
   await page.evaluate(state=>{
    const id='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
    const device={id,username:'tolf-oc-'+id.replaceAll('-',''),state:'active',platform:'windows',label:'Office PC',mode:'auto'};
    const ingresses=[{id:'moscow',host:'oc.tolf.is:4443'}];
    window.currentPlatform='windows';window.tolfClientPlatform='ios';
    window.isCiscoClientConfirmed=()=>true;
    window.tolfAccountState={authenticated:true,userId:'test'};
    window.confirm=()=>true;window.requests=0;
    window.apiRequest=async path=>{
     if(path.endsWith('/capabilities'))return {issuance:true,guestSetup:true,ingresses};
     if(path.endsWith('/devices'))return {devices:[{...device,state:requests&&state==='reconciled'?'revoked':'active'}]};
     if(path.includes('/policy?'))return {mode:'auto',applied:true};
     if(path.endsWith('/windows-setup-link')){
      await new Promise(resolve=>window.release=resolve);
      return {deviceId:id,setupUrl:'https://vpn.test/example',expiresAt:new Date(Date.now()+86400000).toISOString()};
     }
     if(path.endsWith('/import')){
      await new Promise(resolve=>window.release=resolve);
      return {deviceId:id,username:device.username,password:'test',certificateUrl:'https://api.tolf.is/oc/access/import/'+'z'.repeat(43)+'.p12',connections:ingresses};
     }
     if(path.endsWith('/revoke')){
      window.requests++;
      await new Promise(resolve=>window.release=resolve);
      if(state==='unknown'||state==='reconciled')throw Error('Request timed out');
      return {device:{...device,state}};
     }
     throw Error(path);
    };
   },state);
   for(const name of ['operation-progress','openconnect-windows-setup','anyconnect-access'])await page.addScriptTag({path:'js/'+name+'.js'});
   const panel=page.locator('#tolfOperation');
   if(state==='revoked'){
    for(const [lang,create,waiting,title,share] of [
     ['ru','Создать ссылку для установки','Создание ссылки…','Ссылка для установки','Поделиться ссылкой'],
     ['lv','Izveidot instalēšanas saiti','Veidojam saiti…','Instalēšanas saite','Kopīgot saiti'],
     ['en','Create installation link','Creating link…','Installation link','Share link']
    ]){
     await page.evaluate(lang=>{
      document.documentElement.lang=lang;
      window.shared=null;
      Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.shared=data.url}});
      window.dispatchEvent(new Event('vpntransportchange'));
     },lang);
     await page.waitForSelector('#ocWinSend');
     assert.equal(await page.textContent('#ocWinSend'),create);
     await page.click('#ocWinSend');await panel.waitFor();
     assert.equal(await page.textContent('#tolfOperationTitle'),waiting);
     assert(await panel.locator('.tolf-wait-ring').isVisible());
     await page.evaluate(()=>window.release());
     await panel.waitFor({state:'detached'});
     assert.equal(await page.textContent('#ocWindowsTransfer h4'),title+' — «Office PC»');
     assert.equal(await page.evaluate(()=>window.shared),null);
     await page.locator('#ocWindowsTransfer').getByRole('button',{name:share,exact:true}).click();
     assert.equal(await page.evaluate(()=>window.shared),'https://vpn.test/example');
    }
    await page.click('#ocWinDownload');await panel.waitFor();
    assert.match(await panel.innerText(),/Preparing setup file/);
    const file=page.waitForEvent('download');
    await page.evaluate(()=>window.release());
    assert.equal((await file).suggestedFilename(),'TOLF VPN Setup.cmd');
    await panel.waitFor({state:'detached'});
   }
   await page.evaluate(()=>{window.before=document.querySelector('#ocDeviceSelect');window.attempt=document.querySelector('.oc-device-row button.danger');});
   await page.click('.oc-device-row button.danger');
   await panel.waitFor();assert.match(await panel.innerText(),/Revoking access/);
   await page.keyboard.press('Escape');
   assert(await panel.evaluate(n=>n.matches(':modal')&&n.getBoundingClientRect().width<=375));
   await page.evaluate(()=>{window.attempt.click();window.updateAnyConnectSessionStatus();});
   assert(await page.evaluate(()=>window.requests===1&&window.before===document.querySelector('#ocDeviceSelect')));
   await page.evaluate(()=>window.release());
   await panel.waitFor({state:'detached'});
   assert.match(await page.innerText('#ocRevokeResult'),state==='unknown'?/not confirmed/:state==='revoking'?/Revocation accepted/:/Office PC.*Access revoked/);
   assert.equal(await page.locator('#ocDeviceSelect').count(),['revoked','reconciled'].includes(state)?0:1);
   console.log(engine.name(),state,'PASS');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(err=>{console.error(err);process.exitCode=1});
