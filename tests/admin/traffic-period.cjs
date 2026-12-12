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
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.host==='api.tolf.is'){
    const me=url.pathname.endsWith('/me');
    if(!me)periods.push(url.searchParams.get('period'));
    return route.fulfill({headers:{'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'},json:me?{isAdmin:true}:{users:[]}});
   }
   const file=path.resolve(__dirname,'../..',url.pathname.slice(1));
   if(!file.startsWith(path.resolve(__dirname,'../..')+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort();
   return route.fulfill({path:file});
  });
  await page.goto('https://vpn.tolf.is/admin/index.html');
  const group=page.locator('.traffic-period-switch');
  const buttons=group.locator('button');
  await group.waitFor();
  assert.equal(periods[0],'24h');
  for(const lang of ['ru','lv','en']){
   await page.locator('[data-lang="'+lang+'"]').first().click();
   await group.waitFor();
   assert.equal(await buttons.count(),3);
   for(const width of [320,375,700,768,1100]){
    await page.setViewportSize({width,height:800});
    const sizes=await buttons.evaluateAll(items=>items.map(b=>({w:b.getBoundingClientRect().width,y:b.getBoundingClientRect().top,fit:b.scrollWidth<=b.clientWidth})));
    assert(sizes.every(b=>b.fit&&Math.abs(b.w-sizes[0].w)<0.1&&b.y===sizes[0].y),JSON.stringify({lang,width,sizes}));
   }
   for(const [i,key] of ['30d','7d','24h'].entries()){
    await buttons.nth(i).click();
    await group.waitFor();
    assert.equal(periods.at(-1),key);
    assert.equal(await group.locator('[aria-pressed=true]').count(),1);
    assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true');
   }
   console.log(engine.name(),lang,'PASS');
  }
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(err=>{console.error(err);process.exitCode=1});
