const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
async function setup(browser,width,height=1024,options={}){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000,...options});
 const page=await context.newPage(),errors=[],unexpected=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.origin!=='https://vpn.tolf.is'||!url.pathname.startsWith('/welcome-preview/')||request.method()!=='GET'){
   unexpected.push(request.method()+' '+request.url());return route.abort();
  }
  const target=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
  if(!target.startsWith(root+path.sep)||!fs.existsSync(target))return route.fulfill({status:404,body:''});
  await route.fulfill({contentType:target.endsWith('.js')?'text/javascript':target.endsWith('.css')?'text/css':target.endsWith('.svg')?'image/svg+xml':'text/html',body:fs.readFileSync(target)});
 });
 await page.goto('https://vpn.tolf.is/welcome-preview/?lang=ru');
 return {context,page,errors,unexpected};
}
(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try{
  for(const [width,height] of [[1600,1000],[1366,768],[1280,720],[1024,768],[768,1024],[390,844]]){
   const app=await setup(browser,width,height),{page}=app;
   const home=()=>page.goto('https://vpn.tolf.is/welcome-preview/?lang=ru');
   assert.equal(await page.locator('#page-title').innerText(),'VPN без подписки и лишних переключений');
   assert.equal(await page.locator('.methods > button').count(),3);assert.equal(await page.locator('.top-actions [data-action]').count(),0);
   assert.equal(await page.locator('.intro .eyebrow').count(),0);assert.equal(await page.locator('.path-card').count(),2);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   if(width>=1200){
    assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true);
    const left=await page.locator('.signin').boundingBox(),quick=await page.locator('.quick').boundingBox(),manual=await page.locator('.manual').boundingBox();
    assert.ok(Math.abs(left.y-quick.y)<2);assert.ok(Math.abs(left.y+left.height-manual.y-manual.height)<2);
   }
   assert.equal(await page.locator('#about-link').innerText(),'VPN');
   if(width>=1200){
    const footer=await page.locator('.sticky-footer').boundingBox(),inner=await page.locator('.footer-inner').boundingBox();
    assert.ok(footer.height<=44,'Compact footer height');assert.ok(inner.x<1&&Math.abs(inner.width-width)<2,'Footer spans the viewport');
    const tops=await page.locator('.footer-links a').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().top));assert.ok(Math.max(...tops)-Math.min(...tops)<2,'Footer links use one row');
   }
   assert.equal(await page.locator('.quick').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(12, 63, 133)');
   for(const size of await page.locator('.benefit p').evaluateAll(nodes=>nodes.map(el=>parseFloat(getComputedStyle(el).fontSize))))assert.ok(size>=16);
   await page.locator('.freedom-motto img').evaluate(img=>img.decode());
   assert.equal(await page.locator('.topbar').evaluate(el=>getComputedStyle(el).position),'sticky');
   assert.equal(await page.locator('.sticky-footer').evaluate(el=>getComputedStyle(el).position),'sticky');
   if(width<=1100){await page.locator('.footer-menu-toggle').click();assert.equal(await page.locator('.footer-links').isVisible(),true);await page.keyboard.press('Escape');assert.equal(await page.locator('.footer-links').isVisible(),false);}
   for(const route of ['quick','manual']){
    await home();await page.locator('[data-path='+route+']').click();
    assert.equal(await page.locator('#account-screen').isVisible(),true);assert.equal(await page.locator('dialog').isVisible(),false);
    assert.equal(await page.locator('#account-screen-title').innerText(),'Создать аккаунт TOLF');
    if(width===1366&&height===768){const card=await page.locator('.account-card').boundingBox(),footer=await page.locator('.sticky-footer').boundingBox();assert.ok(card.y+card.height<=footer.y,'Registration card is not covered by the footer');assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true);}
    assert.match(page.url(),new RegExp('path='+route));assert.match(page.url(),/screen=signup/);
    assert.equal(await page.locator('.dialog-step').count(),0);
    assert.equal(await page.locator('#account-route').innerText(),route==='quick'?'Быстрое подключение':'Ручная настройка');
    assert.equal(await page.locator('#preview-login').getAttribute('readonly'),'');
    assert.equal(await page.locator('#preview-login').getAttribute('minlength'),'4');
    assert.equal(await page.locator('#preview-login').getAttribute('maxlength'),null);
    assert.match(await page.locator('label[for=preview-login]').innerText(),/латинские буквы и цифры/);
    assert.equal(await page.locator('#login-case-note').innerText(),'Регистр не учитывается');
    assert.equal(await page.locator('#preview-password').getAttribute('minlength'),'8');assert.equal(await page.locator('#preview-password').getAttribute('maxlength'),'16');
    assert.match(await page.locator('label[for=preview-password]').innerText(),/с учётом регистра/);
    assert.equal(await page.locator('#agreement-link').getAttribute('href'),'https://vpn.tolf.is/lv/terms.html');
    assert.equal(await page.locator('#agreement-link').getAttribute('target'),'_blank');
    if(width===1366&&route==='quick'){
     await app.context.route('https://vpn.tolf.is/lv/terms.html',route=>route.fulfill({contentType:'text/html',body:'<h1>User agreement fixture</h1>'}));
     const before=page.url(),checked=await page.locator('#preview-agree').isChecked(),pending=app.context.waitForEvent('page');
     await page.locator('#agreement-link').click();const popup=await pending;await popup.waitForLoadState('domcontentloaded');
     assert.equal(popup.url(),'https://vpn.tolf.is/lv/terms.html');await popup.close();
     assert.equal(page.url(),before);assert.equal(await page.locator('#preview-agree').isChecked(),checked);
    }
    assert.equal(await page.locator('#preview-password').inputValue(),'');
    assert.equal(await page.locator('.account-other button:disabled').count(),0);
    await page.reload();assert.equal(await page.locator('#account-screen-title').innerText(),'Создать аккаунт TOLF');
    await page.locator('#account-switch').click();assert.equal(await page.locator('#account-screen-title').innerText(),'Войти в TOLF');
    assert.match(page.url(),new RegExp('path='+route));await page.locator('#account-switch').click();
    await page.locator('[data-account-method=passkey]').click();assert.equal(await page.locator('#account-passkey-fields').isVisible(),true);
    await page.locator('[data-account-method=telegram]').click();assert.equal(await page.locator('#account-password-fields').isVisible(),false);
    assert.equal(await page.locator('#account-telegram').isVisible(),true);
    assert.equal(await page.locator('#account-submit').isVisible(),false);
    assert.equal(await page.locator('#account-agreement').isVisible(),false);
    assert.equal(await page.locator('#telegram-open').getAttribute('href'),'https://t.me/tolfVPNbot?start=site');
    assert.equal(await page.locator('#telegram-qr-link').getAttribute('href'),'https://t.me/tolfVPNbot?start=site');
    await page.locator('#telegram-qr').evaluate(image=>image.decode());
    assert.match(await page.locator('#telegram-account-step').innerText(),/Быстрая установка VPN/);
    assert.equal(await page.locator('#telegram-agreement-link').getAttribute('href'),'https://vpn.tolf.is/lv/terms.html');
    if(width>=1200){const card=await page.locator('.account-card').boundingBox(),footer=await page.locator('.sticky-footer').boundingBox();assert.ok(card.y+card.height<=footer.y,'Telegram signup card is not covered by footer');assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true,'Telegram signup fits laptop');}
    if(process.env.PREVIEW_SCREENSHOTS&&width===1366){const folder=path.resolve(process.env.PREVIEW_SCREENSHOTS);fs.mkdirSync(folder,{recursive:true});await page.screenshot({path:path.join(folder,'telegram-signup.png'),fullPage:true});}
    await page.locator('[data-account-method=password]').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if(process.env.PREVIEW_SCREENSHOTS&&width===1366){const folder=path.resolve(process.env.PREVIEW_SCREENSHOTS);fs.mkdirSync(folder,{recursive:true});await page.screenshot({path:path.join(folder,'registration-'+route+'.png'),fullPage:true});}
    await page.locator('#account-submit').click();
    assert.equal(await page.locator('#setup-screen').isVisible(),true);assert.equal(await page.locator('#manual-fields').isVisible(),route==='manual');
    assert.match(page.url(),/state=member/);await page.locator('#setup-install').click();
    assert.match(await page.locator('#setup-message').innerText(),/не создаются и не устанавливаются/);
    await page.locator('#setup-screen [data-screen-back]').click();
    assert.equal(await page.locator('.member-card').isVisible(),true);assert.equal(await page.locator('.signin').isVisible(),false);
    assert.equal(await page.locator('.quick .path-title').innerText(),'Подключиться');
    assert.equal(await page.getByRole('button',{name:/Попробовать бесплатно/}).count(),0);
    await page.locator('[data-path='+route+']').click();assert.equal(await page.locator('#setup-screen').isVisible(),true);assert.equal(await page.locator('#account-screen').isVisible(),false);
   }
   await home();await page.locator('[data-method=password]').click();assert.equal(await page.locator('#account-screen-title').innerText(),'Войти в TOLF');
   await page.locator('#account-screen [data-screen-back]').click();
   for(const method of ['password','passkey','telegram']){
    await page.locator('[data-method='+method+']').click();
    assert.equal(await page.locator('[data-account-method='+method+']').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-method=google],[data-method=apple],.account-other,dialog').count(),0);
    assert.equal(await page.locator('.account-methods button').count(),3);
    if(method==='telegram'){
     assert.equal(await page.locator('#account-telegram').isVisible(),true);
     assert.equal(await page.locator('#telegram-open').getAttribute('href'),'https://t.me/tolfVPNbot?start=login');
     assert.equal(await page.locator('#telegram-open').getAttribute('target'),'_blank');
     assert.match(await page.locator('#telegram-final-step').innerText(),/Открыть личный кабинет/);
     assert.equal(await page.locator('#account-submit').isVisible(),false);
     await page.locator('#telegram-qr').evaluate(image=>image.decode());
    }
    await page.locator('#account-screen [data-screen-back]').click();
   }
   for(const [lang,title] of [['en','A VPN without subscriptions or constant switching'],['lv','VPN bez abonēšanas un liekas pārslēgšanās'],['ru','VPN без подписки и лишних переключений']]){
    await page.locator('[data-lang='+lang+']').click();assert.doesNotMatch(await page.locator('body').innerText(),/Google|Apple|Планируется|Planned|Plānots/);assert.equal(await page.locator('#page-title').innerText(),title);
    if(width>=1200)assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true);
    await page.locator('[data-path=manual]').click();assert.equal(await page.locator('#account-screen').isVisible(),true);
    assert.equal(await page.locator('#about-link').innerText(),'VPN');
    assert.equal(await page.locator('#agreement-link').getAttribute('hreflang'),lang==='en'?'en':'lv');
    await page.locator('[data-account-method=telegram]').click();
    assert.equal(await page.locator('#account-telegram').isVisible(),true);
    assert.equal(await page.locator('#telegram-agreement-link').getAttribute('hreflang'),lang==='en'?'en':'lv');
    assert.ok((await page.locator('.telegram-instructions').innerText()).length>120);
    if(width>=1200){const card=await page.locator('.account-card').boundingBox(),footer=await page.locator('.sticky-footer').boundingBox();assert.ok(card.y+card.height<=footer.y,'Telegram '+lang+' fits '+width+'x'+height);}
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.locator('#account-screen [data-screen-back]').click();
   }
   await page.goto('https://vpn.tolf.is/welcome-preview/?lang=ru&state=member');
   assert.equal(await page.locator('#page-title').innerText(),'Мой VPN');assert.equal(await page.locator('.member-card').isVisible(),true);
   assert.equal(await page.getByRole('button',{name:/Попробовать бесплатно/}).count(),0);
   if(process.env.PREVIEW_SCREENSHOTS){const folder=path.resolve(process.env.PREVIEW_SCREENSHOTS);fs.mkdirSync(folder,{recursive:true});await page.screenshot({path:path.join(folder,'member-'+width+'.png'),fullPage:true});}
   assert.deepEqual(await app.context.cookies(),[]);assert.deepEqual(app.errors,[]);assert.deepEqual(app.unexpected,[]);
   await app.context.close();
  }
  console.log('PASS account-screen preview: exactly password/Passkey/Telegram; Telegram QR, real bot links, readable RU/EN/LV instructions, agreement and no simulated Telegram login; preserved setup paths, desktop/iPad/mobile, compact footer and zero authentication/API requests.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
