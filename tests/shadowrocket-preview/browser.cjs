'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),shots=process.env.PREVIEW_SCREENSHOTS;
require('../../js/shadowrocket-config.js');
const pageUrl='https://vpn.tolf.is/shadowrocket-preview/?lang=ru&v=4';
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
    !/^\/(?:shadowrocket-preview\/(?:(?:index|editor)\.html|[\w-]+\.(?:css|js)|lists\/[A-Za-z0-9-]+\.txt)?|welcome-preview\/(?:(?:preview|chrome)\.css|assets\/tolf-[\w-]+\.svg)|favicon\.ico)$/.test(url.pathname)){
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
 await page.waitForSelector('#demo:visible');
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
 assert.ok(await page.isHidden('#customize'));
 assert.ok(await page.isHidden('#geo-settings'));
 await page.click('[data-host="zoom.us"]');
 assert.equal(await txt('origin'),'GeoIP');
 assert.equal(await page.locator('#geo').count(),0);
 await page.selectOption('#country','us');
 assert.equal(await txt('destination'),'Нью-Йорк');
 await page.click('[data-host="example.com"]');
 assert.equal(await txt('destination'),'Нью-Йорк');
 await page.selectOption('#country','other');
 assert.equal(await txt('origin'),'FINAL');
 assert.equal(await txt('destination'),'Рига');
 await page.selectOption('#country','missing');
 assert.equal(await txt('destination'),'Рига');
 await page.selectOption('#country','unknown');
 assert.equal(await txt('destination'),'Зависит от GeoIP');
 await page.click('[data-host="2gis.com"]');
 assert.equal(await txt('origin'),'GeoIP');
 assert.equal(await page.isVisible('#country-options'),false);
 await page.check('#keep');
 assert.equal(await txt('origin'),'RU-1');
 await page.click('.options summary');
 await page.check('#directRU');
 assert.equal(await txt('destination'),'Напрямую');
 await page.fill('#host','storage.googleapis.com');
 assert.equal(await txt('origin'),'RU-2');
 await page.fill('#host','www.example.lv');
 await page.check('#directLV');
 assert.equal(await txt('destination'),'Напрямую');
 await page.fill('#filter','chase.com');
 assert.equal(await page.locator('.domain').count(),1);
 await page.click('.domain button:first-child');
 assert.equal(await txt('host-result'),'chase.com');
 assert.ok(await page.isHidden('#customize'));
 await page.click('#tab-us');await page.click('#next');assert.match(await txt('range'),/^7/);
 await page.selectOption('#category','US-2');
 await page.fill('#filter','usps');assert.equal(await page.locator('.domain').count(),1);
 await page.click('#add');await page.fill('#name','tolf.is');await page.click('#save');
 assert.match(await txt('edit-error'),/защищён/);
 assert.deepEqual(await page.locator('#route option').evaluateAll(ns=>ns.map(n=>n.value)),['TOLF_New_York','TOLF_Riga']);
 await page.fill('#name','irs.gov');await page.click('#save');assert.match(await txt('edit-error'),/защищён/);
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
 assert.ok(conf.includes('FINAL,TOLF_Riga\r\n'));
 assert.ok(!conf.includes('oc-us-moscow.tolf.is'));
 assert.ok(conf.includes('oc-us.tolf.is, 4443,'));
 assert.ok(conf.includes('DOMAIN-SUFFIX,gov,TOLF_New_York\r\n'));
 assert.ok(conf.includes('DOMAIN-SUFFIX,chase.com,TOLF_New_York\r\n'));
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
 assert.equal(await page.evaluate(()=>localStorage.getItem('tolf.sr-pilot.v2')),null);
}

