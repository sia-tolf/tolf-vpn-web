const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '../..');
const origin = 'https://vpn.tolf.is';
const read = file => fs.readFileSync(path.join(root,file),'utf8');

// Mirror the two head insertions from the Pages template in this static test server.
const template = read('welcome-auth-preview.html');
assert.match(template, /include_relative auth\/index\.html/);
const head = Object.fromEntries([...template.matchAll(/{% capture (preview_\w+) %}([\s\S]*?){% endcapture %}/g)].map(m=>[m[1],m[2]]));
const html = read('auth/index.html').replace('<head>',head.preview_head).replace('</head>',head.preview_assets);
assert.equal(html.slice(html.indexOf('<body>')), read('auth/index.html').split('</head>')[1].trimStart());

(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try {
  const page=await browser.newPage();
  const errors=[],posts=[];
  let passwordAvailable=true,signedIn=false;
  page.setDefaultTimeout(4500);
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>localStorage.setItem('tolfAnalyticsExcluded','1'));
  await page.route('**/*',async r=>{
   const request=r.request(),url=new URL(request.url());
   const pathname=url.pathname;
   if(url.origin==='https://api.tolf.is'){
    const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true',
     'Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET, POST, OPTIONS'};
    if(request.method()==='OPTIONS')return r.fulfill({status:204,headers});
    if(request.method()==='GET'&&pathname==='/me')return r.fulfill({status:signedIn?200:401,headers,json:{}});
    if(request.method()==='GET'&&pathname==='/password/capabilities')return r.fulfill({headers,json:{version:passwordAvailable?1:0}});
    if(request.method()==='POST'&&pathname==='/password/login'){
     posts.push({pathname,username:request.postDataJSON().username});return r.fulfill({headers,json:{}});
    }
   }
   if(url.origin===origin&&request.method()==='GET'){
    if(pathname==='/welcome-preview/auth/')return r.fulfill({contentType:'text/html',body:html});
    if(['/account/','/quick/','/my-vpn/','/telegram/connect/','/'].includes(pathname))return r.fulfill({contentType:'text/html',body:'<p>Test destination</p>'});
    const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(file.startsWith(root+path.sep)&&fs.existsSync(file))return r.fulfill({path:file});
   }
   errors.push(request.method()+' '+url.origin+pathname);
   return r.abort();
  });
  const group=page.locator('#signInPanel [data-method-selector]');
  const open=async query=>{
   await page.goto(origin+'/welcome-preview/auth/?'+query);
   if(passwordAvailable&&!signedIn)await page.locator('#signInPanel .auth-methods:not(.hidden)').waitFor({state:'attached'});
  };
  for (const [width,height,lang,method] of [[1366,768,'ru','password'],[1280,720,'en','password'],[1024,768,'lv','passkey'],[768,1024,'en','passkey'],[390,844,'ru','password'],[320,700,'lv','password']]){
   await page.setViewportSize({width,height});
   await page.emulateMedia({colorScheme:width===768||width===390?'dark':'light'});
   await open('mode=signin&next=account&lang='+lang+'&method='+method);
   assert.equal(await page.locator('#passwordLoginForm').isVisible(),method==='password');
   assert.equal(await page.locator('#signInButton').isVisible(),method==='passkey');
   assert.equal(await page.locator('#telegramLogin').count(),1);
   assert.equal(await group.locator('a').innerText(),'Telegram');
   assert.equal(await group.locator('[aria-pressed=true]').getAttribute('data-auth-method'),method);
   assert.equal(await page.locator('script[src^="auth.js"]').evaluate(s=>new URL(s.src).pathname),'/auth/auth.js');
   const boxes=await group.locator(':scope > *').evaluateAll(elements=>elements.map(el=>{
    const {y,height}=el.getBoundingClientRect();
    return {y,height,overflow:el.scrollWidth>el.clientWidth+1};
   }));
   assert.equal(boxes.length,3);
   for(const box of boxes){
    assert.equal(box.y,boxes[0].y);assert.equal(box.height,boxes[0].height);
    assert.ok(box.height>=44);assert.equal(box.overflow,false);
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width>=768)assert.equal((await page.locator('.page').boundingBox()).width,600);
   if(width>=1200)assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'Laptop '+width);
   assert.equal(await page.locator('#backHome').evaluate(a=>a.pathname+a.search),'/welcome-preview/?lang='+lang);
   if(process.env.PREVIEW_SCREENSHOTS){
    const folder=path.resolve(process.env.PREVIEW_SCREENSHOTS);fs.mkdirSync(folder,{recursive:true});
    await page.screenshot({path:path.join(folder,'signin-'+width+'.png'),fullPage:true});
   }
  }
  await page.setViewportSize({width:1366,height:768});
  await open('mode=signin&lang=ru&next=account&from=project');
  await page.locator('#langLv').click();
  assert.equal(await group.locator('a').innerText(),'Telegram');
  assert.equal(await group.locator('a').getAttribute('aria-label'),'Pierakstīties ar Telegram');
  assert.equal(await page.locator('#backHome').evaluate(a=>a.pathname+a.search),'/project-preview/?lang=lv');
  await group.locator('a').click();
  await page.waitForURL('**/telegram/connect/**');
  assert.deepEqual(Object.fromEntries(new URL(page.url()).searchParams),{mode:'signin',lang:'lv',next:'account'});

  const existing = page.locator('#existingTelegramLogin');
  const registration = page.locator('#signupPanel [data-method-selector] #telegramSignup');
  const visibleWithoutScrolling = async link=>link.evaluate(el=>{
   const rect=el.getBoundingClientRect(),bar=document.querySelector('.topbar').getBoundingClientRect();
   return rect.top>=bar.bottom-1 && rect.bottom<=innerHeight && rect.width>0 && rect.height>=44 &&
    rect.left>=0 && rect.right<=innerWidth && el.scrollWidth<=el.clientWidth+1;
  });
  // Start at the project sketch, follow the actual VPN card, then try each entry point.
  for (const [width,height,lang,selector,next] of [
   [1366,890,'ru','[data-path=quick]','quick'],
   [1280,720,'en','[data-path=manual]','manual'],
   [1024,768,'lv','[data-action=signup]','account'],
   [390,844,'ru','[data-path=manual]','manual'],
   [320,700,'lv','[data-path=quick]','quick']
  ]) {
   await page.setViewportSize({width,height});
   await page.goto(origin+'/project-preview/?lang='+lang);
   await page.locator('[data-link=vpn].product-action').click();
   await page.waitForURL(u=>u.pathname==='/welcome-preview/');
   assert.equal(await page.locator('[data-method=telegram]').isVisible(),true);
   if(lang==='ru')assert.equal(await page.getByRole('button',{name:'Войти через Telegram'}).count(),1);
   await page.locator(selector).click();
   await page.locator('#passwordSignupForm').waitFor();
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   const url=page.url();
   assert.equal(await page.evaluate(()=>scrollY),0,'Opening registration must keep the top actions in view');
   assert.equal(await page.locator('#signupPanel [data-method-selector] > *').count(),3);
   assert.equal(await registration.innerText(),'Telegram');
   assert.equal(await page.locator('#telegramSignup').count(),1);
   assert.equal(await page.locator('#acceptAgreement').isChecked(),false);
   assert.equal(await visibleWithoutScrolling(existing),true,'Existing Telegram login '+width);
   assert.equal(await visibleWithoutScrolling(registration),true,'Registration Telegram option '+width);
   if(lang==='ru')assert.equal(await existing.innerText(),'Войти через Telegram');
   assert.equal(await page.locator('#trialRegistrationNotice').isVisible(),true);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   if(width>=768)assert.equal((await page.locator('.page').boundingBox()).width,600);
   if(process.env.PREVIEW_SCREENSHOTS){
    const folder=path.resolve(process.env.PREVIEW_SCREENSHOTS);fs.mkdirSync(folder,{recursive:true});
    await page.screenshot({path:path.join(folder,'signup-'+width+'.png'),fullPage:true});
   }
   await existing.click();
   await page.waitForURL('**/telegram/connect/**');
   assert.deepEqual(Object.fromEntries(new URL(page.url()).searchParams),{mode:'signin',lang,next,purpose:'trial'});
   await page.goto(url);
   await registration.click();
   await page.waitForURL('**/telegram/connect/**');
   assert.deepEqual(Object.fromEntries(new URL(page.url()).searchParams),{mode:'signup',lang,next,purpose:'trial'});
   assert.deepEqual(posts,[]);
  }
  await page.setViewportSize({width:1366,height:768});
  await open('mode=signup&lang=ru&next=vpn&purpose=trial&method=password');
  await page.locator('#langEn').click();
  assert.equal(await existing.innerText(),'Sign in with Telegram');
  assert.equal(await registration.innerText(),'Telegram');
  assert.equal(new URL(await existing.evaluate(a=>a.href)).searchParams.get('lang'),'en');
  await page.locator('#signupPanel [data-auth-method=passkey]').click();
  assert.equal(await page.locator('#signupButton').isVisible(),true);
  assert.equal(await registration.isVisible(),true);
  await page.locator('#signupPanel [data-auth-method=password]').click();
  assert.equal(await page.locator('#passwordSignupForm').isVisible(),true);
  await page.locator('#signupBackButton').click();
  assert.equal((await page.locator('.page').boundingBox()).width,600);
  await page.locator('#goRecoverButton').click();
  assert.equal((await page.locator('.page').boundingBox()).width,520);
  assert.equal(await page.locator('#recoverPanel [data-method-selector] > *').count(),2);
  await page.locator('#recoverBackButton').click();
  assert.equal(await group.locator('a').isVisible(),true);
  await page.setViewportSize({width:320,height:640});
  await page.locator('#goSignupButton').click();
  await page.waitForFunction(()=>document.activeElement.id==='signupPanel' && scrollY===0);
  assert.ok(await visibleWithoutScrolling(existing));
  assert.ok(await visibleWithoutScrolling(registration));
  passwordAvailable=false;
  await open('mode=signin&lang=ru&method=password');
  assert.equal(await group.locator('[data-auth-method=password]').isVisible(),false);
  assert.equal(await group.locator('a').isVisible(),true);
  assert.equal(await page.locator('#signInButton').isVisible(),true);
  await open('mode=signup&lang=ru&method=password&next=account');
  assert.ok(await registration.isVisible());
  assert.ok(await existing.isVisible());
  assert.equal(await page.locator('#signupPanel [data-auth-method=password]').isVisible(),false);
  passwordAvailable=true;
  await open('mode=signin&next=account&lang=ru');
  await group.locator('[data-auth-method=password]').click();
  await page.locator('#loginUsername').fill('TestPreview');
  await page.locator('#loginPassword').fill('DummyValue');
  await page.locator('#passwordLoginForm button[type=submit]').click();
  await page.waitForURL('**/account/**');
  assert.deepEqual(posts,[{pathname:'/password/login',username:'testpreview'}]);
  signedIn=true;
  for(const [next,expected] of [['quick','/quick/'],['vpn','/my-vpn/'],['account','/account/']]){
   await open('mode=signin&lang=en&next='+next);
   await page.waitForURL(u=>u.pathname===expected&&u.searchParams.get('lang')==='en');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS shared sign-in template, layout, translations, Telegram, account navigation and simulated login');
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
