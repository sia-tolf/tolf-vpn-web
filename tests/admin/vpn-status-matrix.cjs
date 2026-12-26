const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
const common={status:'ok',dns:true,connectMs:1250,transport:'DTLS',fallbackHttp:true,tunMtu:1434,downloadBytes:262144,uploadBytes:65536,downloadMbps:2.4,uploadMbps:.65,elapsedMs:5400,finishedAt:'2026-12-26T20:18:21Z'};
function fixture(){
 const results=[];
 for(const city of ['moscow','spb','riga','us']){
  results.push({node:city,protocol:'AnyConnect',variants:['shadow','certificate'].map(variant=>({...common,node:city,protocol:'AnyConnect',variant,...city==='riga'&&variant==='shadow'?{status:'failed',error:'connect_timeout',connectMs:undefined,dns:false}: {}}))});
  results.push({...common,node:city,protocol:'IKEv2',variant:'ike',transport:'IKEv2/IPsec'});
  results.push({node:city,protocol:'WireGuard',variants:['wg','wg_standard'].map(variant=>({...common,node:city,protocol:'WireGuard',variant,transport:'WireGuard UDP',profileMtu:1380,tunMtu:undefined,...city==='riga'&&variant==='wg'?{status:'failed',error:'download_failed',dns:null,downloadBytes:undefined,uploadBytes:undefined,downloadMbps:undefined,uploadMbps:undefined}: {}}))});
 }
 return {state:'finished',total:12,finishedAt:'2026-12-26T20:18:21Z',results};
}
async function setup(browser,options={}){
 const context=await browser.newContext({viewport:{width:1100,height:1000},...options});
 const page=await context.newPage(),errors=[];let report=fixture(),emptyNext=false;const requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(()=>localStorage.setItem('tolfLanguage','ru'));
 await page.route('https://api.tolf.is/**',async route=>{
  const request=route.request(),url=new URL(request.url());
  const headers={'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};
  if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
  let value;
  if(url.pathname==='/admin/me')value={isAdmin:true,features:{sessions:true}};
  else if(url.pathname==='/admin/sessions')value={nodes:['moscow','spb','riga','us'].map(node=>({node,status:'ok',sessions:[]})),vpnDiagnostics:report};
  else if(url.pathname==='/admin/vpn-diagnostics'){
   const source=request.method()==='POST'?request.postDataJSON().source:url.searchParams.get('source')||'london';requests.push({source,method:request.method()});
   if(source==='moscow'){const m=fixture();m.source='moscow';m.results[0].variants[0]={...m.results[0].variants[0],status:'failed',error:'connect_failed'};return route.fulfill({contentType:'application/json',headers,body:JSON.stringify(m)});}
   if(request.method()==='POST')report={...fixture(),state:emptyNext?'queued':'running',results:emptyNext?[]:fixture().results};
   value=report;
  }else if(url.pathname==='/admin/vpn-status')value={users:[],nodes:[],period:'24h'};
  else value={users:[],events:[],total:0};
  await route.fulfill({contentType:'application/json',headers,body:JSON.stringify(value)});
 });
 await page.route('https://vpn.tolf.is/**',async route=>{
  const name=new URL(route.request().url()).pathname;
  const file=path.join(root,name==='/admin/'?'admin/index.html':name.slice(1));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return route.fulfill({status:404,body:''});
  await route.fulfill({contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(file)});
 });
 await page.goto('https://vpn.tolf.is/admin/');
 await page.locator('[data-tab="sessions"]').click();
 await page.locator('.vpn-probe-dot').first().waitFor();
 return {context,page,errors,requests,setReport:value=>report=value,setEmptyNext:value=>emptyNext=value};
}
(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try{
  const app=await setup(browser),{page,errors}=app;
  const dots=page.locator('.vpn-probe-dot'),panel=page.locator('#vpn-probe-details');
  assert.equal(await dots.count(),20);
  assert.equal(await page.locator('.vpn-probe-dot.is-failed').count(),2);
  assert.equal(await page.locator('.vpn-probe-matrix tbody td').evaluateAll(cells=>cells.every(c=>c.textContent.trim()==='')),true);
  const wg=page.locator('[data-probe-key="riga:wg"]');
  await wg.hover();await panel.waitFor({state:'visible'});
  assert.match(await panel.innerText(),/Рига.*WireGuard с обфускацией/s);
  assert.match(await panel.innerText(),/Не удалось скачать данные/);
  assert.match(await panel.innerText(),/1380/);
  await wg.click();await page.mouse.move(10,10);await page.waitForTimeout(220);
  assert.equal(await panel.isVisible(),true);
  await page.keyboard.press('Escape');assert.equal(await panel.isVisible(),false);
  assert.equal(await wg.evaluate(el=>document.activeElement===el),true);
  await page.locator('[data-probe-key="riga:certificate"]').hover();
  assert.match(await panel.innerText(),/Cisco/);assert.match(await panel.innerText(),/DTLS/);
  assert.match(await panel.innerText(),/256 KiB/);assert.match(await panel.innerText(),/64 KiB/);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Проверить VPN',exact:true}).click();
  await page.locator('[data-probe-key="riga:shadow"]').click();
  const updated=fixture();updated.results.find(r=>r.node==='riga'&&r.protocol==='AnyConnect').variants[0]={...common,node:'riga',protocol:'AnyConnect',variant:'shadow',retryRecovered:true,attempts:[{status:'failed',error:'connect_timeout',finishedAt:'2026-12-26T20:16:00Z'},{...common}]};
  app.setReport(updated);
  await page.waitForFunction(()=>document.querySelector('[data-probe-key="riga:shadow"]').classList.contains('is-ok'));
  assert.equal(await panel.isVisible(),true);
  assert.match(await panel.innerText(),/Работает/);
  assert.match(await panel.innerText(),/Первоначальная ошибка не повторилась/);
  assert.match(await panel.innerText(),/Попытка 1.*Ошибка.*Тайм-аут подключения/s);
  assert.match(await panel.innerText(),/Попытка 2.*Работает/s);
  await panel.getByRole('button',{name:'Закрыть',exact:true}).click();
  assert.equal(await panel.isVisible(),false);
  app.setEmptyNext(true);await page.getByRole('button',{name:'Проверить VPN',exact:true}).click();
  assert.equal(await dots.count(),0);assert.equal(await page.locator('.vpn-probe-matrix tbody td').count(),20);
  app.setReport(fixture());await dots.first().waitFor();
  // Server-provided diagnostics must remain literal text, including unknown errors.
  const malicious=fixture();malicious.state='running';
  malicious.results[0].variants[0].transport='<img src=x onerror=alert(1)>';
  app.setEmptyNext(false);await page.getByRole('button',{name:'Проверить VPN',exact:true}).click();app.setReport(malicious);
  await page.waitForTimeout(3200);await page.locator('[data-probe-key="moscow:shadow"]').click();
  assert.equal(await panel.locator('img,script').count(),0);assert.match(await panel.innerText(),/<img src=x/);
  await page.keyboard.press('Escape');
  await page.selectOption('#vpn-probe-source','moscow');
  await page.waitForFunction(()=>document.querySelector('[data-probe-key="moscow:shadow"]')?.classList.contains('is-failed'));
  assert.match(await page.locator('.vpn-probe-local').innerText(),/не подтверждает доступность/);
  await page.locator('[data-probe-key="moscow:shadow"]').click();
  assert.match(await panel.innerText(),/Проверять из.*Москва/s);
  assert.match(await panel.innerText(),/не подтверждает доступность/);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Проверить VPN',exact:true}).click();
  assert.ok(app.requests.some(r=>r.method==='POST'&&r.source==='moscow'));
  await page.selectOption('#vpn-probe-source','london');
  await page.waitForFunction(()=>document.querySelector('#vpn-probe-source').value==='london');
  assert.equal(await page.locator('.vpn-probe-local').count(),0);
  assert.deepEqual(errors,[]);
  fs.mkdirSync(path.join(root,'screenshots'),{recursive:true});
  await page.locator('#vpn-diagnostics').screenshot({path:path.join(root,'screenshots/vpn-matrix-desktop.png')});
  await app.context.close();
  const touch=await setup(browser,{hasTouch:true,viewport:{width:768,height:1024}});
  const tp=touch.page,td=tp.locator('#vpn-probe-details');
  await tp.locator('[data-probe-key="riga:wg"]').tap();assert.equal(await td.isVisible(),true);
  assert.match(await td.innerText(),/Не удалось скачать данные/);
  const bounds=await td.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=768);
  await td.getByRole('button',{name:'Закрыть',exact:true}).tap();assert.equal(await td.isVisible(),false);
  await tp.locator('[data-probe-key="riga:shadow"]').tap();await tp.locator('h1').tap();assert.equal(await td.isVisible(),false);
  await tp.locator('#vpn-diagnostics').screenshot({path:path.join(root,'screenshots/vpn-matrix-ipad.png')});
  await tp.setViewportSize({width:390,height:844});
  assert.equal(await tp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  const wrap=tp.locator('.vpn-probe-matrix').locator('..');
  await wrap.evaluate(el=>el.scrollLeft=el.scrollWidth);
  await tp.locator('[data-probe-key="riga:wg_standard"]').tap();assert.equal(await td.isVisible(),true);
  const mobileBounds=await td.boundingBox();assert.ok(mobileBounds.x>=0&&mobileBounds.x+mobileBounds.width<=390);
  assert.deepEqual(touch.errors,[]);
  await touch.context.close();
  console.log('PASS 20 independent statuses, hover, touch, keyboard dismissal, polling, pending cells, literal details, iPad and phone layout');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
