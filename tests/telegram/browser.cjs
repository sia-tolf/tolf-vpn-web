const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
 for(const lang of ['ru','lv','en']){
 const p=await browser.newPage({viewport:{width:375,height:844}});
 p.setDefaultTimeout(2800);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 let linked=false,redemptions=0;
 await p.route('**/*',r=>{
  const q=r.request(),u=new URL(q.url());
  if(u.host==='vpn.tolf.is'){
   const f=path.resolve('.','.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
   return f.startsWith(process.cwd()+'/')&&fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404});
  }
  if(u.host!=='api.tolf.is')return r.abort();
  let json={};const body=q.postDataJSON()||{};
  if(u.pathname==='/me'&&!p.url().includes('/auth/'))json={userId:'mock',number:25,authenticated:true,vpn:{}};
  if(u.pathname==='/telegram/manage'){
   if(body.op==='finish')linked=body.code==='1234567890ABCDEF';
   json={linked,challenge:'X'.repeat(32)};
  }
  if(u.pathname==='/telegram/redeem'){assert.equal(body.grant,'A'.repeat(43));redemptions++;json=redemptions===2?{ok:true}:{recoveryRequired:true,code:'TOLF-ABCD-EFGH-JKLM-NPQR-STUV-WXYZ'};}
  if(u.pathname==='/telegram/recovery')json=body.code==='TOLF-ABCD-EFGH-JKLM-NPQR-STUV-WXYZ'?{ok:true}:{error:'code'};
  if(u.pathname==='/passkeys')json={passkeys:[]};
  return r.fulfill({status:u.pathname==='/me'&&p.url().includes('/auth/')?401:200,json,headers:{'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'}});
 });
 await p.goto('https://vpn.tolf.is/auth/?mode=signin&lang='+lang);
 await p.waitForSelector('#telegramLogin');
 assert((await p.textContent('#telegramLogin')).length>8);
 await p.goto('https://vpn.tolf.is/account/?lang='+lang);
 assert(!await p.isVisible('#tgGuide'));
 await p.click('#tgToggle');await p.waitForSelector('#tgOpen');
 assert((await p.getAttribute('#tgOpen','href')).endsWith('pair_'+'X'.repeat(32)));
 await p.fill('#tgCode','1234567890abcdef');await p.click('#tgForm button[type=submit]');await p.waitForSelector('#tgInfo');await p.waitForSelector('#tgGuide');
 await p.goto('https://vpn.tolf.is/telegram/?lang='+lang+'#'+'A'.repeat(43));
 await p.waitForSelector('#gate');assert(!p.url().includes('#'));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.fill('#entry','wrong');await p.click('#submit');await p.waitForSelector('#error:not(:empty)');
 await p.fill('#entry',await p.textContent('#value'));await p.click('#submit');
 await p.waitForSelector('#tgGuide');
 assert.equal(redemptions,1);assert(!p.url().includes('#'));
 assert.equal(await p.locator('#tgCard button:visible').count(),1);
 assert(await p.isVisible('#tgToggle'));
 assert.equal(await p.locator('#tgPass').count(),0);
 assert.equal(await p.locator('#addPasskeyName').count(),1);
 for(const width of [375,980]){
  await p.setViewportSize({width,height:844});
  const [field,add,login]=await p.evaluate(()=>['addPasskeyName','addPasskeyButton','apOpen'].map(id=>{
   const el=document.getElementById(id),s=getComputedStyle(el),r=el.getBoundingClientRect();
   return {width:r.width,height:r.height,top:r.top,style:[s.border,s.borderRadius,s.color,s.backgroundColor]};
  }));
  assert(field.width>0 && Math.abs(field.width-add.width)<1);
  assert.equal(field.top,add.top);
  assert.equal(field.height,add.height);
  assert.deepEqual(field.style,login.style);
  assert.deepEqual(add.style,login.style);
 }
 const hint=await p.textContent('#tgGuide');
 assert(hint.includes('Passkey')&&hint.includes({ru:'логин и пароль',en:'username and password',lv:'lietotājvārdu un paroli'}[lang]));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 for(const first of [false,true]){
  await p.goto('https://vpn.tolf.is/telegram/?next=billing&lang='+lang+'#'+'A'.repeat(43));
  if(first){
   await p.waitForSelector('#gate');
   await p.fill('#entry',await p.textContent('#value'));await p.click('#submit');
  }
  await p.waitForURL('https://vpn.tolf.is/billing/?lang='+lang,{waitUntil:'commit'});
 }
 assert.deepEqual(errors,[]);
 console.log(lang,'OK');await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
