const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),jsQR=require('jsqr'),{PNG}=require('pngjs');
const root=path.resolve(__dirname,'../..'),origin='https://vpn.tolf.is';
(async()=>{
const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
try{
 for(const [lang,width,height,next] of [['ru',1366,768,'account'],['en',1280,720,'quick'],['lv',1024,768,'manual'],['ru',390,844,'billing']]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});const page=await context.newPage();
  const errors=[],calls=[];let approved=false,denied=false,expired=false,createCount=0,recovery=false;
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/*',async r=>{
   const q=r.request(),u=new URL(q.url());
   if(u.origin===origin){
    if(['/account/','/quick/','/my-vpn/','/billing/'].includes(u.pathname))return r.fulfill({contentType:'text/html',body:'<h1 id="signed-in">Signed in in the original browser</h1>'});
    let target=path.resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
    if(!target.startsWith(root+path.sep)||!fs.existsSync(target))return r.fulfill({status:404});
    return r.fulfill({path:target});
   }
   assert.equal(u.origin,'https://api.tolf.is');assert.equal(q.method(),'POST');
   assert.equal(await q.frame().evaluate(()=>location.origin),origin);
   const body=q.postDataJSON();calls.push(u.pathname);
   if(u.pathname==='/telegram/browser/begin'){
    createCount++;approved=denied=expired=false;assert.equal(body.language,lang);assert.equal(body.destination,next);
    return r.fulfill({json:{state:'pending',challenge:'A'.repeat(32),code:'123456',expiresIn:300,botUrl:'https://t.me/tolfVPNbot?start=web_'+'A'.repeat(32)},headers:{'Set-Cookie':'__Host-tolf-tg-browser='+'B'.repeat(43)+'; Path=/; Secure; HttpOnly; SameSite=Strict','Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true'}});
   }
   if(u.pathname.startsWith('/telegram/browser/')){
    assert.match(q.headers().cookie||'',/__Host-tolf-tg-browser=/);assert.equal(body.challenge,'A'.repeat(32));
    if(expired)return r.fulfill({status:410,json:{detail:'browser_request_expired'}});
    if(u.pathname.endsWith('/status'))return r.fulfill({json:{state:approved?'approved':denied?'denied':'pending',expiresIn:299}});
    if(u.pathname.endsWith('/finish')){assert.equal(approved,true);return r.fulfill({json:{state:'ready',destination:origin+'/telegram/?lang='+lang+'&next='+next+'#'+'G'.repeat(43)}});}
    if(u.pathname.endsWith('/cancel'))return r.fulfill({json:{state:'cancelled'}});
   }
   if(u.pathname==='/telegram/redeem'){assert.equal(body.grant,'G'.repeat(43));return r.fulfill({json:{recoveryRequired:true,code:'TOLF-ABCD-EFGH-JKLM-NPQR-STUV-WXYZ'}});}
   if(u.pathname==='/telegram/recovery'){recovery=true;return r.fulfill({json:{ok:true},headers:{'Set-Cookie':'tolf_session=fixture; Path=/; Secure; HttpOnly; SameSite=Lax'}});}
   throw Error('Unexpected API '+u.pathname);
  });
  await page.goto(origin+'/telegram/connect/?mode=signup&lang='+lang+'&next='+next);
  await page.locator('#qr').evaluate(image=>image.decode());
  assert.equal(await page.locator('#request-code').innerText(),'123456');
  const png=PNG.sync.read(await page.locator('#qr').screenshot()),decoded=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);
  assert.equal(decoded?.data,'https://t.me/tolfVPNbot?start=web_'+'A'.repeat(32));
  assert.match(await page.locator('#open-telegram').getAttribute('href'),/web_/);
  assert.equal(context.pages().length,1);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(width>=1200)assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true,'Fits '+width+'x'+height+' '+lang);
  if(lang==='ru'&&width>1000){
   denied=true;await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('отменён'));assert.equal(await page.locator('#qr-block').isVisible(),false);
   await page.locator('#new-code').click();await page.locator('#qr-block').waitFor({state:'visible'});assert.equal(createCount,2);
   expired=true;await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('истёк'));await page.locator('#new-code').click();await page.locator('#qr-block').waitFor({state:'visible'});assert.equal(createCount,3);
  }
  approved=true;await page.locator('#gate').waitFor({state:'visible'});assert.equal(recovery,false);assert.equal(new URL(page.url()).hash,'');
  await page.locator('#entry').fill('TOLF-ABCD-EFGH-JKLM-NPQR-STUV-WXYZ');await page.locator('#submit').click();await page.locator('#signed-in').waitFor();
  assert.equal(new URL(page.url()).pathname,({quick:'/quick/',manual:'/my-vpn/',billing:'/billing/'})[next]||'/account/');
  assert.equal(context.pages().length,1);assert.equal(recovery,true);assert.ok((await context.cookies('https://api.tolf.is')).some(x=>x.name==='tolf_session'&&x.httpOnly&&x.secure));assert.deepEqual(errors,[]);
  await context.close();
 }
 // Production password/Passkey page exposes the same browser flow in both modes.
 for(const lang of ['ru','en','lv']){
  const context=await browser.newContext(),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.origin==='https://api.tolf.is')return r.fulfill({status:u.pathname==='/me'?401:200,json:u.pathname==='/password/capabilities'?{version:1}:{}});
   if(u.origin!==origin)return r.abort();
   if(u.pathname==='/auth/')return r.fulfill({path:path.join(root,'auth/index.html')});
   if(u.pathname==='/auth/return.js')return r.fulfill({path:path.join(root,'auth/return.js')});
   if(u.pathname==='/auth/auth.js')return r.fulfill({path:path.join(root,'auth/auth.js')});
   if(u.pathname.endsWith('.css'))return r.fulfill({contentType:'text/css',body:'.hidden{display:none!important}'});
   return r.fulfill({contentType:'text/javascript',body:''});
  });
  await page.goto(origin+'/auth/?mode=signup&lang='+lang+'&next=quick&purpose=trial');
  await page.waitForFunction(()=>document.querySelector('#telegramSignup').href.includes('lang='));
  for(const [id,mode] of [['telegramLogin','signin'],['telegramSignup','signup']]){
   const target=new URL(await page.locator('#'+id).getAttribute('href'),origin);assert.equal(target.pathname,'/telegram/connect/');
   assert.equal(target.searchParams.get('mode'),mode);assert.equal(target.searchParams.get('lang'),lang);assert.equal(target.searchParams.get('next'),'quick');assert.equal(target.searchParams.get('purpose'),'trial');
   assert.equal(await page.locator('#'+id).getAttribute('target'),null);
  }
  await page.locator('#signupBackButton').click();assert.equal(await page.locator('#telegramLogin').isVisible(),true);
  assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS browser-bound Telegram: local QR decode, original-tab polling, cancel/expiry/retry, preserved recovery gate and session cookie, destinations, RU/EN/LV and desktop/mobile.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
