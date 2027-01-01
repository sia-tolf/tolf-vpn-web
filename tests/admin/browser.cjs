const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1100,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const id='12345678-1234-1234-1234-123456789abc';let role=true,moscowError=false,disconnected=false,disconnectPosts=0,accessState='active',accessPosts=0;
 await page.route('https://api.tolf.is/admin/**',r=>{
   const url=new URL(r.request().url());let body;
   if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST'}});
   if(url.pathname.endsWith('/me'))body={isAdmin:role,number:1,features:{sessions:true,testDisconnect:true,testAccess:true}};
   else if(!role)return r.fulfill({status:403,contentType:'application/json',body:'{}'});
   else if(url.pathname==='/admin/test-access'){
    if(r.request().method()==='POST'){accessPosts++;accessState=JSON.parse(r.request().postData()).action==='suspend'?'suspended':'active';}
    body={status:'ok',accountNumber:26,state:accessState,revision:accessState==='active'?'a'.repeat(32):'b'.repeat(32)};
   }
   else if(url.pathname==='/admin/disconnect/prepare')body={ticket:'A'.repeat(43),accountNumber:26,node:'moscow',id:5448};
   else if(url.pathname==='/admin/disconnect'){disconnectPosts++;disconnected=true;body={status:'ok',reconnected:false};}
   else if(url.pathname==='/admin/sessions')body={nodes:[{node:'riga',status:'ok',observedAt:'2026-09-14T14:44:07Z',sessions:[]},moscowError?{node:'moscow',status:'error'}:{node:'moscow',status:'ok',observedAt:'2026-09-14T14:44:07Z',sessions:[{id:5441,identity:'user_windows',account:{accountId:id,number:1},remoteHost:'192.0.2.1',virtualAddresses:['10.10.10.104'],establishedSeconds:518,bytesIn:1024,bytesOut:2048,state:'ESTABLISHED'},...disconnected?[]:[{id:5448,identity:'user_0888048cac6e44d28aed9857aa31e9ed',account:{accountId:'0888048c-ac6e-44d2-8aed-9857aa31e9ed',number:26},remoteHost:'192.0.2.26',virtualAddresses:['10.10.10.105'],establishedSeconds:518,bytesIn:1024,bytesOut:2048,state:'ESTABLISHED'}]]}]};
   else if(url.pathname==='/admin/users')body={users:[{id,number:1,createdAt:'2026-09-14T00:00:00Z',access:[{username:'test_user',server:'riga'}],windowsDevices:1,passkeys:1,isAdmin:true,protected:false}],total:1};
   else if(url.pathname==='/admin/users/'+id)body={id,number:1,passkeyNames:['iPad <script>'],devices:[{name:'Office <script>',username:'test_user',server:'riga',state:'active'}]};
   else if(url.pathname==='/admin/registry')body={records:[{number:2,username:'manual_user',accountId:null,provisioned:1,source:'manual'}],total:1};
   else body={events:[]};
   return r.fulfill({contentType:'application/json',headers:{'Access-Control-Allow-Origin':'https://vpn.tolf.is','Access-Control-Allow-Credentials':'true'},body:JSON.stringify(body)});
 });
 await page.route('https://vpn.tolf.is/**',r=>{const p=new URL(r.request().url()).pathname;const file=p==='/admin/'?'admin/index.html':p.slice(1);if(!fs.existsSync(path.join(root,file)))return r.fulfill({status:404,body:''});return r.fulfill({contentType:file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'text/html',body:fs.readFileSync(path.join(root,file),'utf8')});});
 await page.goto('https://vpn.tolf.is/admin/');
 await page.getByRole('button',{name:'Русский',exact:true}).click();
 await page.getByRole('button',{name:'Подробнее',exact:true}).click();
 await page.getByText('Office <script>',{exact:true}).waitFor();
 assert.equal(await page.locator('#detailContent script').count(),0);
 await page.screenshot({path:'/tmp/tolf-admin-preview.png',fullPage:true});
 await page.getByRole('button',{name:'VPN-сеансы',exact:true}).click();
 await page.getByRole('cell',{name:/^user_windows/}).waitFor();
 await page.locator('[data-node=riga]').getByText('На момент проверки сеансов нет.',{exact:true}).waitFor();
 assert.equal(await page.locator('[data-node=moscow] tbody tr').count(),2);
 await page.screenshot({path:'/tmp/tolf-admin-sessions.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await page.screenshot({path:'/tmp/tolf-admin-sessions-mobile.png',fullPage:true});
 await page.setViewportSize({width:1100,height:900});
 assert.equal(await page.getByRole('button',{name:'Отключить Test',exact:true}).count(),1);
 page.once('dialog',dialog=>dialog.dismiss());
 await page.getByRole('button',{name:'Отключить Test',exact:true}).click();
 await page.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Отключить Test').disabled);
 assert.equal(disconnectPosts,0);
 await page.screenshot({path:'/tmp/tolf-admin-test-control.png',fullPage:true});
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Отключить Test',exact:true}).click();
 await page.getByText('Сеанс Test отключён.',{exact:true}).waitFor();
 assert.equal(disconnectPosts,1);
 assert.equal(await page.getByRole('button',{name:'Отключить Test',exact:true}).count(),0);
 await page.getByRole('button',{name:'Приостановить доступ',exact:true}).waitFor();
 page.once('dialog',dialog=>dialog.dismiss());
 await page.getByRole('button',{name:'Приостановить доступ',exact:true}).click();
 assert.equal(accessPosts,0);
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Приостановить доступ',exact:true}).click();
 await page.getByText('Приостановлен на Риге и Москве',{exact:true}).waitFor();
 assert.equal(accessPosts,1);
 await page.screenshot({path:'/tmp/tolf-admin-test-access.png',fullPage:true});
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Возобновить доступ',exact:true}).click();
 await page.getByText('Разрешён на Риге и Москве',{exact:true}).waitFor();
 assert.equal(accessPosts,2);
 moscowError=true;
 await page.getByRole('button',{name:'Обновить',exact:true}).click();
 await page.locator('[data-node=moscow]').getByText('Не удалось опросить узел. Количество сеансов неизвестно.',{exact:true}).waitFor();
 assert.equal(await page.locator('[data-node=moscow] table').count(),0);
 await page.getByRole('button',{name:'Реестр VPN',exact:true}).click();
 await page.getByText('manual_user',{exact:true}).waitFor();
 role=false;await page.getByRole('button',{name:'Обновить',exact:true}).click();
 await page.getByText(/Номер вашего личного кабинета: 1/).waitFor();
 assert.equal(await page.locator('#workspace').isVisible(),false);
 assert.equal(await page.locator('#results tr').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS admin inventory, device details, literal rendering and role revocation');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
