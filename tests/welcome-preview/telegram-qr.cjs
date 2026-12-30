const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright'),jsQR=require('jsqr'),{PNG}=require('pngjs');
(async()=>{
 const browser=await chromium.launch({headless:true,...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
 try{
  const page=await browser.newPage({viewport:{width:320,height:320},deviceScaleFactor:1});
  for(const [mode,start] of [['signup','site'],['signin','login']]){
   const file=path.resolve(__dirname,'../../welcome-preview/assets/telegram-'+mode+'-qr.svg');
   const encoded=fs.readFileSync(file).toString('base64');
   await page.setContent('<img width="176" height="176" src="data:image/svg+xml;base64,'+encoded+'">');
   await page.locator('img').evaluate(image=>image.decode());
   const png=PNG.sync.read(await page.locator('img').screenshot());
   const decoded=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);
   assert(decoded,'QR can be decoded at its displayed size: '+mode);
   assert.equal(decoded.data,'https://t.me/tolfVPNbot?start='+start);
  }
  console.log('PASS Telegram QR: both locally generated SVG codes decode to the exact live bot links at the displayed size.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
