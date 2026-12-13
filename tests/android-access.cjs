const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 try {
  for(const client of ['throne','sing-box']){
   const p=await browser.newPage({viewport:{width:320,height:780}});
   p.setDefaultTimeout(5000);
   const label=client==='throne'?'Throne Android':'sing-box Android';
   const old={id:'old',label,username:'test-first',state:'active',platform:'android'};
   const devices=[old,{...old,id:'expired',expires_at:'2020-01-01T00:00:00Z'},{...old,id:'other',label:'Other'},{...old,id:'revoked',state:'revoked'}];
   const used=[];
   const headers={'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'};
   await p.route('**/*',r=>{
    const url=new URL(r.request().url()), route=url.pathname;
    if(url.hostname==='vpn.tolf.is'){
     const file=path.resolve('.','.'+route);
     return file.startsWith(process.cwd()+'/')?r.fulfill({path:file}):r.abort();
    }
    const reply=json=>r.fulfill({headers,json});
    if(route==='/'+client+'/subscriptions')return reply({subscriptions:{old:true}});
    if(route==='/oc/access/devices'){
     if(r.request().method()==='GET')return reply({devices});
     const device={...old,id:'new',username:'test-second'};
     devices.push(device);
     return reply({device});
    }
    if(route.endsWith('-subscription')){
     used.push(route.split('/')[4]);
     return reply({active:true,token:'B'.repeat(43)});
    }
    return r.abort();
   });
   await p.addInitScript(()=>document.addEventListener('click',e=>{if(e.target.id==='openAgain')e.preventDefault()},true));
   const open=async()=>{
    await p.goto('https://vpn.tolf.is/'+client+'/index.html?lang=ru');
    await p.check('#installed');
    await p.waitForSelector('#another:enabled');
   };
   const install=async id=>{
    await p.click('#'+id);
    await p.waitForSelector('#openAgain:visible');
   };
   await open();
   assert(await p.isHidden('#previous'));
   assert(await p.isChecked('#bypass'));
   await install('launch');
   await install('another');
   assert.equal(devices.length,5);
   await open();
   assert.match(await p.textContent('#current'),/second/);
   await p.click('summary');
   assert.equal(await p.locator('#choices button').count(),1);
   await p.click('#choices button');
   await open();
   assert.match(await p.textContent('#current'),/first/);
   await install('launch');
   assert.deepEqual(used,['old','new','old']);
   assert.equal(devices.length,5);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   console.log(client,'OK');
   await p.close();
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
