const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),fsp=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const root=process.cwd();
 assert(fs.existsSync(path.join(root,'.smartdns-reference/index.html')),'Check out sia-tolf/tolf-dns-web at the workflow-pinned reference before running browser comparisons');
 assert.deepEqual(fs.readFileSync(path.join(root,'.smartdns-reference/css/tolf-buttons.css')),fs.readFileSync(path.join(root,'tolf-buttons.20260917-2.css')),'The existing shared button stylesheet must be identical to Smart DNS');
 const properties=['height','minHeight','fontSize','fontWeight','lineHeight','backgroundColor','color','borderTopWidth','borderTopStyle','borderTopColor','borderRadius','paddingTop','paddingRight','paddingBottom','paddingLeft','boxShadow'];
 const appearance=async(page,selector)=>page.locator(selector).evaluate((el,keys)=>Object.fromEntries(keys.map(key=>[key,getComputedStyle(el)[key]])),properties);
 const server=http.createServer(async(req,res)=>{
  try{
   const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   const file=path.resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
   if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
   const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'}[path.extname(file)]||'application/octet-stream';
   const content=await fsp.readFile(file);res.writeHead(200,{'Content-Type':mime});res.end(content);
  }catch{res.writeHead(404).end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  for(const [width,lang,colorScheme] of [[320,'ru','light'],[375,'ru','light'],[390,'lv','light'],[1024,'en','light'],[390,'ru','dark']]){
   const context=await browser.newContext({viewport:{width,height:1000},colorScheme,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'});
   await context.addInitScript(lang=>{localStorage.setItem('tolfLanguage',lang);Object.defineProperties(navigator,{platform:{get:()=> 'iPhone'},maxTouchPoints:{get:()=>5}});},lang);
   const reference=await context.newPage();
   await reference.route('**/*',route=>{
    if(route.request().resourceType()==='script')return route.fulfill({contentType:'application/javascript',body:''});
    return new URL(route.request().url()).origin===origin?route.continue():route.abort();
   });
   await reference.goto(origin+'/.smartdns-reference/',{waitUntil:'networkidle'});
   await reference.evaluate(()=>{document.getElementById('deviceCard').classList.remove('hidden');document.getElementById('deviceForm').classList.remove('hidden');});
   const standard={active:await appearance(reference,'.platform-option.active'),inactive:await appearance(reference,'#platformOptions [data-platform="android"]'),primary:await appearance(reference,'#addDeviceButton'),secondary:await appearance(reference,'#cancelDeviceButton'),input:await appearance(reference,'#deviceName')};
   await reference.screenshot({path:'/tmp/tolf-shadowrocket-reference-'+width+'-'+colorScheme+'.png',fullPage:true});
   const page=await context.newPage(),errors=[],unknown=new Set();let login=null;
   const buttonAudit=[];
   let deviceMode=false,devices=[],routingPayload=null;
   const auditButtons=async phase=>buttonAudit.push({phase,buttons:await page.locator('#quickSetupCard').evaluate(root=>{
    const appearance=el=>{const css=getComputedStyle(el);return Object.fromEntries(['backgroundColor','borderTopColor','color','opacity','borderTopWidth','borderRadius','fontSize','fontWeight','minHeight'].map(key=>[key,css[key]]));};
    return [...root.querySelectorAll('button,a.button-link')].map(el=>{
     const disabled=el.getAttribute('disabled'),aria=el.getAttribute('aria-disabled');
     const record={id:el.id,label:el.textContent.trim().replace(/\s+/g,' '),classes:el.className,visible:Boolean(el.getClientRects().length),current:appearance(el)};
     // Presentation audit: no clicks or API calls; restore attributes immediately.
     if(el.tagName==='BUTTON')el.disabled=true;
     el.setAttribute('aria-disabled','true');record.disabled=appearance(el);
     if(disabled===null)el.removeAttribute('disabled');else el.setAttribute('disabled',disabled);
     if(aria===null)el.removeAttribute('aria-disabled');else el.setAttribute('aria-disabled',aria);
     return record;
    });
   })});
   page.on('pageerror',error=>errors.push(error.message));
   await page.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url());
    if(url.origin===origin)return route.continue();
    if(url.origin!=='https://api.tolf.is')return route.abort();
    const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Accept'};
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
    let payload={};try{payload=req.postDataJSON()||{};}catch{}let data,status=200;
    switch(url.pathname){
      case '/client-country':data={countryCode:width===390?'LV':'RU'};break;
     case '/me':data={authenticated:true,userId:'test-only-account',allowedServers:['riga','moscow','us'],vpn:{configured:true,username:'test-vpn',server:'riga'}};break;
     case '/quick-setup/capabilities':data={version:1};break;
     case '/oc/access/capabilities':data={issuance:true,ingresses:[{id:'moscow',host:'oc.tolf.is:4443'},{id:'riga',host:'oc-riga.tolf.is:443'},{id:'us',host:'oc-us-moscow.tolf.is:4443'}]};break;
     case '/oc/access/devices':data={devices:[]};break;
     case '/windows/capabilities':data={version:'1.0',servers:['riga','moscow','us'],certificatePackages:true,routingModes:{riga:['sr'],moscow:['','sr'],us:['sr']}};break;
     case '/windows/devices':data={devices:[]};break;
     case '/vpn/capabilities':data={mobileIkev2NewYork:true,servers:['riga','moscow','us']};break;
     case '/entry-point-recommendation':data={entryPoint:'moscow'};break;
     case '/password/capabilities':data={version:1,verifyAccountPassword:true,createOnly:true,shadowrocketInstall:true};break;
     case '/password/account':data={enabled:Boolean(login),username:login,shadowDevices:deviceMode};break;
     case '/oc/shadowrocket/devices':
       if(payload.action==='create'){
        devices=[{id:'sample',state:'active',revision:1,label:payload.label,username:payload.username,spb:'tolf-oc-'+'3'.repeat(32)}];
        data={device:{...devices[0],state:'pending'},password:'Test_only_2026'};
       }else if(payload.action==='link'){
        routingPayload=payload;
        data={url:'https://config.tolf.is/shadowrocket-install/'+'A'.repeat(43)+'/TOLF%20Shadowrocket.conf',expiresIn:300};
       }else data={enabled:true,devices};
       break;
     case '/password/set':assert.equal(payload.createOnly,true);login=payload.username;data={username:login};break;
     case '/password/verify':assert.equal(payload.password,'Test_only_2026');data={username:login,shadowrocketInstallUrl:'https://config.tolf.is/shadowrocket-install/'+'A'.repeat(43)+'/TOLF%20Shadowrocket.conf',shadowrocketInstallExpiresIn:300};break;
     default:unknown.add(url.pathname);status=404;data={detail:'test_endpoint_not_required'};
    }
    return route.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(data)});
   });
   async function checkClientHeights() {
    const sizes=await page.locator('#iosManualClients .ios-manual-client-head').evaluateAll(buttons=>buttons.map(button=>{
     const bounds=button.getBoundingClientRect();
     const copy=button.querySelector('.ios-manual-client-copy').getBoundingClientRect();
     return {height:bounds.height, fits:copy.top>=bounds.top && copy.bottom<=bounds.bottom};
    }));
    assert.equal(sizes.length,3);
    assert.ok(sizes.every(s=>s.height>0 && Math.abs(s.height-sizes[0].height)<1 && s.fits),
     'Client headers at '+width+'px ('+lang+'): '+JSON.stringify(sizes));
   }
   await page.goto(origin+'/my-vpn/',{waitUntil:'networkidle'});
   await page.waitForFunction(()=>window.tolfSetupMode&&window.tolfAccountState?.authenticated);
   assert.deepEqual(await appearance(page,'#manualSetupLink'),standard.inactive,'Outlined mode must match Smart DNS');
   assert.equal(await page.locator('#vpnProtocolDropdown').isVisible(),false,'No global protocol before mode selection');
   await page.screenshot({path:'/tmp/tolf-shadowrocket-start-'+width+'-'+colorScheme+'.png',fullPage:true});
   await page.locator('#manualSetupLink').click();
   await page.waitForFunction(()=>document.body.classList.contains('ios-manual-setup'));
   assert.equal(await page.locator('#vpnProtocolDropdown').isVisible(),false,'iOS manual uses client-specific protocols');
   await checkClientHeights();
   await page.screenshot({path:'/tmp/tolf-shadowrocket-choices-'+width+'-'+colorScheme+'.png',fullPage:true});
   await page.locator('#quickSetupLink').click();
   await page.locator('#quickModePanel').waitFor({state:'visible'});
   assert.equal(await page.locator('#vpnProtocolDropdown').isVisible(),true,'Can return to quick mode before selecting a protocol');
   assert.equal(await page.locator('#quickStartLink').getAttribute('aria-disabled'),'true');
   await page.screenshot({path:'/tmp/tolf-shadowrocket-quick-disabled-'+width+'-'+colorScheme+'.png',fullPage:true});
   await auditButtons('quick-setup');
   await page.locator('#vpnProtocolDropdown .vpn-dropdown-button').click();await page.locator('#vpnProtocolDropdown [data-value="ikev2"]').click();
   assert.equal(await page.locator('#quickStartLink').getAttribute('aria-disabled'),'false');
   await page.mouse.move(0,0);
   assert.deepEqual(await appearance(page,'#quickSetupLink'),standard.active,'Selected mode must match Smart DNS');
   assert.deepEqual(await appearance(page,'#quickStartLink'),standard.primary,'Primary action must match Smart DNS');
   assert.deepEqual(await appearance(page,'#vpnProtocolDropdown .vpn-dropdown-button'),standard.input,'Protocol field must match the Smart DNS field');
   await page.screenshot({path:'/tmp/tolf-shadowrocket-quick-'+width+'-'+colorScheme+'.png',fullPage:true});
   await page.locator('#manualSetupLink').click();
   const order=await page.locator('[data-ios-client]').evaluateAll(elements=>elements.map(el=>el.dataset.iosClient));assert.deepEqual(order,['native','cisco','shadowrocket']);
   assert.equal(await page.locator('#iosManualClients .ios-manual-client-symbol').count(),3);
   for(const [client,expected,other] of [['native','ikev2','anyconnect'],['cisco','anyconnect','ikev2']]){
    await page.locator('[data-ios-client-select="'+client+'"]').click();
    await checkClientHeights();
    if(client==='cisco')await page.screenshot({path:'/tmp/tolf-shadowrocket-cisco-install-'+width+'-'+colorScheme+'.png',fullPage:true});
    await auditButtons('ios-'+client);
    await page.locator('#quickSetupLink').click();await page.locator('#vpnProtocolDropdown .vpn-dropdown-button').click();await page.locator('#vpnProtocolDropdown [data-value="'+other+'"]').click();
    await page.locator('#manualSetupLink').click();assert.equal(await page.evaluate(()=>window.getVpnTransport()),expected);
    assert.equal(await page.locator('#iosManualBody-'+client).isVisible(),true);
    await page.locator('#quickSetupLink').click();assert.equal(await page.evaluate(()=>window.getVpnTransport()),other);
    await page.locator('#manualSetupLink').click();
   }
   await page.locator('[data-ios-client-select="shadowrocket"]').click();
   await checkClientHeights();
   await page.locator('#srNewUsername').waitFor({state:'visible'});
   assert.deepEqual(await appearance(page,'#srNewUsername'),standard.input,'Account field must match Smart DNS');
   await reference.locator('#deviceName').focus();await page.locator('#srNewUsername').focus();
   assert.deepEqual(await appearance(page,'#srNewUsername'),await appearance(reference,'#deviceName'),'Focused field must match Smart DNS');
   assert.deepEqual(await appearance(page,'#srAccountForm button[type="submit"]'),standard.primary,'Account action must match Smart DNS');
   assert.deepEqual(await appearance(page,'#srGenerate'),standard.secondary,'Secondary action must match Smart DNS');
   await page.screenshot({path:'/tmp/tolf-shadowrocket-manual-'+width+'-'+colorScheme+'.png',fullPage:true});
   await auditButtons('shadowrocket-account');
   await page.locator('#srNewUsername').fill('test-user');await page.locator('#srNewPassword').fill('Test_only_2026');await page.locator('#srRepeatPassword').fill('Test_only_2026');
   await page.locator('#srAccountForm button[type="submit"]').click();await page.locator('#srSavedCredentials').waitFor({state:'visible'});
   assert.equal(await page.locator('#srPassword').inputValue(),'Test_only_2026');
   await page.screenshot({path:'/tmp/tolf-shadowrocket-pending-'+width+'-'+colorScheme+'.png',fullPage:true});
   await page.locator('#srPasswordToggle').click();
   await page.screenshot({path:'/tmp/tolf-shadowrocket-password-visible-'+width+'-'+colorScheme+'.png',fullPage:true});
   await page.locator('#srPasswordToggle').click();
   await auditButtons('shadowrocket-settings');
   const checkRouting=async()=>{
    assert.equal(await page.locator('#srKeepCountries,#srDirectSettings small').count(),0);
    const boxes=page.locator('#srDirectSettings input[type=checkbox]');
    assert.equal(await boxes.count(),4);
    for(const box of await boxes.all()){
     assert(await box.isVisible());
     assert.equal(await box.isChecked(),false);
    }
    assert.equal(await page.locator('#srAdditionalInfo').evaluate(el=>el.open),false);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   };
   await checkRouting();
   assert.equal(await page.locator('#srLinkHelp').isVisible(),false);
   assert.equal(await page.locator('#srDirectHelp').isVisible(),false);
   await page.locator('#srAdditionalInfo summary').click();
   assert.equal(await page.locator('#srDirectHelp').isVisible(),true);
   assert.equal(await page.locator('#srLinkHelp').isVisible(),true);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await page.locator('#srLinkStorage').isVisible(),true);
   await page.locator('#srAdditionalInfo summary').click();
   assert.equal(await page.locator('#srLinkStorage').isVisible(),false);
   await page.locator('#srDirectRu').check();await page.locator('#srDirectLv').check();
   await page.locator('#srInstalled').check();
   await page.screenshot({path:'/tmp/tolf-shadowrocket-prepare-'+width+'-'+colorScheme+'.png',fullPage:true});
   await page.locator('#srPrepare').click();await page.locator('#srReady').waitFor({state:'visible'});
   assert.equal(await page.locator('#srDownloadConfig').count(),0);
   const installRect=await page.locator('#srInstallLink').boundingBox();
   const downloadRect=await page.locator('#srShareConfig').boundingBox();
   assert(installRect&&downloadRect&&Math.abs(installRect.width-downloadRect.width)<1&&Math.abs(installRect.y-downloadRect.y)<1,
     'Install and Download must have equal widths and be on the same row');
   assert.equal(await page.locator('#srManualInstructions').evaluate(el=>el.open),false);
   await page.locator('#srManualInstructions summary').click();
   assert.equal(await page.locator('#srInstructions').isVisible(),true);
   await page.locator('#srManualInstructions summary').click();
   assert.equal(await page.locator('#srInstructions').isVisible(),false);
   await page.evaluate(()=>Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false}));
   await page.screenshot({path:'/tmp/tolf-shadowrocket-ready-'+width+'-'+colorScheme+'.png',fullPage:true});
   await auditButtons('shadowrocket-file');
   const overflow=await page.evaluate(()=>({width:innerWidth,content:document.documentElement.scrollWidth}));assert(overflow.content<=overflow.width,JSON.stringify(overflow));
   await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{
    window.srShared=[navigator.userActivation.isActive,Object.keys(data),data.files.length,data.files[0] instanceof File,data.files[0].name];
   }}));
   await page.locator('#srShareConfig').click();
   assert.deepEqual(await page.evaluate(()=>window.srShared),[true,['files'],1,true,'TOLF Shadowrocket.conf']);
   await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:undefined}));
   page.once('dialog',dialog=>dialog.accept());
   const downloadPromise=page.waitForEvent('download');await page.locator('#srShareConfig').click();const download=await downloadPromise;
   assert.equal(download.suggestedFilename(),'TOLF Shadowrocket.conf');const content=fs.readFileSync(await download.path(),'utf8');assert.equal((content.match(/password=Test_only_2026/g)||[]).length,4);
   assert(content.includes('RULE-SET,https://files.tolf.is/SR/US.list,TOLF_New_York\nDOMAIN-SUFFIX,ru,DIRECT'));
   assert(!content.includes('chase.com'));
   for(const suffix of ['ru','su','xn--p1ai','lv']) {
    const rule='DOMAIN-SUFFIX,'+suffix+',DIRECT';assert(content.includes(rule));assert(content.indexOf(rule)<content.indexOf('GEOIP,US,TOLF_New_York'));assert(content.includes('FINAL,TOLF_Riga'));
   }
   if(width===1024||width===320){
    deviceMode=true;
    await page.evaluate(()=>localStorage.removeItem('tolfShadowrocketDirect:v2:test-only-account'));
    const oldPath=width===1024?'editor.html':'';
    await page.goto(origin+'/shadowrocket-preview/'+oldPath+'?lang=ru&v=4#google.com');
    await page.waitForURL(/client=shadowrocket/);
    await page.locator('#srDevices form input').first().waitFor({state:'visible',timeout:8500});
    assert.equal(new URL(page.url()).pathname,'/my-vpn/');
    await checkRouting();
    assert.equal(await page.locator('#srDevices > p:visible').count(),0);
    await page.locator('#srAdditionalInfo summary').press('Enter');
    assert(await page.locator('#srDevices #srDevicePrivate').isVisible());
    assert.match(await page.locator('#srAdditionalInfo').innerText(),/GeoIP/);
    await page.locator('#srAdditionalInfo summary').press('Space');
    assert.equal(await page.locator('#srDevicePrivate').isVisible(),false);
    assert.equal(await page.locator('#demo,#workspace').count(),0);
    await page.locator('#srDevices form input').first().fill('iPad');
    await page.locator('#srDevices form button').click();
    await page.locator('#srDevices article a[href^="shadowrocket:"]').waitFor({state:'visible',timeout:8500});
    assert.equal(routingPayload.routingVersion,2);
    assert(!('keepCountries' in routingPayload));
    assert.deepEqual(routingPayload.directCountries,[]);
    await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:undefined}));
    page.once('dialog',dialog=>dialog.accept());
    const dl=page.waitForEvent('download',{timeout:8500});
    await page.locator('#srDevices article .sr-actions:not(.sr-d-manage) button.secondary').click();
    const out=fs.readFileSync(await (await dl).path(),'utf8');
    assert.match(out,/oc-us\.tolf\.is, 4443/);
    assert(out.includes('RULE-SET,https://files.tolf.is/SR/US.list,TOLF_New_York\nDOMAIN-SUFFIX,ru,Moscow_First'));
    assert(out.includes('DOMAIN-SUFFIX,lv,TOLF_Riga\nGEOIP,US,TOLF_New_York\nFINAL,TOLF_Riga'));
    assert(Buffer.byteLength(out)<4096);
    assert(out.includes('Moscow_First = fallback,')&&out.includes('/RU-1.txt,Moscow_First'));
    assert.equal(out.split('user=tolf-oc-'+'3'.repeat(32)+',').length,2);
    await page.locator('#srDirectUs').check();await page.locator('#srDirectOther').check();
    assert.equal(await page.locator('#srDevices article a[href^="shadowrocket:"]').count(),0);
    await page.locator('#srDevices article .sr-actions:not(.sr-d-manage) button.primary').click();
    await page.locator('#srDevices article a[href^="shadowrocket:"]').waitFor({state:'visible',timeout:8500});
    assert.equal(routingPayload.routingVersion,2);
    assert.deepEqual(routingPayload.directCountries,['US','OTHER']);
    page.once('dialog',dialog=>dialog.accept());
    const changedDownload=page.waitForEvent('download',{timeout:8500});
    await page.locator('#srDevices article .sr-actions:not(.sr-d-manage) button.secondary').click();
    const changed=fs.readFileSync(await (await changedDownload).path(),'utf8');
    assert(changed.includes('RULE-SET,https://files.tolf.is/SR/US.list,DIRECT\nDOMAIN-SUFFIX,ru,Moscow_First'));
    assert(changed.includes('DOMAIN-SUFFIX,lv,TOLF_Riga\nGEOIP,US,DIRECT\nFINAL,DIRECT'));
   }
   for(const platform of ['Android','Windows']){
    await page.locator('#platform'+platform).click();
    assert.equal(await page.locator('#iosManualClients').isVisible(),false);
    assert.equal(await page.locator('#manualProtocolField #vpnProtocolDropdown').isVisible(),platform==='Windows');
    await page.locator('#quickSetupLink').click();assert.equal(await page.locator('#quickModePanel #vpnProtocolDropdown').isVisible(),true);
    await page.screenshot({path:'/tmp/tolf-shadowrocket-quick-'+platform+'-'+width+'-'+colorScheme+'.png',fullPage:true});
    await page.locator('#manualSetupLink').click();assert.equal(await page.locator('#manualProtocolField #vpnProtocolDropdown').isVisible(),platform==='Windows');
    if(platform==='Android'){
     const cards=page.locator('#androidManualClients .ios-manual-client-head');
     assert.deepEqual(await cards.locator('strong').allTextContents(),['strongSwan VPN Client','Cisco Secure Client']);
     assert(await cards.last().isEnabled());await cards.first().click();
     assert(await page.locator('#iosManualBody-native #iosManualShared').isVisible());
     await cards.nth(1).click();
     assert(await page.locator('#androidManualClients #iosManualShared').isVisible());
    }
    await auditButtons(platform+'-manual');
   }
   const rejected=new Set(['rgb(204, 213, 226)','rgb(53, 79, 110)','rgb(82, 100, 125)','rgb(177, 192, 209)']);
   const unapproved=buttonAudit.flatMap(({phase,buttons})=>buttons.flatMap(button=>['current','disabled'].flatMap(state=>['backgroundColor','borderTopColor'].filter(key=>rejected.has(button[state][key])).map(key=>({phase,id:button.id,label:button.label,state,key,color:button[state][key]})))));
   fs.writeFileSync('/tmp/tolf-shadowrocket-buttons-'+width+'-'+colorScheme+'.json',JSON.stringify({width,lang,colorScheme,unapproved,phases:buttonAudit},null,2));
   console.log(JSON.stringify({audit:'My VPN buttons',width,colorScheme,phases:buttonAudit.length,checks:buttonAudit.reduce((sum,phase)=>sum+phase.buttons.length*2,0),unapproved:unapproved.length}));
   assert.deepEqual(errors,[],'Runtime errors; mocked optional endpoints: '+[...unknown].join(','));await context.close();
  }
  console.log('PASS: actual page scripts, controls compared with Smart DNS, independent mode switching, scoped protocols, client order, local downloads, Android/Windows, RU/LV/EN and light/dark at 320/390/1024px');
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exit(1);});
