const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
function fixture(period='month',offset=0){
 const entry={reference:'order-001',accountId:'user-id',accountNumber:38,nickname:'<img src=x onerror=alert(1)>',packageGb:200,amountCents:1250,currency:'EUR',method:'bankTransfer',status:'PAID',confirmedAt:'2026-12-29T10:00:00+00:00',invoiceNumber:'INV-001'};
 return {payments:Array.from({length:offset===0?50:5},(_,i)=>({...entry,reference:'order-'+(offset+i),status:i===1?'REFUNDED':'PAID'})),summary:{today:{count:1,amountCents:1250,packageGb:200},month:{count:55,amountCents:68750,packageGb:11000},all:{count:60,amountCents:75000,packageGb:12000}},period,total:55,offset,limit:50,timezone:'Europe/Riga',updatedAt:'2026-12-29T10:05:00+00:00'};
}
async function setup(browser,options={}){
 const ctx=await browser.newContext({viewport:{width:1280,height:960},...options});
 await ctx.addInitScript(()=>localStorage.setItem('tolfLanguage','ru'));
 const page=await ctx.newPage(),errors=[],requests=[];let empty=false,denied=false;
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('https://api.tolf.is/**',async route=>{
  const url=new URL(route.request().url()),headers={'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'};
  if(denied)return route.fulfill({status:403,headers,body:'{}'});
  let value;
  if(url.pathname==='/admin/me')value={isAdmin:true,features:{sessions:true}};
  else if(url.pathname==='/admin/payments'){
   const period=url.searchParams.get('period'),offset=Number(url.searchParams.get('offset'));
   requests.push({period,offset});value=fixture(period,offset);
   if(empty){value.total=0;value.payments=[];}
  }else if(url.pathname==='/admin/vpn-status')value={users:[],nodes:[],period:'24h'};
  else value={users:[],events:[],total:0};
  return route.fulfill({contentType:'application/json',headers,body:JSON.stringify(value)});
 });
 await page.route('https://vpn.tolf.is/**',async route=>{
  const name=new URL(route.request().url()).pathname;
  const file=path.join(root,name==='/admin/'?'admin/index.html':name.slice(1));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:200,body:''});
  return route.fulfill({contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(file)});
 });
 await page.goto('https://vpn.tolf.is/admin/?tab=payments');
 await page.locator('.admin-payment-summary').waitFor();
 return {ctx,page,errors,requests,setEmpty:v=>empty=v,setDenied:v=>denied=v};
}
(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try{
  const app=await setup(browser),{page}=app;
  assert.equal(await page.locator('[data-tab=payments]').innerText(),'Оплаты');
  assert.equal(await page.locator('.admin-payments-table tbody tr').count(),50);
  assert.equal(await page.locator('.admin-payment-total').count(),3);
  assert.match(await page.locator('.admin-payment-summary').innerText(),/687,50/);
  assert.match(await page.locator('.admin-payments-table').innerText(),/12:00:00/); // Riga, not browser UTC
  assert.match(await page.locator('.admin-payments-table').innerText(),/INV-001/);
  assert.match(await page.locator('.admin-payments-table').innerText(),/Возврат/);
  assert.equal(await page.locator('#results img,#results script').count(),0);
  await page.locator('#next').click();await page.waitForFunction(()=>document.querySelectorAll('.admin-payments-table tbody tr').length===5);
  assert.deepEqual(app.requests.at(-1),{period:'month',offset:50});
  await page.locator('[data-payment-period=today]').click();await page.waitForFunction(()=>document.querySelector('[data-payment-period=today]').getAttribute('aria-pressed')==='true');
  assert.deepEqual(app.requests.at(-1),{period:'today',offset:0});
  await page.locator('[data-lang=en]').click();await page.getByRole('heading',{name:'Confirmed payments',exact:true}).waitFor();
  await page.locator('[data-lang=lv]').click();await page.getByRole('heading',{name:'Apstiprinātie maksājumi',exact:true}).waitFor();
  await page.locator('[data-lang=ru]').click();await page.getByRole('heading',{name:'Подтверждённые оплаты',exact:true}).waitFor();
  app.setEmpty(true);await page.getByRole('button',{name:'Обновить',exact:true}).click();await page.getByText('За этот период подтверждённых оплат нет.',{exact:true}).waitFor();
  assert.equal(await page.locator('.admin-payment-total').count(),3);assert.equal(await page.locator('#pagination').isVisible(),false);
  assert.deepEqual(app.errors,[]);
  await app.ctx.close();
  for(const width of [768,390]){
   const touch=await setup(browser,{hasTouch:true,viewport:{width,height:1024}});
   assert.equal(await touch.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await touch.page.locator('[data-payment-period=all]').tap();await touch.page.waitForFunction(()=>document.querySelector('[data-payment-period=all]').getAttribute('aria-pressed')==='true');
   assert.deepEqual(touch.errors,[]);
   touch.setDenied(true);await touch.page.getByRole('button',{name:'Обновить',exact:true}).tap();await touch.page.locator('#gate').waitFor({state:'visible'});
   assert.equal(await touch.page.locator('#workspace').isVisible(),false);
   assert.equal(await touch.page.locator('.admin-payments-table').count(),0);
   await touch.ctx.close();
  }
  console.log('Payments UI passed: totals, history, paging, filters, Riga time, RU/EN/LV, escaping, empty state, mobile/iPad, denied access.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
