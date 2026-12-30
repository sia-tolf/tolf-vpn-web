const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require('playwright');
const {quote} = require('../../billing/pricing-curve.js');
const root = path.resolve(__dirname, '../..');
const origin = 'https://vpn.tolf.is';
const example = origin + '/welcome-preview/';
const referral = 'abcdefghijklmnopqrstuvwx';
const value = async locator => (await locator.innerText()).replace(/\s/g, '').replace(',', '.');
const saved = process.env.PREVIEW_SCREENSHOTS;

async function session(browser, width, height, options={}) {
 const context = await browser.newContext({viewport:{width,height}, hasTouch:width<1100, ...options});
 const page = await context.newPage();
 page.setDefaultTimeout(4500);
 const failures = [];
 page.on('pageerror', e=>failures.push(e.message));
 page.on('console', m=>{if(/Content Security Policy|Refused to/.test(m.text()))failures.push(m.text())});
 let missing = false;
 await page.route('**/*', route=>{
  const request = route.request(), u = new URL(request.url());
  if(request.method()==='GET' && u.href==='https://api.tolf.is/me' && !page.url().includes('/prices/'))
   return route.fulfill({status:401,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true'},json:{}});
  if(request.method()!=='GET'||u.origin!==origin||(!u.pathname.startsWith('/welcome-preview/')&&u.pathname!=='/billing/pricing-curve.js')){
   failures.push(request.method()+' '+u.origin+u.pathname);
   return route.abort();
  }
  if(missing && u.pathname==='/billing/pricing-curve.js')return route.abort();
  const file=path.resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){
   failures.push(u.pathname);
   return route.fulfill({status:404,body:''});
  }
  return route.fulfill({path:file});
 });
 const fit = async (label,checkHeight=false)=>{
  const geometry=await page.evaluate(()=>{
   const el=document.querySelector('dialog[open]')||document.documentElement;
   return [el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight];
  });
  assert.ok(geometry[0]<=1&&(!checkHeight||geometry[1]<=1),label+' '+width+'x'+height+' overflow '+geometry);
  assert.doesNotMatch(await page.locator('body').innerText(),/NaN|Infinity|undefined/);
 };
 async function screenshot(name){
  if(!saved)return;
  fs.mkdirSync(saved,{recursive:true});
  await page.screenshot({path:path.join(saved,name+'-'+width+'.png')});
 }
 return {page,fit,screenshot,breakPrice:()=>{missing=true},async end(){
  assert.deepEqual(failures,[]);assert.deepEqual(await context.cookies(),[]);await context.close();
 }};
}

async function examples(browser){
 for(const [width,height] of [[1280,720],[1366,890],[1024,768],[768,1024],[390,844],[320,568]]){
  const app=await session(browser,width,height,{colorScheme:width===390?'dark':'light',reducedMotion:'reduce'});
  const {page,fit}=app;
  await page.goto(example+'?lang=ru&ref='+referral);
  assert.match(await page.locator('.quick .path-title').innerText(),/1 ГБ бесплатно/);
  for(const [lang,city] of [['ru','Нью-Йорк'],['en','New York'],['lv','Ņujorka']]){
   await page.click('[data-lang='+lang+']');
   await page.click('a[href="#routing"]');
   await page.waitForSelector('#routing-example[open]');
   await fit('routing '+lang,width>=390);
   assert.equal(await page.locator('#motion.stopped').count(),1);
   const unchanged=await page.locator('.site.moscow').innerText();
   if(lang==='ru')await app.screenshot('routes');
   await page.click('[data-city=ny]');
   assert.equal(await page.locator('#foreign-city').innerText(),city);
   assert.equal(await page.locator('.site.moscow').innerText(),unchanged);
   assert.equal(await page.locator('#ny-art').isVisible(),width>530,'New York illustration on '+width);
   assert.equal(await page.locator('#riga-art').isVisible(),false);
   await page.keyboard.press('Escape');
   await page.waitForSelector('dialog[open]',{state:'detached'});
   await page.click('a[href="#balance"]');
   await fit('balance '+lang,width>=390);
   assert.equal(await page.locator('#counter').innerText(),'88');
   assert.deepEqual(await page.locator('tbody td:last-child').evaluateAll(nodes=>nodes.map(el=>parseInt(el.textContent,10))),[50,38,38,88]);
   if(lang==='ru')await app.screenshot('balance');
   await page.click('#balance-example [data-close]');
   await page.waitForSelector('dialog[open]',{state:'detached'});
  }
  await page.click('[data-lang=ru]');
  await page.click('.benefit [data-prices]');
  assert.equal(new URL(page.url()).searchParams.get('ref'),referral);
  await page.waitForSelector('.pack');
  for(const lang of ['ru','lv','en']){
   await page.click('[data-lang='+lang+']');
   await fit('prices '+lang,width>=1200);
   await page.fill('#subscription','5.00');
   await fit('compare '+lang,width>=1200);
   if(lang==='ru')await app.screenshot('prices');
   await page.fill('#subscription','');
  }
  await page.click('.continue');
  const url = new URL(page.url());
  assert.equal(url.pathname,'/welcome-preview/');
  assert.equal(url.searchParams.get('lang'),'en');
  assert.equal(url.searchParams.get('ref'),referral);
  assert.equal(url.hash,'#welcome-workspace');
  await app.end();
 }
}

async function interactions(browser){
 const app=await session(browser,1280,720);
 const {page}=app;
 await page.goto(example+'?lang=ru#routing');
 const position=()=>page.locator('.packet.moscow').evaluate(el=>el.style.left);
 const start=await position();
 await page.waitForFunction(x=>document.querySelector('.packet.moscow').style.left!==x,start);
 await page.click('#motion');
 const still=await position();
 await page.waitForTimeout(140);
 assert.equal(await position(),still);
 await page.click('#motion');
 await page.waitForFunction(x=>document.querySelector('.packet.moscow').style.left!==x,still);
 await page.mouse.click(15,15);
 assert.equal(await page.locator('dialog[open]').count(),0);
 await page.goto(example+'?lang=ru#balance');
 await page.waitForFunction(()=>document.querySelector('#counter').textContent==='88');
 await page.click('#replay');
 assert.ok(Number(await page.locator('#counter').innerText())<50);
 await page.keyboard.press('Escape');
 await page.click('a[href="#routing"]');
 await page.goBack();
 await page.waitForSelector('dialog[open]',{state:'detached'});
 await page.goForward();
 await page.waitForSelector('#routing-example[open]');
 await page.keyboard.press('Escape');
 await page.waitForSelector('dialog[open]',{state:'detached'});
 await page.click('.benefit [data-prices]');
 await page.waitForSelector('.pack');
 const text=id=>value(page.locator('#'+id));
 for(const size of [50,500,1000,200]){
  const card=page.locator('.pack').filter({has:page.locator('[value="'+size+'"]')});
  await card.click();
  const amount=quote(size).cents;
  assert.equal(await text('once'),(amount/100).toFixed(2)+'€');
  assert.equal(await text('once'),await value(card.locator('.amount')));
  if(size>50)assert.equal(await value(card.locator('.saving')),'Экономия'+((size/50*quote(50).cents-amount)/100).toFixed(2)+'€');
 }
 assert.equal(await text('usage'),'15ГБ');
 assert.equal(await text('duration'),'13.3мес.');
 assert.equal(await text('cost'),'0.83€');
 for(const [price,amount] of [['5,00','48.96'],['0.50','5.04'],['0','11.04']]){
  await page.fill('#subscription',price);
  assert.ok((await text('difference')).includes(amount+'€'));
  assert.ok((await text('year-left')).endsWith('20ГБ'));
 }
 assert.match(await text('difference'),/дешевле/);
 await page.fill('#subscription','0,92');
 assert.match(await text('difference'),/одинаковые/);
 for(const price of ['-2','1,2.1','1.235','xyz']){
  await page.fill('#subscription',price);
  assert.equal(await page.getAttribute('#subscription','aria-invalid'),'true');
  assert.equal(await page.locator('#comparison').isVisible(),false);
 }
 await page.fill('#subscription','4');
 await page.selectOption('#sd','0');
 await page.selectOption('#hd','30');
 assert.equal(await text('usage'),'49.5ГБ');
 assert.equal(await text('duration'),'4мес.');
 assert.equal(await text('year-left'),'3×200ГБ·Останется6ГБ');
 await page.selectOption('#hd','480');
 assert.match(await text('duration'),/дн\./);
 await page.selectOption('#web','0');
 await page.selectOption('#hd','0');
 assert.equal(await text('cost'),'0.00€');
 assert.equal(await text('usage'),'0ГБ');
 assert.match(await text('duration'),/Выберите/);
 await page.selectOption('#music','60');
 await page.selectOption('#calls','15');
 await page.click('[data-lang=lv]');
 assert.equal(await page.inputValue('#calls'),'15');
 assert.equal(await text('usage'),'15GB');
 assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
 app.breakPrice();
 await page.reload();
 assert.ok(await page.locator('#pricing-error').isVisible());
 assert.ok(await page.locator('#price-content').isHidden());
 await app.end();
}

(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try{
  await interactions(browser);
  await examples(browser);
  console.log('PASS routing, reduced motion, balance, tariff matching, annual cash comparison, language, layout, navigation and no personal data sent');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
