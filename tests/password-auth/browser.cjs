const {chromium} = require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
(async()=>{
 const server=http.createServer((req,res)=>{
  const name=path.join(root,new URL(req.url,'http://local').pathname);
  const file=name.endsWith('/')?name+'index.html':name;
  if(!file.startsWith(root)||!fs.existsSync(file)){res.statusCode=404;return res.end();}
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try {
  for(const lang of ['ru','en','lv']) {
   const page=await browser.newPage({viewport:{width:390,height:844}});
   await page.addInitScript(()=>{window.copies=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copies.push(text)}});});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   let session=false;const sent=[];
   await page.route('https://api.tolf.is/**',async route=>{
    const url=new URL(route.request().url());const data=route.request().postDataJSON();
    const headers={'Access-Control-Allow-Origin':base,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET,POST'};
    if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
    let status=200,body={};
    if(url.pathname==='/password/capabilities')body={version:1};
    else if(url.pathname==='/me'){status=session?200:401;body={authenticated:session};}
    else if(url.pathname==='/password/register'||url.pathname==='/password/recover'){
     sent.push({path:url.pathname,data});session=true;body={username:data.username,recoveryCode:'TOLF-TEST-CODE-2345-6789-ABCD-EFGH'};
    }else if(url.pathname==='/password/login'){sent.push({path:url.pathname,data});body={};}
    else {status=404;}
    await route.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(body)});
   });
   // Homepage entry asks for one intent before displaying any form.
   await page.goto(base+'/auth/?mode=choose&next=home&from=project&method=password&lang='+lang);
   const choice=page.locator('#accountChoice');
   const signIn=choice.locator('[data-account-mode="signin"]');
   const register=choice.locator('[data-account-mode="signup"]');
   await choice.waitFor({state:'visible'});
   assert.equal(await choice.locator('button:visible').count(),2);
   assert.equal(await choice.locator('[aria-pressed=true]').count(),0);
   assert.equal(await page.locator('.panel:visible, .auth-card input:visible').count(),0);
   await signIn.click();
   await page.locator('#passwordLoginForm').waitFor({state:'visible'});
   assert.equal(await page.locator('#signInPanel [data-method-selector] > :visible').count(),3);
   assert.equal(await signIn.getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('#goSignupButton').isVisible(),false);
   await register.click();
   assert.equal(await page.locator('#passwordSignupForm').isVisible(),true);
   assert.equal(await page.locator('#acceptAgreement').isVisible(),true);
   assert.equal(await page.locator('#signInPanel, #signupBackButton, #existingTelegramLogin').filter({visible:true}).count(),0);
   assert.equal(await register.getAttribute('aria-pressed'),'true');
   assert.equal(new URL(page.url()).searchParams.get('mode'),'signup');
   await signIn.click();
   await page.locator('#goRecoverButton').click();
   assert.equal(await choice.isVisible(),false);
   await page.locator('#recoverBackButton').click();
   assert.equal(await signIn.getAttribute('aria-pressed'),'true');
   assert.equal(sent.length,0);
   // Follow the public VPN header through the same chooser, keeping its return destination.
   await page.goto(base+'/?lang='+lang);
   const overview=page.locator('.benefits');
   const benefits=await overview.innerText();
   assert.equal(await overview.locator('a:visible').count(),3);
   assert.equal(await page.locator('#member-billing-link').isVisible(),false);
   const entry=new URL(await page.locator('[data-route=account-signin]').getAttribute('href'));
   assert.equal(entry.pathname,'/auth/');
   for(const [key,value] of Object.entries({mode:'choose',next:'welcome',from:'vpn',lang}))
    assert.equal(entry.searchParams.get(key),value);
   await page.goto(base+entry.pathname+entry.search);
   await choice.waitFor({state:'visible'});
   assert.equal(await choice.locator('button:visible').count(),2);
   assert.equal(await page.locator('.panel:visible, .auth-card input:visible').count(),0);
   await signIn.click();
   await page.locator('#passwordLoginForm').waitFor({state:'visible'});
   assert.equal(await page.locator('#goSignupButton').isVisible(),false);
   assert.equal(new URL(await page.locator('#telegramLogin').getAttribute('href'),base).searchParams.get('next'),'welcome');
   await register.click();
   assert.equal(await page.locator('#passwordSignupForm').isVisible(),true);
   assert.equal(await page.locator('#signInPanel').isVisible(),false);
   assert.equal(await page.locator('#backHome').getAttribute('href'),'https://vpn.tolf.is/?lang='+lang);
   session=true;
   await page.goto(base+'/?lang='+lang);
   await page.locator('[data-account-entry].is-signed-in').waitFor();
   assert.equal(await page.locator('#page-title').innerText(),{ru:'Мой VPN',en:'My VPN',lv:'Mans VPN'}[lang]);
   assert.equal(await overview.innerText(),benefits);
   assert.equal(await overview.locator('a:visible').count(),3);
   assert.equal(await page.locator('[data-prices]:visible').count(),1);
   assert.equal(await page.locator('#member-billing-link').isVisible(),true);
   assert.equal(await page.locator('[data-path]:visible').count(),2);
   session=false;
   await page.goto(base+'/auth/?mode=signup&lang='+lang+'&next=quick');
   for(const target of ['en','lv','ru',lang]) {
    await page.locator('#lang'+target[0].toUpperCase()+target.slice(1)).click();
    assert.equal(await page.locator('html').getAttribute('lang'),target);
    assert.equal(await page.locator('#backHome').getAttribute('href'),'https://tolf.is/?lang='+target);
   }
   assert.equal(await page.locator('.auth-mark,.back-home').count(),0);
   assert.equal(await page.locator('#backHome .brand-emblem').count(),1);
   await page.locator('#signupPanel [data-auth-method="password"]').click();
   const name=page.locator('#signupUsername'), password=page.locator('#signupPassword');
   for(const [field,good,bad] of [
    [name,['Ab12','1234','A'.repeat(16)],['abc','user.name','a-bc','a_12','Логин','a'.repeat(17)]],
    [password,['A1bc5678','aB9d'.repeat(4)],['Abc1234','Abc12345!','A1bc'.repeat(5)]]
   ]) {
    for(const value of [...good,...bad]){
     const valid=await field.evaluate((input,value)=>{
      input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));return input.checkValidity();
     },value);
     assert.equal(valid,good.includes(value));
    }
   }
   await name.fill('Ab12');
   await password.fill('AbCd5678');
   const eye=page.locator('[data-toggle-password="signupPassword"]');
   assert.equal(await eye.innerText(),'');
   assert.equal(await eye.locator('svg').isVisible(),true);
   for(const expected of ['text','password']){
    await eye.click();
    assert.equal(await password.getAttribute('type'),expected);
    assert.equal(await password.inputValue(),'AbCd5678');
    assert.equal(await eye.getAttribute('aria-pressed'),String(expected==='text'));
   }
   await page.locator('[data-generate-password="signupPassword"]').click();
   const generated=await page.locator('#signupPassword').inputValue();assert.match(generated,/^[A-Za-z0-9]{16}$/);
   await page.locator('#signupPassword').fill('MyEditedPw1234');
   assert.equal(await page.locator('#signupPassword').getAttribute('autocomplete'),'new-password');
   await page.locator("#passwordSignupForm button[type=submit]").click();assert.equal(sent.length,0);
   await page.locator("#acceptAgreement").check();
   await page.locator('#passwordSignupForm button[type=submit]').click();
   await page.locator('#newRecoveryCode').waitFor({state:'visible'});
   assert.equal(sent[0].data.agreementVersion,"2026-12-13");assert.equal(sent[0].data.agreementLanguage,lang);
   assert.equal(sent[0].data.username,'ab12');assert.equal(sent[0].data.password,'MyEditedPw1234');
   assert.equal(await page.locator('#continueButton').isDisabled(),true);
   assert.equal(await page.locator('#signupPassword').inputValue(),'');
   const storage=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
   assert(!storage.includes('MyEdited')&&!storage.includes('TEST-CODE'));
   const downloadPromise=page.waitForEvent('download');await page.locator('#downloadCredentialsButton').click();
   const download=await downloadPromise;const file=await download.path();
   const content=fs.readFileSync(file,'utf8');assert(content.includes('ab12'));assert(content.includes('MyEditedPw1234'));assert(content.includes('TOLF-TEST'));
   assert.equal(await page.locator('#copyCredentialsButton,#copyRecoveryButton').count(),0);
   assert.equal(await page.locator('#recoveryCodePanel button').count(),2);
   assert(content.includes('https://vpn.tolf.is/auth/'));
   assert.equal(download.suggestedFilename(),'ab12_TOLF_credentials.txt');
   await page.locator('#credentialsSaved').check();assert.equal(await page.locator('#continueButton').isEnabled(),true);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);assert(!overflow);
   assert.deepEqual(errors,[]);
   if(lang==='ru')await page.screenshot({path:'/tmp/tolf-password-recovery.png',fullPage:true});
   // Reset can be reached even with an existing session.
   await page.goto(base+'/auth/?mode=recover&lang='+lang);
   await page.locator('#recoverPanel [data-auth-method="password"]').click();
   await page.locator('#recoveryCode').fill('TOLF-OLD-CODE');
   await page.locator('#resetUsername').fill('ab12');await page.locator('#resetPassword').fill('New test PW5678');
   await page.locator('#passwordResetForm button[type=submit]').click();
   await page.locator('#newRecoveryCode').waitFor({state:'visible'});
   assert.equal(sent.at(-1).path,'/password/recover');assert.equal(sent.at(-1).data.recoveryCode,'TOLF-OLD-CODE');
   await page.close();
  }
  // Use the canonical origin (served only from this test server) so the real
  // first-visit notice is present when the visitor reaches the password field.
  const touch=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const authOrigin='https://vpn.tolf.is';
  const unexpected=[];
  await touch.route('**/*',async r=>{
   const request=r.request(),url=new URL(request.url());
   if(url.origin===authOrigin&&request.method()==='GET'){
    return r.fulfill({response:await touch.request.get(base+url.pathname+url.search)});
   }
   if(url.origin!=='https://api.tolf.is')return r.abort();
   const headers={'Access-Control-Allow-Origin':authOrigin,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET,POST'};
   if(request.method()==='OPTIONS')return r.fulfill({status:204,headers});
   if(request.method()!=='GET'&&url.pathname!=='/analytics/view')unexpected.push(url.pathname);
   return r.fulfill({status:url.pathname==='/me'?401:200,headers,json:url.pathname==='/password/capabilities'?{version:1}:{}});
  });
  await touch.goto(authOrigin+'/auth/?mode=choose&method=password&next=home&from=project&lang=ru');
  await touch.tap('[data-account-mode=signup]');
  const notice=touch.locator('.tolf-visits-panel');
  await notice.waitFor({state:'visible'});
  for(const [id,next] of [['signupPassword','[data-account-mode=signin]'],['loginPassword','#goRecoverButton'],['resetPassword',null]]){
   const input=touch.locator('#'+id),eye=touch.locator('[data-toggle-password='+id+']');
   await input.fill('TestInput42');
   for(const action of ['typed','generated']){
    if(action==='generated'){
     if(id==='loginPassword')continue;
     await touch.tap('[data-generate-password='+id+']');
    }
    const original=await input.inputValue();
    assert(original.length>=8);
    await input.evaluate(e=>e.scrollIntoView({block:'center'}));
    const a=await input.boundingBox(),b=await eye.boundingBox();
    assert(a.x+a.width<=b.x+0.5&&b.width>=44&&b.height>=44);
    const x=b.x+b.width/2,y=b.y+b.height/2;
    assert.equal(await touch.evaluate(([x,y])=>document.elementFromPoint(x,y)?.dataset.togglePassword,[x,y]),id);
    for(const mode of ['text','password']){
     await touch.touchscreen.tap(x,y);
     await touch.locator('#'+id+'[type='+mode+']').waitFor();
     assert.equal(await eye.getAttribute('aria-pressed'),String(mode==='text'));
     assert.equal(await input.inputValue(),original);
     assert.equal(await input.evaluate(e=>getComputedStyle(e).webkitTextSecurity),mode==='text'?'none':'disc');
    }
   }
   if(next)await touch.tap(next);
  }
  assert.deepEqual(unexpected,[]);
  await touch.close();
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route('https://api.tolf.is/**',r=>r.fulfill({status:404,body:'{}'}));
  await page.goto(base+'/auth/?mode=signup&lang=ru');
  await page.waitForTimeout(100);
  assert.equal(await page.locator('#signupPanel [data-method-selector]').isVisible(),false);
  assert.equal(await page.locator('#signupButton').isVisible(),true);
  await page.screenshot({path:'/tmp/tolf-passkey-signup.png',fullPage:true});
  console.log('PASS: EN/RU/LV registration, generation/edit, recovery, download, no secret storage, mobile layout, backend capability fallback');
 } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
