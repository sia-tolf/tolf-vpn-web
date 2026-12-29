const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),uid='11111111-1111-4111-8111-111111111111';
async function setup(browser,width){
 const context=await browser.newContext({viewport:{width,height:1024},hasTouch:width<1000});
 await context.addInitScript(()=>localStorage.setItem('tolfLanguage','ru'));
 const page=await context.newPage(),errors=[];let denied=false;
 let registration={registeredAt:'2026-12-29T18:00:00Z',method:'password',ip:'2001:4860:4860::8888',ipState:'recorded'};
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('https://api.tolf.is/**',async route=>{
  const url=new URL(route.request().url()),headers={'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'};
  if(denied)return route.fulfill({status:403,headers,body:'{}'});
  let value;
  if(url.pathname==='/admin/me')value={isAdmin:true,features:{sessions:true}};
  else if(url.pathname==='/admin/vpn-status')value={period:'24h',from:'2026-12-28T18:00:00Z',observedAt:'2026-12-29T18:00:00Z',users:[{userId:uid,number:59,username:'test-59',nickname:'Test',traffic:{totalBytes:1000,anyconnectBytes:1000,ikev2Bytes:0},connections:{anyconnect:false,ikev2:false}}]};
  else if(url.pathname==='/admin/traffic-policy')value={users:[]};
  else if(url.pathname==='/admin/users/'+uid)value={id:uid,number:59,createdAt:'2026-12-29T18:00:00Z',siteLogin:'test-59',passkeyNames:[],access:[],devices:[],windowsDevices:0,isAdmin:false,protected:false,registration};
  else value={users:[],total:0};
  await route.fulfill({headers,contentType:'application/json',body:JSON.stringify(value)});
 });
 await page.route('https://vpn.tolf.is/**',async route=>{
  let name=new URL(route.request().url()).pathname;
  const file=path.join(root,name==='/admin/'?'admin/index.html':name.slice(1));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:200,body:''});
  await route.fulfill({contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(file)});
 });
 await page.goto('https://vpn.tolf.is/admin/');
 const open=async()=>{await page.locator('.traffic-user-row').first().click();await page.locator('#identityFields').getByText(/2001:4860:4860::8888|Не сохранён|Telegram не передаёт|<img|Адрес недоступен|Registration IP|IP reģistrācijas/).first().waitFor();};
 return {context,page,errors,open,setRegistration:v=>registration=v,setDenied:v=>denied=v};
}
(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try{
  for(const width of [1280,768,390]){
   const app=await setup(browser,width),{page}=app;
   await app.open();assert.match(await page.locator('#identityFields').innerText(),/IP при регистрации.*2001:4860:4860::8888.*Способ регистрации.*Логин и пароль/s);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await page.locator('#closeDetail').click();
   app.setRegistration(null);await app.open();assert.match(await page.locator('#identityFields').innerText(),/Не сохранён/);
   await page.locator('#closeDetail').click();
   app.setRegistration({registeredAt:'2026-12-29T18:00:00Z',method:'telegram',ip:null,ipState:'telegram'});await app.open();
   assert.match(await page.locator('#identityFields').innerText(),/Telegram не передаёт IP пользователя/);
   await page.locator('#closeDetail').click();
   app.setRegistration({method:'password',ip:'<img src=x onerror=alert(1)>',ipState:'recorded'});await app.open();
   assert.equal(await page.locator('#identityFields img,#identityFields script').count(),0);
   await page.locator('#closeDetail').click();
   app.setRegistration({method:'passkey',ip:'2001:4860:4860::8888',ipState:'recorded'});
   for(const [language,label] of [['en','Registration IP'],['lv','IP reģistrācijas brīdī']]){
    await page.locator('[data-lang='+language+']').click();await app.open();
    assert.match(await page.locator('#identityFields').innerText(),new RegExp(label));
    await page.locator('#closeDetail').click();
   }
   app.setDenied(true);await page.locator('.traffic-user-row').first().click();await page.locator('#gate').waitFor({state:'visible'});
   assert.equal(await page.locator('#identityFields').innerText(),'');assert.deepEqual(app.errors,[]);
   await app.context.close();
  }
  console.log('Registration IP UI passed: IPv6, old records, Telegram, escaping, RU/EN/LV, desktop/iPad/mobile, administrator gate.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
