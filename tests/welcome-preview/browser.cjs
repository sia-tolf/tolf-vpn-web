const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
async function setup(browser,width,height=1024,options={}){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000,...options});
 const page=await context.newPage(),errors=[],unexpected=[];
 let signedIn=false;
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url());
  if(request.method()==='GET' && url.href==='https://api.tolf.is/me')
   return route.fulfill({status:signedIn?200:401,headers:{'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'},json:{}});
  if(request.method()==='GET' && url.origin==='https://vpn.tolf.is' && ['/welcome-preview/auth/','/telegram/connect/','/quick/','/'].includes(url.pathname))
   return route.fulfill({contentType:'text/html',body:'<h1>Destination fixture</h1>'});
  if(url.origin!=='https://vpn.tolf.is'||!url.pathname.startsWith('/welcome-preview/')||request.method()!=='GET'){
   unexpected.push(request.method()+' '+request.url());return route.abort();
  }
  const target=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
  if(!target.startsWith(root+path.sep)||!fs.existsSync(target))return route.fulfill({status:404,body:''});
  await route.fulfill({contentType:target.endsWith('.js')?'text/javascript':target.endsWith('.css')?'text/css':target.endsWith('.svg')?'image/svg+xml':'text/html',body:fs.readFileSync(target)});
 });
 await page.goto('https://vpn.tolf.is/welcome-preview/?lang=ru');
 return {context,page,errors,unexpected,signIn(){signedIn=true;}};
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
   assert.equal(await page.locator('form,input,#account-screen,#setup-screen,dialog[open]').count(),0);
   async function follow(selector,route,params){
    await Promise.all([page.waitForURL(u=>u.pathname===route,{timeout:5000}),page.locator(selector).click()]);
    assert.deepEqual(Object.fromEntries(new URL(page.url()).searchParams),params);
   }
   for(const [lang,title] of [['en','A VPN without subscriptions or constant switching'],['lv','VPN bez abonēšanas un liekas pārslēgšanās'],['ru','VPN без подписки и лишних переключений']]){
    await home();
    await page.locator('[data-lang='+lang+']').click();
    assert.doesNotMatch(await page.locator('body').innerText(),/Google|Apple|Планируется|Planned|Plānots/);
    assert.equal(await page.locator('#page-title').innerText(),title);
    if(width>=1200)assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),true);
    assert.equal(await page.locator('#about-link').innerText(),'VPN');
    await follow('[data-path=manual]','/welcome-preview/auth/',{lang,mode:'signup',method:'password',next:'vpn',purpose:'trial'});
   }
   for(const method of ['password','passkey','telegram']){
    await home();
    const telegram=method==='telegram';
    await follow('[data-method='+method+']',telegram?'/telegram/connect/':'/welcome-preview/auth/',{
     lang:'ru',mode:'signin',next:'account',...(telegram?{}:{method})
    });
   }
   for(const [selector,next] of [['[data-path=quick]','quick'],['[data-action=signup]','account']]){
    await home();
    await follow(selector,'/welcome-preview/auth/',{mode:'signup',method:'password',next,purpose:'trial',lang:'ru'});
   }
   await page.goto('https://vpn.tolf.is/welcome-preview/?lang=lv&screen=signup&method=telegram&path=manual');
   await page.waitForURL('**/telegram/connect/**');
   assert.deepEqual(Object.fromEntries(new URL(page.url()).searchParams),{lang:'lv',mode:'signup',next:'manual',purpose:'trial'});
   await page.goto('https://vpn.tolf.is/welcome-preview/?lang=ru&state=member');
   assert.equal(await page.locator('.member-card').isVisible(),false);
   assert.equal(await page.locator('.signin').isVisible(),true);
   app.signIn();
   for(const [choice,pathname] of [['quick','/quick/'],['manual','/']]){
    await home();await page.locator('.member-card').waitFor({timeout:4000});
    assert.equal(await page.locator('#page-title').innerText(),'Мой VPN');
    assert.equal(await page.locator('.member-card [data-prices]').getAttribute('href'),'/welcome-preview/prices/?lang=ru');
    assert.equal(await page.locator('.signin').isVisible(),false);
    assert.equal(await page.locator('.quick .path-title').innerText(),'Подключиться');
    assert.equal(await page.getByRole('button',{name:/Попробовать|1 ГБ/}).count(),0);
    if(process.env.PREVIEW_SCREENSHOTS&&choice==='quick'){
     const folder=path.resolve(process.env.PREVIEW_SCREENSHOTS);fs.mkdirSync(folder,{recursive:true});
     await page.screenshot({path:path.join(folder,'member-'+width+'.png'),fullPage:true});
    }
    await follow('[data-path='+choice+']',pathname,{lang:'ru'});
   }
   assert.deepEqual(await app.context.cookies(),[]);assert.deepEqual(app.errors,[]);assert.deepEqual(app.unexpected,[]);
   await app.context.close();
  }
  console.log('PASS VPN preview, three sign-in paths, shared registration, session, layout and languages');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
