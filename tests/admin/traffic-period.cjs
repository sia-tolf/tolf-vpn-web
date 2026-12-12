const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
async function run(engine){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage();
  page.setDefaultTimeout(5000);
  const periods=[];
  let hold=null,fail=false;
  const headers={'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'};
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.host==='api.tolf.is'){
    if(url.pathname.endsWith('/me'))return route.fulfill({headers,json:{isAdmin:true}});
    if(url.pathname.endsWith('/traffic-policy'))return route.fulfill({headers,json:{users:[{number:1,usedBytes:0,periodEnd:Date.UTC(2026,1,1),policy:{quotaBytes:50e9,periodTimezone:'UTC',exceededAction:'warn'}}]}});
    const key=url.searchParams.get('period');
    periods.push(key);
    if(hold)await hold;
    if(fail)return route.fulfill({headers,status:500,json:{}});
    const day={ 'month':12,'30d':1,'7d':24,'24h':30 }[key];
    return route.fulfill({headers,json:{
     from:Date.UTC(2026,0,day),observedAt:Date.UTC(2026,0,31),
     users:[{number:1,nickname:key,traffic:{totalBytes:day*1e9}},{number:2,traffic:{totalBytes:0}}]
    }});
   }
   const file=path.resolve(__dirname,'../..',url.pathname.slice(1));
   if(!file.startsWith(path.resolve(__dirname,'../..')+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort();
   return route.fulfill({path:file});
  });
  await page.goto('https://vpn.tolf.is/admin/index.html');
  const periodGap=()=>page.evaluate(()=>document.querySelector('#results > p').getBoundingClientRect().top-document.querySelector('.admin-toolbar').getBoundingClientRect().bottom);
  const group=page.locator('.traffic-period-switch');
  const buttons=group.locator('button');
  await group.waitFor();
  assert.equal(periods[0],'24h');
  for(const lang of ['ru','lv','en']){
   await page.locator('[data-lang="'+lang+'"]').first().click();
   await group.waitFor();
   assert.equal(await buttons.count(),4);
   for(const width of [320,375,560,561,700,768,1100]){
    await page.setViewportSize({width,height:800});
    assert.equal(await periodGap(),10);
    const back=await page.locator('.admin-header [data-return-control]').boundingBox();
    const languages=await page.locator('.admin-languages').boundingBox();
    assert(Math.abs(back.y+back.height/2-languages.y-languages.height/2)<1 && back.x+back.width<=languages.x && languages.x+languages.width<=width,JSON.stringify({lang,width,back,languages}));
    assert.equal(await page.locator('.admin-header [data-text="subtitle"]').count(),0);
    const sizes=await buttons.evaluateAll(items=>items.map(b=>({w:b.getBoundingClientRect().width,y:b.getBoundingClientRect().top,fit:b.scrollWidth<=b.clientWidth})));
    assert(sizes.every(b=>b.fit&&Math.abs(b.w-sizes[0].w)<0.1&&b.y===sizes[0].y),JSON.stringify({lang,width,sizes}));
   }
   for(const [i,key] of ['month','30d','7d','24h'].entries()){
    const old=await page.evaluate(()=>{
     window.kept=[...document.querySelectorAll('#results > p,.admin-traffic-controls,.traffic-period-switch,.traffic-zero-filter input,.traffic-list-total strong,.traffic-table,.traffic-table thead,.traffic-table tbody')];
     return window.kept.map(n=>n.textContent);
    });
    let release;
    hold=new Promise(resolve=>{release=resolve});
    await buttons.nth(i).click();
    await page.waitForSelector('tbody[aria-busy=true]');
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.traffic-table tbody')).opacity) < .95);
    assert.equal(await periodGap(),10);
    assert.deepEqual(await page.evaluate(()=>window.kept.map(n=>n.isConnected?n.textContent:null)),old);
    hold=null;release();
    await page.waitForSelector('tbody[aria-busy=false]');
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.traffic-table tbody')).opacity) === 1);
    assert(await page.evaluate(()=>window.kept.every(n=>n.isConnected)));
    assert.notEqual(await page.locator('#results > p').first().textContent(),old[0]);
    assert.notEqual(await page.locator('.traffic-list-total strong').textContent(),old[4]);
    assert.equal(await page.locator('.traffic-nickname strong').first().textContent(),key);
    const weights=await page.locator('.traffic-user-row').first().evaluate(row=>{
     const weight=selector=>Number(getComputedStyle(row.querySelector(selector)).fontWeight);
     return ['td:last-child strong','td:last-child','td:nth-child(5)','td:last-child small'].map(weight);
    });
    assert(weights[0]>700 && weights[1]>weights[2] && weights[0]>weights[1]);
    assert.equal(weights[3],weights[2]);
    assert.equal(periods.at(-1),key);
    assert.equal(await group.locator('[aria-pressed=true]').count(),1);
    assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true');
   }
   fail=true;
   await buttons.first().click();
   await page.waitForSelector('tbody[aria-busy=false]');
   await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.traffic-table tbody')).opacity) === 1);
   assert.equal(await buttons.last().getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('.traffic-nickname strong').first().textContent(),'24h');
   assert(await page.locator('#status').isVisible());
   assert((await page.locator('#status').boundingBox()).height>1);
   fail=false;
   assert.equal(await page.locator('[data-tab="limits"]').count(),0);
   await page.locator('.traffic-user-row').first().click();
   const form=page.locator('#detail .admin-policy-form');
   await form.waitFor();
   assert.equal(await form.locator('.admin-policy-grid input[type=number]').first().inputValue(),'50');
   assert(await form.locator('button[type=submit]').isEnabled());
   assert(await form.locator('.admin-policy-actions .secondary').isVisible());
   await page.locator('#closeDetail').click();
   console.log(engine.name(),lang,'PASS');
  }
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(err=>{console.error(err);process.exitCode=1});
