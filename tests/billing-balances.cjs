const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
 for(const lang of ['ru','lv','en']){
  const page=await browser.newPage();
  let active=true;
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.host==='vpn.tolf.is'){
    const file=path.resolve('.','.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
    return file.startsWith(process.cwd()+'/')&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
   }
   const trialPackage=active?{balanceBytes:1e9,paidBalanceBytes:200e9}:null;
   return route.fulfill({json:{trialPackage,bonusBalanceBytes:active?5e9:0},headers:{'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'}});
  });
  for(active of [true,false]){
   await page.goto('https://vpn.tolf.is/billing/?lang='+lang);
   await page.waitForSelector(active?'.trial-balance:not(:empty)':'#selectTrial',{timeout:3000});
   assert.equal(await page.locator('.referral-balance').isVisible(),active);
   if(active)assert.match(await page.locator('.referral-balance').innerText(),/5[.,]000/);
   for(const width of [980,761,760,375]){
    await page.setViewportSize({width,height:900});
    const [a,b]=await page.locator('.traffic-balances>.billing-card').evaluateAll(cards=>cards.map(c=>{
     const {x,y,width,height}=c.getBoundingClientRect();
     return {x,y,width,height,overflow:c.scrollWidth-c.clientWidth};
    }));
    assert(a.width>0 && a.overflow<=1 && b.overflow<=1);
    assert.equal(a.width,b.width);
    if(width>760){
     assert.equal(a.y,b.y);assert.equal(a.height,b.height);assert.equal(b.x-a.x-a.width,16);
    }else assert(b.y>=a.y+a.height);
   }
  }
  console.log(lang,'OK');await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
