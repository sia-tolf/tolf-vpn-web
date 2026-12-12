const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
async function run(engine){
 const browser=await engine.launch();
 try{
  for(const [lang,text] of [['ru','Загружаем'],['lv','Ielādējam'],['en','Loading']]){
   const page=await browser.newPage();
   page.setDefaultTimeout(7500);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   let releaseAccount,releaseTrial;
   const account=new Promise(r=>releaseAccount=r),trial=new Promise(r=>releaseTrial=r);
   await page.route('**/*',async route=>{
    const url=new URL(route.request().url()),path=url.pathname;
    if(url.hostname==='api.tolf.is'){
     const json=data=>route.fulfill({json:data,headers:{'Access-Control-Allow-Origin':'https://vpn.test','Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':'content-type'}});
     if(route.request().method()==='OPTIONS')return json({});
     if(path==='/account/trial-package'){await trial;return json({});}
     if(path==='/billing/live/capabilities')return json({enabled:true,mode:'live',pricingVersion:'volume-parabola-20261025-v1'});
     if(path==='/billing/live/methods')return json({methods:['cardPayments'],banks:{},billingCountries:['LV']});
     if(path==='/billing/live/account'){await account;return lang==='en'?route.abort():json({balanceBytes:200e9,orders:[]});}
     return json({});
    }
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<html lang="'+lang+'"><script defer src="/js/operation-progress.js"></script><script defer src="/js/measurement-link.js"></script><a data-billing-link href="billing/">Billing</a></html>'});
    if(path==='/billing/'){
     await new Promise(r=>setTimeout(r,1400));
     return route.fulfill({path:'billing/index.html'});
    }
    if(path==='/js/visits.js')return route.fulfill({contentType:'application/javascript',body:''});
    if(/\.(css|js)$/.test(path)&&fs.existsSync(path.slice(1)))return route.fulfill({path:path.slice(1)});
    return route.abort();
   });
   await page.goto('https://vpn.test/');
   await page.evaluate(()=>{
    // Record the outgoing page before Playwright waits for navigation to commit.
    setTimeout(()=>{
     const panel=document.querySelector('#tolfOperation[open]');
     sessionStorage.setItem('outgoingTimer',panel?.querySelector('span')?.textContent||'');
    },600);
    document.querySelector('a').click();
   });
   await page.waitForURL('**/billing/?lang='+lang);
   assert.equal(await page.evaluate(()=>sessionStorage.getItem('outgoingTimer')),'00:00');
   await page.waitForSelector('#tolfOperation[open]');
   assert((await page.textContent('#tolfOperationTitle')).startsWith(text));
   assert.notEqual(await page.textContent('#tolfOperation span'),'00:00');
   releaseTrial();
   await page.waitForFunction(()=>document.querySelector('#tolfOperation span')?.textContent>='00:02');
   releaseAccount();
   await page.waitForSelector('#tolfOperation',{state:'detached'});
   await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   await page.waitForTimeout(300);
   assert.equal(await page.locator('#tolfOperation').count(),0);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),lang,'PASS');
   await page.close();
  }
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(err=>{console.error(err);process.exitCode=1});
