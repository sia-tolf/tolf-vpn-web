const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 try{
 for(const lang of ['ru','en','lv']){
  const p=await b.newPage({viewport:{width:360,height:800}});
  p.setDefaultTimeout(3000);
  p.on('pageerror',e=>console.error(e.message));
  const device={id:'test',platform:'android',label:'Throne Android',state:'active',username:'test-user'};
  let creates=0,bypass,active=false;
  await p.route('**/*',r=>{
   const q=r.request(),u=new URL(q.url());
   if(u.host==='vpn.tolf.is'){
    const file=path.resolve('.','.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
    return file.startsWith(process.cwd()+'/')&&fs.existsSync(file)?r.fulfill({path:file}):r.abort();
   }
   const headers={'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'};
   if(u.pathname==='/me')return r.fulfill({headers,json:{authenticated:true,userId:'test-only-account',allowedServers:['riga','moscow','us','spb'],vpn:{configured:true,username:'test-vpn',server:'riga'}}});
   if(u.pathname==='/throne/subscriptions')return r.fulfill({headers,json:{subscriptions:active?{test:bypass}:{}}});
   if(!u.pathname.startsWith('/oc/access/'))return r.fulfill({headers,json:{}});
   if(u.pathname.endsWith('/throne-subscription')){
    bypass=q.postDataJSON().bypass;
    active=q.postDataJSON().action!=='revoke';
    return r.fulfill({headers,json:{token:'B'.repeat(43),active}});
   }
   if(q.method()==='POST')creates++;
   return r.fulfill({headers,json:{device,devices:creates?[device]:[]}});
  });
  await p.goto('https://vpn.tolf.is/?lang='+lang);
  await p.waitForFunction(()=>window.tolfAccountState?.authenticated);
  await p.click('#platformAndroid');await p.click('#manualSetupLink');
  await p.locator('#androidManualClients button').filter({hasText:'Throne'}).click();
  await p.waitForURL('https://vpn.tolf.is/throne/?lang='+lang);
  assert.equal(await p.textContent('[data-copy="installed"]'),{ru:'Throne установлен',en:'Throne is installed',lv:'Throne ir instalēts'}[lang]);
  assert(!await p.locator('body').innerText().then(x=>x.includes('undefined')));
  const locked=async expected=>{
   for(const id of ['another','bypass','launch','save','revoke'])assert.equal(await p.isDisabled('#'+id),expected);
  };
  assert.equal(await p.locator('select').count(),0);
  assert(await p.isHidden('#another'));
  assert(!await p.isChecked('#installed'));await locked(true);
  await p.click('[data-copy="installed"]');await locked(false);
  for(const direct of [false,true]){
   await p.setChecked('#bypass',direct);
   await p.evaluate(()=>document.querySelector('#openAgain').onclick=e=>{e.preventDefault();window.throneLink=e.currentTarget.href;});
   await p.click('#launch');await p.waitForSelector('#openAgain:visible');
   assert(await p.isVisible('#another'));
   assert.equal(bypass,direct);
   const link=new URL(await p.evaluate(()=>window.throneLink));
   assert.equal(link.protocol,'throne:');assert.equal(link.hostname,'addsub');
   assert.equal(Buffer.from(link.pathname.slice(1),'base64').toString(),'https://api.tolf.is/throne-profile/'+'B'.repeat(43)+'/TOLF.txt?lang='+lang+'#TOLF');
   await p.uncheck('#installed');await locked(true);
   assert.equal(await p.getAttribute('#openAgain','href'),null);
   await p.check('#installed');await locked(false);
  }
  await p.reload();await p.waitForSelector('#subscription:visible');
  await locked(true);await p.check('#installed');await locked(false);
  assert(await p.isChecked('#bypass'));
  await p.uncheck('#bypass');await p.click('#save');await p.waitForSelector('#save',{state:'hidden'});
  assert.equal(bypass,false);
  p.once('dialog',d=>d.dismiss());await p.click('#revoke');assert(active);
  p.once('dialog',d=>d.accept());await p.click('#revoke');await p.waitForSelector('#subscription',{state:'hidden'});
  assert.equal(active,false);assert.equal(creates,1);console.log(lang,'OK');await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
