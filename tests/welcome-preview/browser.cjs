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
  for(const [width,height] of [[1600,1000],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[390,844]]){
   const app=await setup(browser,width,height),{page}=app;
   assert.equal(await page.locator('.methods > button').count(),5);
   assert.equal(await page.locator('.top-actions [data-action]').count(),0);
   assert.equal(await page.locator('.intro .eyebrow').count(),0);
   assert.match(await page.locator('[data-path=quick]').innerText(),/Попробовать бесплатно/);
   if(width>=1200&&height>=720){
    const layout=await page.evaluate(()=>({scroll:document.documentElement.scrollHeight,height:innerHeight,root:getComputedStyle(document.documentElement).overflowY,body:getComputedStyle(document.body).overflowY}));
    assert.ok(layout.scroll<=height+1,'Whole page fits '+width+'x'+height+': '+JSON.stringify(layout));
    assert.notEqual(layout.root,'hidden');assert.notEqual(layout.body,'hidden');
    const workspace=await page.locator('.workspace').boundingBox(),bottom=await page.locator('.sticky-footer').boundingBox();
    assert.ok(workspace.y+workspace.height<=bottom.y+1,'Footer does not cover setup cards');
   }
   assert.equal(await page.locator('.path-card').count(),2);
   assert.equal(await page.locator('.method-status').count(),2);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   const left=await page.locator('.signin').boundingBox(),right=await page.locator('.paths').boundingBox();
   if(width>=700){
    assert.ok(left.x+left.width<=right.x&&Math.abs(left.y-right.y)<2);
    const quick=await page.locator('[data-path=quick]').boundingBox(),manual=await page.locator('[data-path=manual]').boundingBox();
    assert.ok(Math.abs(quick.y-left.y)<2,'Top edges align');
    assert.ok(Math.abs(manual.y+manual.height-left.y-left.height)<2,'Bottom edges align');
    assert.ok(Math.abs(quick.height-manual.height)<2,'Setup cards have equal heights');
   }
   else assert.ok(left.y+left.height<=right.y);
   assert.equal(await page.locator('.quick').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(12, 63, 133)');
   assert.equal(await page.locator('.benefit').count(),3);
   for(const size of await page.locator('.benefit p').evaluateAll(nodes=>nodes.map(el=>parseFloat(getComputedStyle(el).fontSize))))assert.ok(size>=16);
   for(const size of await page.locator('.benefit h2').evaluateAll(nodes=>nodes.map(el=>parseFloat(getComputedStyle(el).fontSize))))assert.ok(size>=20);
   const contrast=await page.locator('.benefit p').first().evaluate(el=>{
    const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number);
    const luminance=channels=>channels.map(n=>{const x=n/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((sum,x,index)=>sum+x*[.2126,.7152,.0722][index],0);
    const foreground=luminance(rgb(getComputedStyle(el).color)),background=luminance(rgb(getComputedStyle(document.body).backgroundColor));
    return (Math.max(foreground,background)+.05)/(Math.min(foreground,background)+.05);
   });assert.ok(contrast>=7,'Benefit text contrast must be at least 7:1');
   await page.locator('.freedom-motto img').evaluate(img=>img.decode());
   assert.equal(await page.locator('.topbar').evaluate(el=>getComputedStyle(el).position),'sticky');
   assert.equal(await page.locator('.sticky-footer').evaluate(el=>getComputedStyle(el).position),'sticky');
   await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
   assert.ok(Math.abs((await page.locator('.topbar').boundingBox()).y)<2);
   const footer=await page.locator('.sticky-footer').boundingBox();assert.ok(Math.abs(footer.y+footer.height-height)<2);
   if(width<=800){
    await page.locator('.footer-menu-toggle').click();assert.equal(await page.locator('.footer-links').isVisible(),true);
    assert.equal(await page.locator('.footer-links a').count(),8);await page.keyboard.press('Escape');
    assert.equal(await page.locator('.footer-links').isVisible(),false);
   }
   await page.evaluate(()=>window.scrollTo(0,0));
   for(const box of await page.locator('.methods > button,.path-card').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().height)))assert.ok(box>=44);
   await page.locator('[data-path=quick]').click();await page.locator('dialog').waitFor({state:'visible'});
   assert.match(await page.locator('dialog').innerText(),/Пошаговое подключение/);
   assert.equal(await page.locator('dialog .dialog-step').count(),3);
   await page.locator('#dialog-primary').click();
   assert.match(page.url(),/path=quick/);assert.match(await page.locator('#chosen-mode').innerText(),/Попробовать бесплатно/);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'signin-title');
   await page.reload();assert.match(await page.locator('#chosen-mode').innerText(),/Попробовать бесплатно/);
   await page.locator('[data-method=google]').click();assert.match(await page.locator('dialog').innerText(),/пока не подключён/);
   assert.equal(await page.locator('input,form,iframe').count(),0);
   await page.keyboard.press('Escape');assert.equal(await page.locator('dialog').isVisible(),false);
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.method),'google');
   await page.locator('[data-method=apple]').click();assert.match(await page.locator('dialog').innerText(),/пока не подключён/);
   for(let index=0;index<7;index++)await page.keyboard.press('Tab');
   assert.equal(await page.evaluate(()=>Boolean(document.activeElement.closest('dialog'))),true);
   await page.keyboard.press('Escape');
   await page.locator('[data-path=manual]').click();await page.locator('#dialog-primary').click();assert.match(page.url(),/path=manual/);
   for(const [lang,title] of [['en','A VPN without subscriptions or constant switching.'],['lv','VPN bez abonēšanas un liekas pārslēgšanās.'],['ru','VPN без подписки и лишних переключений.']]){
    await page.locator('[data-lang='+lang+']').click();assert.equal(await page.locator('h1').innerText(),title);
    assert.match(page.url(),/path=manual/);assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if(width>=1200&&height>=720)assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true,'Full-page fit after '+lang+' and selected route');
   }
   await page.locator('.signin [data-action=signup]').click();assert.equal(await page.locator('.dialog-methods button').count(),5);
   await page.locator('.dialog-methods button').last().click();assert.match(await page.locator('dialog').innerText(),/Вход через Apple/);await page.locator('#dialog-close').click();
   assert.equal(await page.locator('.account-link,.signup-link').count(),0);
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
  console.log('PASS welcome preview: desktop/iPad/mobile, five methods, two routes, RU/EN/LV, focus/dialogs, route persistence, planned providers, aligned equal cards, restored sticky chrome, readable benefits, full-page fit at 1366x768 and 1280x720 in RU/EN/LV, no duplicate header login, visible free trial, dark mode and zero external/API requests.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
