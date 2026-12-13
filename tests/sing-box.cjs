// Use a temporary test directory with a dummy demo.p12 (CN test-user, password demo).
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const dir=process.argv[2];
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 try{
 for(const lang of ['ru','en','lv']){
  const p=await b.newPage({viewport:{width:360,height:800}});
  p.setDefaultTimeout(3000);
  p.on('pageerror',e=>console.error(e.message));
  const device={id:'test',platform:'android',label:'sing-box Android',state:'active',username:'test-user'};
  const certificateUrl='https://api.tolf.is/oc/access/import/'+'A'.repeat(43)+'.p12';
  const connections=['moscow','riga','spb','us'].map((id,i)=>({id,host:['oc.tolf.is:4443','oc-riga.tolf.is:443','oc-spb.tolf.is:4443','oc-us.tolf.is:4443'][i]}));
  let creates=0,bypass,active=false;
  await p.route('**/*',r=>{
   const q=r.request(),u=new URL(q.url());
   if(u.host==='vpn.tolf.is'){
    const file=path.resolve('.','.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
    return file.startsWith(process.cwd()+'/')&&fs.existsSync(file)?r.fulfill({path:file}):r.abort();
   }
   const headers={'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'};
   if(u.pathname==='/me')return r.fulfill({headers,json:{authenticated:true,userId:'test-only-account',allowedServers:['riga','moscow','us','spb'],vpn:{configured:true,username:'test-vpn',server:'riga'}}});
   if(u.pathname==='/sing-box/subscriptions')return r.fulfill({headers,json:{subscriptions:active?{test:bypass}:{}}});
   if(!u.pathname.startsWith('/oc/access/'))return r.fulfill({headers,json:{}});
   if(q.url()===certificateUrl)return r.fulfill({headers,body:fs.readFileSync(dir+'/demo.p12')});
   if(u.pathname.endsWith('/import'))return r.fulfill({headers,json:{deviceId:device.id,username:device.username,password:'demo',certificateUrl,connections}});
   if(u.pathname.endsWith('/sing-box-subscription')){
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
  await p.locator('#androidManualClients button').filter({hasText:'Sing-box'}).click();
  await p.waitForURL('https://vpn.tolf.is/sing-box/?lang='+lang);
  assert.equal(await p.getAttribute('html','lang'),lang);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.waitForLoadState('networkidle');
  assert.equal(await p.getAttribute('#playStore','href'),'https://play.google.com/store/apps/details?id=io.nekohasekai.sfa');
  assert.equal(await p.getAttribute('#apkFile','href'),'https://github.com/SagerNet/sing-box/releases/download/v1.14.9/SFA-1.14.9-universal.apk');
  assert.deepEqual(await p.locator('[data-copy]').evaluateAll(nodes=>nodes.filter(n=>!n.textContent.trim()).map(n=>n.dataset.copy)),[]);
  for(const width of [320,720]){
   await p.setViewportSize({width,height:800});
   const [play,apk]=await p.locator('.app-links a').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
   assert(play.width===apk.width && play.height===apk.height && play.y===apk.y && apk.right<=width);
  }
  assert.equal(await p.textContent('[data-copy="installed"]'),{ru:'sing-box установлен',en:'sing-box is installed',lv:'sing-box ir instalēts'}[lang]);
  const locked=async expected=>{
   for(const id of ['another','bypass','download','launch','save','revoke'])assert.equal(await p.isDisabled('#'+id),expected);
  };
  assert.equal(await p.locator('select').count(),0);
  assert(await p.isHidden('#another'));
  assert(!await p.isChecked('#installed'));await locked(true);
  await p.click('[data-copy="installed"]');await locked(false);
  for(const direct of [false,true]){
   await p.setChecked('#bypass',direct);
   await p.evaluate(()=>document.querySelector('#openAgain').onclick=e=>{e.preventDefault();window.sfaLink=e.currentTarget.href;});
   await p.click('#launch');await p.waitForSelector('#openAgain:visible');
   assert(await p.isVisible('#another'));
   assert.equal(bypass,direct);
   const link=new URL(await p.evaluate(()=>window.sfaLink));
   assert.equal(link.protocol,'sing-box:');assert.equal(link.hostname,'import-remote-profile');
   assert.equal(link.hash,'#TOLF');
   assert.equal(link.searchParams.get('url'),'https://api.tolf.is/sing-box-profile/'+'B'.repeat(43)+'/TOLF.json');
   await p.uncheck('#installed');await locked(true);
   assert.equal(await p.getAttribute('#openAgain','href'),null);
   await p.check('#installed');await locked(false);
   const wait=p.waitForEvent('download');
   await p.click('#download');
   const download=await wait.catch(async e=>{console.error(await p.textContent('#status'));throw e});
   assert.equal(download.suggestedFilename(),'TOLF-Android.json');
   const data=JSON.parse(fs.readFileSync(await download.path()));
   assert.equal(data.endpoints.length,4);
   assert.equal(data.dns.rules[0].domain_suffix.includes('ru'),direct);
   fs.writeFileSync(dir+'/test.json',JSON.stringify(data),{mode:0o644});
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