async function demo(app,width){
 const {page,requests}=app,txt=id=>page.locator('#'+id).textContent();
 assert.equal(await page.locator('input:visible:not(#keep),select:visible').count(),0);
 assert.equal(await page.locator('[data-example]').count(),5);
 assert.equal(await txt('site'),'usps.com');
 assert.equal(await txt('via'),'Нью-Йорк, США');
 assert.doesNotMatch(await page.innerText('body'),/GeoIP|FINAL|US-[1-4]|\.conf|TOLF_New_York|US-EXCEPT/);
 for(const [lang,city] of [['en','New York, USA'],['lv','Ņujorka, ASV'],['ru','Нью-Йорк, США']]){
  await page.click('[data-lang='+lang+']');
  assert.equal(await txt('via'),city);
  assert.equal(await txt('site'),'usps.com');
  assert.ok((await page.getAttribute('#rules','href')).includes('lang='+lang));
  const size=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,Math.ceil(document.getElementById('try').getBoundingClientRect().bottom),innerHeight]);
  assert.ok(size[0]<=size[1],width+' demo overflow');
  assert.ok(size[2]<=size[3],width+' '+lang+' button '+size[2]+' > '+size[3]);
  if(lang==='ru')console.log(width+'x'+size[3]+' CTA bottom '+size[2]);
 }
 if(width===320||width===390){
  await page.click('#other summary');await page.fill('#address','w'.repeat(60)+'.example.org');
  await page.click('#check');
  assert.equal(await txt('us-path'),'Нью-Йорк, США');
  assert.equal(await txt('other-path'),'Рига, Латвия');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.click('[data-example="usps.com"]');
 }
 const start=requests.length;
 await page.click('[data-example="google.com"]');
 assert.equal(await txt('site'),'google.com');
 assert.equal(await txt('other-path'),'Рига, Латвия');
 assert.equal(await txt('us-path'),'Нью-Йорк, США');
 assert.match(await txt('why'),/автоматически/);
 assert.equal(await page.isVisible('#alternatives'),true);
 assert.equal(await page.locator('#base').count(),0);
 assert.ok(page.url().endsWith('#google.com'));
 if(width===1366||width===390)await shot(page,'google-'+width);
 await page.click('[data-example="bbc.com"]');
 assert.equal(await txt('site'),'bbc.com');
 assert.ok(page.url().endsWith('#bbc.com'));
 assert.equal(await txt('us-path'),'Нью-Йорк, США');
 assert.equal(await txt('other-path'),'Рига, Латвия');
 assert.equal(await page.isVisible('#alternatives'),true);
 assert.equal(await page.isVisible('#via'),false);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(width===1366||width===390||width===320)await shot(page,'bbc-'+width);
 assert.ok(!/Как обычно|При подключении|undefined/.test(await page.innerText('#example-result')));
 if(width!==1366&&width!==390)return;
 await page.click('[data-example="chase.com"]');
 assert.equal(await txt('via'),'Нью-Йорк, США');
 for(const [name,site,via,us,other] of [
  ['irs.gov','irs.gov','Нью-Йорк, США','',''],
  ['my.army.mil','my.army.mil','Нью-Йорк, США','',''],
  ['secure.bankofamerica.com','secure.bankofamerica.com','Нью-Йорк, США','',''],
  ['geico.com','geico.com','Нью-Йорк, США','',''],
  ['zoom.us','zoom.us','','Нью-Йорк, США','Рига, Латвия'],
  ['Google.com','google.com','','Нью-Йорк, США','Рига, Латвия'],
  ['BBC.com','bbc.com','','Нью-Йорк, США','Рига, Латвия'],
  ['https://www.google.com/search?q=abc','www.google.com','','Нью-Йорк, США','Рига, Латвия'],
  ['www.bbc.com','www.bbc.com','','Нью-Йорк, США','Рига, Латвия']
 ]){
  await page.click('#other summary');await page.fill('#address',name);await page.click('#check');
  assert.equal(await txt('site'),site);assert.equal(await txt('via'),via);
  assert.equal(await txt('us-path'),us);assert.equal(await txt('other-path'),other);
  assert.equal(new URL(page.url()).hash,'');
  assert.doesNotMatch(await page.innerText('#example-result'),/Как обычно|При подключении|undefined/);
 }
 await page.click('[data-example="2gis.com"]');
 assert.equal(await txt('other-path'),'Рига, Латвия');
 assert.equal(await txt('us-path'),'Нью-Йорк, США');
 await page.check('#keep');assert.equal(await txt('via'),'Москва, Россия');
 assert.match(await page.getAttribute('#rules','href'),/countries=keep/);
 await page.uncheck('#keep');
 await page.click('#other summary');await page.fill('#address','192.168.10.1');
 await page.click('#check');
 assert.equal(await page.getAttribute('#address','aria-invalid'),'true');
 await page.fill('#address','https://shop.walmart.com/cart?tmp=private');
 await page.press('#address','Enter');
 assert.equal(await txt('site'),'shop.walmart.com');
 assert.equal(await txt('via'),'Нью-Йорк, США');
 assert.ok(await page.isHidden('#address'));
 for(const [host,text] of [['example.org',''],['www.tolf.is','Без VPN'],['storage.googleapis.com','']]){
  await page.click('#other summary');await page.fill('#address',host);await page.click('#check');
  assert.equal(await txt('via'),text);
 }
 await page.click('[data-example="usps.com"]');
 await page.click('#try');
 await shot(page,'choose-'+width);
 assert.ok(await page.isVisible('#choose'));
 assert.ok(await page.isHidden('#ready'));
 assert.equal(await page.locator('#trial input:visible,#trial select:visible').count(),0);
 await page.click('#missing summary');
 assert.ok((await page.getAttribute('#account','href')).startsWith('/?lang=ru'));
 const content=TolfShadowrocketConfig.build('srdemo','SyntheticOnly2026',false,['RU','LV']);
 const select=buffer=>page.setInputFiles('#profile',{name:'TOLF.conf',mimeType:'text/plain',buffer:Buffer.from(buffer)});
 await select('invalid');
 await page.waitForSelector('#error:not(:empty)');
 assert.ok(await page.isHidden('#ready'));
 const [picker]=await Promise.all([page.waitForEvent('filechooser'),page.click('#choose')]);
 await picker.setFiles({name:'original.conf',mimeType:'text/plain',buffer:Buffer.from(content)});
 await page.waitForSelector('#save-copy:visible');
 assert.ok(await page.isHidden('#start'));
 assert.doesNotMatch(await page.innerText('#trial'),/GEOIP|US-EXCEPT|SyntheticOnly2026/);
 await shot(page,'save-'+width);
 const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save-copy')]);
 assert.equal(download.suggestedFilename(),'TOLF-US-Pilot.conf');
 const exported=fs.readFileSync(await download.path(),'utf8');
 assert.doesNotMatch(exported.split('[Rule]')[1].split('\n').filter(l=>!l.startsWith('#')).join('\n'),/Moscow|Petersburg|RU-[123]|,lv,|,ru,/);
 assert.equal(exported,await page.evaluate(src=>window.SRRules.patch(src),content));
 await page.click('#close');
 await page.waitForSelector('#save-copy:not([href])',{state:'attached'});
 await page.click('#try');await select(exported);
 await page.waitForSelector('#error:not(:empty)');
 assert.match(await txt('error'),/уже есть/);
 await page.click('#close');
 // Synthetic share target. Exercise cancellation and fallback without sending files.
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'canShare',{value:data=>data.files.length===1});
  Object.defineProperty(navigator,'share',{value:async data=>{
   window.testName=data.files[0].name;
   if(!window.cancelled){window.cancelled=true;throw new DOMException('cancel','AbortError')}
   throw new Error('share unsupported');
  }});
 });
 await page.click('#try');await select(content);
 await page.waitForSelector('#share:visible');
 await page.click('#share');
 assert.equal(await page.evaluate(()=>window.testName),'TOLF-US-Pilot.conf');
 assert.ok(await page.isVisible('#share'));
 await page.click('#share');
 assert.ok(await page.isHidden('#share'));
 assert.ok(await page.isVisible('#open-file'));
 await page.click('#close');
 assert.ok(!await page.evaluate(()=>JSON.stringify(localStorage).includes('SyntheticOnly2026')));
 assert.equal(requests.length,start,'Demo and export run locally');
}

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  for(const [width,height,theme] of [[1366,890,'light'],[1280,720,'light'],[1024,768,'light'],[768,1024,'dark'],[390,844,'light'],[320,568,'dark']]){
   const app=await start(browser,width,height,theme);
   const {page,context,errors}=app;
   await shot(page,'demo-'+width);
   await demo(app,width);
   await page.click('#rules');await page.waitForSelector('#workspace:visible');
   assert.ok(page.url().includes('editor.html?lang=ru&v=4'));
   await shot(page,String(width));
   assert.deepEqual(errors,[]);
   assert.equal(await page.textContent('#destination'),'Нью-Йорк');
   assert.equal(await page.textContent('#origin'),'US-2');
   assert.equal(await page.locator('#downloads a').count(),4);
   for(const lang of ['en','lv','ru']){
    await page.click('[data-lang='+lang+']');
    assert.equal(await page.getAttribute('html','lang'),lang);
    assert.ok(!/undefined/.test(await page.innerText('body')));
    const dim=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,inner:innerWidth,bottom:Math.ceil(document.querySelector('.panels').getBoundingClientRect().bottom)}));
    assert.ok(dim.scroll<=dim.inner,width+' '+lang+' overflow '+dim.scroll);
    if(lang==='ru')console.log(width+'x'+height+' '+theme+' panel bottom '+dim.bottom);
   }
   if(width===1366||width===390){
    await exercise(app);
    await page.click('[data-lang=lv]');await page.click('#back-demo');await page.waitForSelector('#demo:visible');
    assert.equal(await page.textContent('#via'),'Ņujorka, ASV');
   }
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('OK. Browser tests '+(live?'live':'isolated')+', 6 layouts, 3 languages, routing and private profile round trip.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
