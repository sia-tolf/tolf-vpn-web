const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
async function setup(browser,width,height=900,options={}){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000,...options});const page=await context.newPage(),errors=[],unexpected=[];
 page.on('pageerror',error=>errors.push(String(error)));
 await page.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.origin!=='https://vpn.tolf.is'||request.method()!=='GET'||(!url.pathname.startsWith('/project-preview/')&&!url.pathname.startsWith('/welcome-preview/assets/'))){unexpected.push(request.method()+' '+request.url());return route.abort();}
  const file=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:''});
  return route.fulfill({contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'text/html',body:fs.readFileSync(file)});
 });
 await page.goto('https://vpn.tolf.is/project-preview/?lang=ru');return {page,context,errors,unexpected};
}
(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try{
  for(const [width,height] of [[1600,1000],[1366,768],[1280,720],[1024,768],[768,1024],[390,844]]){
   const app=await setup(browser,width,height),{page}=app;
   await page.locator('.freedom-motto img').evaluate(image=>image.decode());
   assert.equal(await page.locator('.product').count(),3);assert.equal(await page.locator('.features li').count(),9);
   assert.equal(await page.locator('.product-action').count(),3);assert.equal(await page.locator('form,input,iframe').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.equal(await page.locator('.footer-links a[data-link=vpn]').count(),0);
   assert.equal(await page.locator('.footer-links a').count(),7);
   await page.locator('.identity-emblem img').evaluate(image=>image.decode());
   const borders=await page.locator('.product').evaluateAll(nodes=>nodes.map(el=>{const s=getComputedStyle(el);return [s.borderTopWidth,s.borderTopColor,s.borderRightColor]}));
   for(const border of borders){assert.equal(border[0],'1px');assert.equal(border[1],border[2]);}
   const slogans=['Internet on your terms','Internets pēc jūsu noteikumiem','Интернет по вашим правилам'];
   const titles=['TOLF Network Suite','TOLF Network Suite','TOLF Network Suite'];
   for(const [index,lang] of ['en','lv','ru'].entries()){
    await page.locator('[data-lang='+lang+']').click();assert.equal(await page.locator('h1').innerText(),titles[index]);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('.lead').innerText(),slogans[index]);
    assert.ok(await page.locator('.lead').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=26);
    const account=new URL(await page.locator('[data-link=account]').getAttribute('href'));
    assert.equal(account.origin+account.pathname,'https://vpn.tolf.is/welcome-preview/auth/');
    assert.deepEqual(Object.fromEntries(account.searchParams),{mode:'signin',next:'account',from:'project',lang});
    assert.equal(await page.locator('[data-link=dns].product-action').getAttribute('href'),'https://smartdns.tolf.is/?lang='+lang);
    assert.equal(await page.locator('[data-link=config].product-action').getAttribute('href'),'https://configurator.tolf.is/?lang='+lang);
    assert.equal(await page.locator('[data-link=vpn].product-action').getAttribute('href'),'https://vpn.tolf.is/welcome-preview/?lang='+lang+'&v=12');
    assert.doesNotMatch(await page.locator('.vpn .product-summary').innerText(),/зарубеж|international|citu valstu/i);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const boxes=await page.locator('.product').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,bottom:r.bottom}}));
    if(width>700)assert.ok(Math.max(...boxes.map(b=>b.y))-Math.min(...boxes.map(b=>b.y))<2&&boxes[0].x<boxes[1].x&&boxes[1].x<boxes[2].x);
    else assert.ok(boxes[0].bottom<=boxes[1].y&&boxes[1].bottom<=boxes[2].y);
    if(width>=1200&&height>=720){
     assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true,'All components fit '+width+'x'+height+' '+lang);
     const footer=await page.locator('.sticky-footer').boundingBox();assert.ok(Math.max(...boxes.map(b=>b.bottom))<=footer.y,'Footer does not cover cards');
    }
   }
   assert.match(await page.locator('.vpn').innerText(),/сам выбирает маршрут/);assert.doesNotMatch(await page.locator('.vpn').innerText(),/защищённый туннель|любых сайтов/);
   assert.match(await page.locator('.dns').innerText(),/Не заменяет VPN/);assert.match(await page.locator('.dns').innerText(),/оплаченный VPN-трафик/);
   assert.match(await page.locator('.configurator').innerText(),/Бесплатно, без регистрации/);
   for(const size of await page.locator('.features li').evaluateAll(nodes=>nodes.map(el=>parseFloat(getComputedStyle(el).fontSize))))assert.ok(size>=16);
   for(const target of await page.locator('.product-action').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().height)))assert.ok(target>=44);
   if(width<=1100){await page.locator('.footer-menu-toggle').click();assert.equal(await page.locator('.footer-links').isVisible(),true);await page.keyboard.press('Escape');assert.equal(await page.locator('.footer-links').isVisible(),false);}
   assert.deepEqual(app.errors,[]);assert.deepEqual(app.unexpected,[]);assert.deepEqual(await app.context.cookies(),[]);
   if(process.env.PREVIEW_SCREENSHOTS){const folder=path.resolve(process.env.PREVIEW_SCREENSHOTS);fs.mkdirSync(folder,{recursive:true});await page.screenshot({path:path.join(folder,'project-'+width+'.png'),fullPage:true});}
   await app.context.close();
  }
  const dark=await setup(browser,1280,900,{colorScheme:'dark',reducedMotion:'reduce'});assert.equal(await dark.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(dark.errors,[]);assert.deepEqual(dark.unexpected,[]);await dark.context.close();
  console.log('PASS project homepage sketch: all three components, accurate scope/conditions, service links, RU/EN/LV, desktop/iPad/mobile, fit on laptop screens, typographic brand hero, uniform card borders, seven nonduplicating footer links, dark mode and zero API/external requests.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
