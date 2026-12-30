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
  await route.fulfill({contentType:target.endsWith('.js')?'text/javascript':target.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(target)});
 });
 await page.goto('https://vpn.tolf.is/welcome-preview/?lang=ru');
 return {context,page,errors,unexpected};
}
(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try{
  for(const [width,height] of [[1280,1000],[1024,768],[768,1024],[390,844]]){
   const app=await setup(browser,width,height),{page}=app;
   assert.equal(await page.locator('.methods > button').count(),5);
   assert.equal(await page.locator('.path-card').count(),2);
   assert.equal(await page.locator('.method-status').count(),2);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   const left=await page.locator('.signin').boundingBox(),right=await page.locator('.paths').boundingBox();
   if(width>=700)assert.ok(left.x+left.width<=right.x&&Math.abs(left.y-right.y)<2);
   else assert.ok(left.y+left.height<=right.y);
   for(const box of await page.locator('.methods > button,.path-card').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().height)))assert.ok(box>=44);
   await page.locator('[data-path=quick]').click();await page.locator('dialog').waitFor({state:'visible'});
   assert.match(await page.locator('dialog').innerText(),/Пошаговое подключение/);
   assert.equal(await page.locator('dialog .dialog-step').count(),3);
   await page.locator('#dialog-primary').click();
   assert.match(page.url(),/path=quick/);assert.match(await page.locator('#chosen-mode').innerText(),/Быстро подключиться/);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'signin-title');
   await page.reload();assert.match(await page.locator('#chosen-mode').innerText(),/Быстро подключиться/);
   await page.locator('[data-method=google]').click();assert.match(await page.locator('dialog').innerText(),/пока не подключён/);
   assert.equal(await page.locator('input,form,iframe').count(),0);
   await page.keyboard.press('Escape');assert.equal(await page.locator('dialog').isVisible(),false);
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.method),'google');
   await page.locator('[data-method=apple]').click();assert.match(await page.locator('dialog').innerText(),/пока не подключён/);
   for(let index=0;index<7;index++)await page.keyboard.press('Tab');
   assert.equal(await page.evaluate(()=>Boolean(document.activeElement.closest('dialog'))),true);
   await page.keyboard.press('Escape');
   await page.locator('[data-path=manual]').click();await page.locator('#dialog-primary').click();assert.match(page.url(),/path=manual/);
   for(const [lang,title] of [['en','A VPN that works your way.'],['lv','VPN, kas pielāgojas jums.'],['ru','VPN, который подстраивается под вас.']]){
    await page.locator('[data-lang='+lang+']').click();assert.equal(await page.locator('h1').innerText(),title);
    assert.match(page.url(),/path=manual/);assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   }
   await page.locator('[data-action=signup]').click();assert.equal(await page.locator('.dialog-methods button').count(),5);
   await page.locator('.dialog-methods button').last().click();assert.match(await page.locator('dialog').innerText(),/Вход через Apple/);await page.locator('#dialog-close').click();
   assert.deepEqual(app.errors,[]);assert.deepEqual(app.unexpected,[]);
   if(process.env.PREVIEW_SCREENSHOTS){
    const folder=path.resolve(process.env.PREVIEW_SCREENSHOTS);fs.mkdirSync(folder,{recursive:true});
    await page.goto('https://vpn.tolf.is/welcome-preview/?lang=ru');
    await page.screenshot({path:path.join(folder,'welcome-'+width+'.png'),fullPage:true});
   }
   await app.context.close();
  }
  const dark=await setup(browser,1280,1000,{colorScheme:'dark',reducedMotion:'reduce'});
  assert.equal(await dark.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await dark.page.locator('[data-method=password]').click();assert.match(await dark.page.locator('dialog').innerText(),/Логин|логин/);await dark.page.keyboard.press('Escape');
  assert.deepEqual(dark.errors,[]);assert.deepEqual(dark.unexpected,[]);await dark.context.close();
  console.log('PASS welcome preview: desktop/iPad/mobile, five methods, two routes, RU/EN/LV, focus/dialogs, route persistence, planned providers, dark mode and zero external/API requests.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
