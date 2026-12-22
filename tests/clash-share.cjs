const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    for (const [lang, width, label] of [['en',1024,'Download YAML'],['ru',375,'Скачать YAML'],['lv',390,'Lejupielādēt YAML']]) {
      const page = await browser.newPage({viewport:{width,height:960}});
      const errors = [], downloads = [], dialogs = [];
      page.setDefaultTimeout(5000);
      page.on('pageerror', e => errors.push(e.message));
      page.on('download', d => downloads.push(d.suggestedFilename()));
      let accept = false;
      page.on('dialog', d => {
        dialogs.push(d.type());
        return accept ? d.accept() : d.dismiss();
      });
      await page.route('**/*', route => route.fulfill({contentType:'text/html',
        body:'<html lang="'+lang+'"><body><div id="vpnCard"><div class="card-content"></div></div></body></html>'}));
      await page.goto('https://clash.test/');
      await page.evaluate(() => {
        window.currentPlatform='ios';
        window.tolfAccountState={authenticated:true};
        window.API=location.origin;
        window.testState={requests:0, shares:[],mode:'success'};
        const s=window.testState;
        let device=null;
        window.fetch=async url=>{
          const u=new URL(url);
          if(u.pathname.endsWith('/devices')) return Response.json({ready:true,devices:device?[device]:[]});
          if(u.pathname.endsWith('/clash-link')) return Response.json({
            id:'a'.repeat(16),slot:u.searchParams.get('slot'),ttl:300,ticket:'b'.repeat(43),
            directCountries:[],subscription:!!device
          });
          if(!u.pathname.endsWith('.yaml')) throw Error('Unexpected request');
          s.requests++;
          const slot=localStorage.getItem('tolf.wg.device.v1');
          device={id:'a'.repeat(16),created:1700000000,slot,directCountries:[],synced:true};
          if(s.mode==='error') return new Response('Error',{status:500});
          if(s.mode==='slow') await new Promise(resolve=>{s.resolve=resolve;});
          return new Response('proxies: []\n',{headers:{'Content-Type':'application/yaml'}});
        };
        navigator.canShare=()=>false;
        navigator.share=async payload=>{
          if(s.mode==='cancel') throw new DOMException('Cancel','AbortError');
          if(s.mode==='expired') throw new DOMException('Expired','NotAllowedError');
          const file=payload.files[0];
          s.shares.push([Object.keys(payload),payload.files.length,file instanceof File,file.name,await file.text()]);
        };
      });
      await page.addStyleTag({path:'css/wireguard.css'});
      await page.addScriptTag({path:'js/wireguard.js'});
      await page.locator('#wgRiga > summary').click();
      await page.locator('#wgInstalled').check();
      const button=page.locator('#wgRiga [data-w=create]');
      const ready=()=>page.waitForFunction(()=>!document.querySelector('#wgRiga [data-w=create]').disabled);
      const mode=value=>page.evaluate(v=>{testState.mode=v;},value);
      const requests=()=>page.evaluate(()=>testState.requests);
      await ready();
      assert.equal(await button.textContent(),label);
      assert.equal(await page.locator('#wgRiga .wg-copy:visible').count(),0);
      assert.equal(await page.locator('#wgRiga [data-w=install]').isVisible(),true);
      assert.equal(await requests(),0);
      await button.click();
      await page.waitForFunction(()=>testState.shares.length===1);
      assert.deepEqual(await page.evaluate(()=>testState.shares[0]),[['files'],1,true,'TOLF.yaml','proxies: []\n']);
      await mode('cancel');
      await button.click();await ready();
      assert.deepEqual(dialogs,[]);assert.deepEqual(downloads,[]);
      await mode('expired');
      await page.evaluate(()=>Object.defineProperty(navigator,'userActivation',{configurable:true,value:{isActive:false}}));
      await button.click();await ready();
      const count=await requests();
      await page.evaluate(()=>{delete navigator.userActivation;testState.mode='success';});
      await button.click();await ready();
      assert.equal(await requests(),count);
      assert.equal(await page.evaluate(()=>testState.shares.length),2);
      await mode('error');
      await button.click();await ready();
      assert.equal(await page.evaluate(()=>testState.shares.length),2);
      assert.deepEqual(dialogs,[]);assert.deepEqual(downloads,[]);
      await mode('success');
      await page.evaluate(()=>{navigator.share=undefined;});
      await button.click();await ready();
      assert.deepEqual(dialogs,['confirm']);assert.deepEqual(downloads,[]);
      accept=true;
      const [saved]=await Promise.all([page.waitForEvent('download'),button.click()]);
      assert.equal(saved.suggestedFilename(),'TOLF.yaml');
      assert.equal(fs.readFileSync(await saved.path(),'utf8'),'proxies: []\n');
      await mode('slow');
      await button.click();
      await page.waitForFunction(()=>!!testState.resolve);
      await page.evaluate(()=>{
        window.dispatchEvent(new CustomEvent('tolf:account-state',{detail:{authenticated:false}}));
        testState.resolve();
      });
      await page.evaluate(()=>new Promise(r=>setTimeout(r,25)));
      assert.deepEqual(downloads,['TOLF.yaml']);assert.deepEqual(dialogs,['confirm','confirm']);
      assert.deepEqual(errors,[]);
      console.log('PASS',lang,width,'Clash YAML share, retry, cancel, download consent and logout');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
