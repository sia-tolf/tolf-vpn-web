'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),shots=process.env.PREVIEW_SCREENSHOTS;
require('../../js/shadowrocket-config.js');
const pageUrl='https://vpn.tolf.is/shadowrocket-preview/?lang=ru&v=1';
const live=process.env.SR_LIVE==='1';
async function start(browser,width,height,colorScheme){
 const context=await browser.newContext({viewport:{width,height},colorScheme,hasTouch:width<=1366,acceptDownloads:true,serviceWorkers:'block'});
 const page=await context.newPage(),errors=[],requests=[];
 page.setDefaultTimeout(5000);
 page.on('pageerror',error=>errors.push(String(error)));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon.ico'))errors.push(m.text())});
 await page.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.protocol==='blob:')return route.continue();
  requests.push(request.url());
  if(request.method()!=='GET'||url.origin!=='https://vpn.tolf.is'||
    !/^\/(?:shadowrocket-preview\/(?:index.html|[\w-]+\.(?:css|js)|lists\/[A-Za-z0-9-]+\.txt)?|welcome-preview\/(?:(?:preview|chrome)\.css|assets\/tolf-[\w-]+\.svg)|favicon\.ico)$/.test(url.pathname)){
   errors.push('Unexpected request '+url.pathname);
   return route.abort();
  }
  if(live)return route.continue();
  if(url.pathname==='/favicon.ico')return route.fulfill({status:204});
  const file=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
  assert.ok(file.startsWith(root+path.sep));
  return route.fulfill({path:file});
 });
 const response=await page.goto(pageUrl,{timeout:15000});
 assert.equal(response.status(),200);
 await page.waitForSelector('#workspace:visible');
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
 return {context,page,errors,requests};
}
async function shot(page,name){
 if(!shots)return;
 fs.mkdirSync(shots,{recursive:true});
 await page.screenshot({path:path.join(shots,name+'.jpg'),type:'jpeg',quality:69,fullPage:true});
}
async function exercise(app){
 const {page,requests}=app,txt=id=>page.locator('#'+id).textContent();
 await page.click('[data-host="zoom.us"]');
 assert.equal(await txt('origin'),'US-EXCEPT');
 await page.selectOption('#country','us');
 assert.equal(await txt('destination'),'Группа TOLF');
 await page.click('[data-host="example.com"]');
 assert.equal(await txt('destination'),'Нью-Йорк');
 await page.selectOption('#country','other');
 assert.equal(await txt('origin'),'FINAL');
 await page.selectOption('#country','unknown');
 assert.equal(await txt('destination'),'Зависит от GeoIP');
 await page.uncheck('#geo');
 assert.equal(await txt('origin'),'FINAL');
 await page.check('#geo');
 await page.click('[data-host="2gis.com"]');
 assert.equal(await txt('origin'),'RU-1');
 await page.click('.options summary');
 await page.check('#directRU');
 assert.equal(await txt('destination'),'Напрямую');
 await page.fill('#host','storage.googleapis.com');
 assert.equal(await txt('origin'),'RU-2');
 await page.fill('#host','www.example.lv');
 await page.check('#directLV');
 assert.equal(await txt('destination'),'Напрямую');
 await page.click('#tab-except');await page.fill('#filter','zoom.us');
 assert.equal(await page.locator('.domain').count(),1);
 await page.click('.domain button:first-child');
 assert.equal(await txt('host-result'),'zoom.us');
 await page.click('#tab-us');await page.click('#next');assert.match(await txt('range'),/^7/);
 await page.selectOption('#category','US-2');
 await page.fill('#filter','usps');assert.equal(await page.locator('.domain').count(),1);
 await page.click('#add');await page.fill('#name','tolf.is');await page.click('#save');
 assert.match(await txt('edit-error'),/защищён/);
 await page.fill('#name','example.org');await page.selectOption('#route','TOLF_Riga');
 await page.check('#exact');await page.click('#save');
 assert.equal(await txt('destination'),'Рига');
 await page.reload({timeout:12000});
 await page.fill('#host','example.org');assert.equal(await txt('destination'),'Рига');
 await page.click('#customize');
 await shot(page,'editor');
 await page.click('#editor [data-close]');
 const input='\ufeff'+globalThis.TolfShadowrocketConfig.build('srpreview','SyntheticExampleOnly',false,['LV']).replaceAll('\n','\r\n');
 const select=buffer=>page.setInputFiles('#file',{name:'TOLF.conf',mimeType:'text/plain',buffer:Buffer.from(buffer)});
 const download=async name=>{
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('#download')]);
  assert.equal(file.suggestedFilename(),name);
  return fs.readFileSync(await file.path(),'utf8');
 };
 const n=requests.length;
 await page.click('#prepare');
 await select(input);
 await page.waitForSelector('#download:visible');
 await shot(page,'profile');
 const conf=await download('TOLF-US-Pilot.conf');
 assert.ok(conf.includes('DOMAIN,example.org,TOLF_Riga\r\n'));
 assert.ok(conf.includes('GEOIP,US,TOLF_New_York\r\n'));
 assert.ok(conf.includes('DOMAIN-SUFFIX,lv,DIRECT\r\n'));
 assert.ok(!await page.evaluate(()=>JSON.stringify(localStorage).includes('SyntheticExampleOnly')||document.body.innerText.includes('SyntheticExampleOnly')));
 await page.check('#restore');
 await page.waitForSelector('#file-error:not(:empty)');
 assert.ok(await page.isHidden('#download'));
 await select(conf);assert.equal(await download('TOLF-Restored.conf'),input);
 await page.uncheck('#restore');
 await select('invalid');await page.waitForSelector('#file-error:not(:empty)');assert.ok(await page.isHidden('#download'));
 await page.click('#builder [data-close]');
 assert.equal(requests.length,n,'File processing must not generate network requests');
 await page.click('#customize');await page.click('#delete');
 assert.equal(await txt('destination'),'Зависит от GeoIP');
 assert.equal(await page.evaluate(()=>localStorage.getItem('tolf.sr-pilot.v1')),null);
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  for(const [width,height,theme] of [[1366,890,'light'],[1280,720,'light'],[1024,768,'light'],[768,1024,'dark'],[390,844,'light'],[320,568,'dark']]){
   const app=await start(browser,width,height,theme);
   const {page,context,errors}=app;
   await shot(page,String(width));
   assert.deepEqual(errors,[]);
   assert.equal(await page.textContent('#destination'),'Нью-Йорк');
   assert.equal(await page.textContent('#origin'),'US-2');
   assert.equal(await page.locator('#downloads a').count(),5);
   for(const lang of ['en','lv','ru']){
    await page.click('[data-lang='+lang+']');
    assert.equal(await page.getAttribute('html','lang'),lang);
    assert.ok(!/undefined/.test(await page.innerText('body')));
    const dim=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,inner:innerWidth,bottom:Math.ceil(document.querySelector('.panels').getBoundingClientRect().bottom)}));
    assert.ok(dim.scroll<=dim.inner,width+' '+lang+' overflow '+dim.scroll);
    if(lang==='ru')console.log(width+'x'+height+' '+theme+' panel bottom '+dim.bottom);
   }
   if(width===1366||width===390)await exercise(app);
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('OK. Browser tests '+(live?'live':'isolated')+', 6 layouts, 3 languages, routing and private profile round trip.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
