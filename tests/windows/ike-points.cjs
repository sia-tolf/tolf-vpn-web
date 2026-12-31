const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict');
const tick=()=>new Promise(r=>setTimeout(r,25));
(async()=>{
 for(const lang of ['ru','en','lv']){
  const w=new JSDOM(fs.readFileSync('my-vpn/index.html','utf8'),{url:'https://vpn.tolf.is/',runScripts:'outside-only'}).window;
  try{
   const d=w.document,get=id=>d.getElementById(id);
   const modes={riga:['sr','ru'],moscow:['','sr','ru','lv'],spb:['auto','ru','lv','yt'],us:['auto','ru','lv','yt']};
   const devices=[],calls=[];
   Object.assign(w,{currentLanguage:lang,currentPlatform:'windows',lastVpnState:{},vpnBusy:false,t:k=>k,
    setVpnBusy:b=>w.vpnBusy=b,LOCAL_ID_OPTIONS:Object.fromEntries(Object.entries(modes).map(([k,v])=>[k,Object.fromEntries(v.map(x=>[x,x||'default']))])),
    apiRequest:async (path,options)=>{
     if(path.endsWith('capabilities'))return {version:'1.0',servers:Object.keys(modes),routingModes:modes,certificatePackages:true,multipleEntryPoints:true};
     if(options.method==='GET')return {devices};
     const body=JSON.parse(options.body);calls.push(body);
     const device={id:'one',server:'riga',name:body.name,state:'active',points:body.points,authentication:'certificate'};
     devices.push(device);
     return {device,profileUrl:'https://api.tolf.is/windows/p/test'};
    }});
   w.eval(fs.readFileSync('js/windows.js','utf8'));
   await tick();
   get('windowsAddButton').click();
   const boxes=[...d.querySelectorAll('#windowsPoints input')];
   assert.equal(boxes.length,4);assert(boxes.every(b=>b.checked));
   for(const box of boxes)box.click();
   assert(get('windowsCreateButton').disabled);
   boxes[0].click();boxes[3].click();
   const select=d.querySelectorAll('#windowsPoints select')[3];
   select.value='lv';select.dispatchEvent(new w.Event('change'));
   get('windowsDeviceName').value='Test PC';get('windowsCreateButton').click();
   await tick();
   assert.equal(calls.length,1);assert.deepEqual(calls[0].points,{riga:'sr',us:'lv'});
   assert.equal(d.querySelectorAll('.windows-device-delete').length,1);
   assert.equal(d.querySelector('button.windows-device-open').textContent,({ru:'Загрузить PPKG',en:'Download PPKG',lv:'Lejupielādēt PPKG'})[lang]);
   assert.equal(d.querySelectorAll('.windows-link-row,.windows-link-create').length,0);
   assert.deepEqual([...d.querySelectorAll('.windows-route-summary th[scope=col]')].map(n=>n.textContent),
     {ru:['Серверы','Маршрутизация'],en:['Servers','Routing'],lv:['Serveri','Maršrutēšana']}[lang]);
   assert.equal(d.querySelectorAll('.windows-route-summary tbody tr').length,2);
   console.log(lang,'manual IKEv2 PASS');
  }finally{w.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
