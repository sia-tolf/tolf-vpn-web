const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const settle=()=>new Promise(setImmediate);
async function test(lang){
 const {window:w}=new JSDOM(fs.readFileSync('admin/index.html','utf8'),{
  url:'https://vpn.tolf.is/admin/?tab=users&trial=only',runScripts:'outside-only'});
 w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.localStorage.setItem('tolfLanguage',lang);
 const find=s=>w.document.querySelector(s);
 const visible=()=>Array.from(w.document.querySelectorAll('.traffic-user-row:not([hidden])'),r=>r.trafficUser.number);
 const amount=()=>find('.traffic-list-total strong').textContent;
 let reports=0;
 let saved;
 w.fetch=async (url,options)=>{
  const {pathname,searchParams:p}=new URL(url);
  function payload(){
   if(pathname==='/admin/me')return {isAdmin:true};
   if(pathname==='/admin/traffic-policy/users/2'){saved=JSON.parse(options.body);return {status:'ok'};}
   if(pathname==='/admin/traffic-policy')return {users:[{number:2,revision:1,usedBytes:0,periodEnd:'2027-01-01',
    freeVpnApplication:{state:'applied'},policy:saved?.policy||{downloadMbps:8,quotaBytes:1e9,periodTimezone:'UTC',exceededAction:'warn'}}]};
   if(pathname==='/admin/vpn-status'){
    reports++;
    return {users:['Alpha','Бета','Beta'].map((nickname,i)=>({userId:'id'+i,number:i+1,nickname,
     traffic:{totalBytes:[5,0,p.get('period')==='7d'?4:2][i]*1e9}}))};
   }
   if(pathname==='/admin/users'){
    const ids=p.get('trial')==='only'?['id1','id2']:['PC','2'].includes(p.get('q'))?['id1']:[];
    return {users:ids.map(id=>({id})),total:ids.length};
   }
   if(pathname==='/admin/users/id1')return {id:'id1',number:2,passkeys:3,passkeyNames:['key'],isAdmin:true,
    protected:true,access:[{username:'vpn-test',server:'riga'}],devices:[],windowsDevices:0,
    createdAt:'2026-10-12',trialRegistration:{registeredAt:'2026-10-12',hasPaidTraffic:true}};
   throw Error(pathname);
  }
  return {ok:true,json:async()=>payload()};
 };
 w.eval(fs.readFileSync('admin/admin-1.3.js','utf8'));
 await settle();
 assert(!find('[data-tab="users"]'));
 assert.deepEqual(visible(),[3,2]);
 assert.match(amount(),/^2[.,]000/);
 const search=async q=>{
  find('#search').value=q;
  find('#searchForm').dispatchEvent(new w.Event('submit',{cancelable:true}));
  await settle();
 };
 await search('Alpha');assert.deepEqual(visible(),[]);
 for(const q of ['БЕТА','#2','PC']){
  await search(q);assert.deepEqual(visible(),[2]);assert.equal(amount(),'—');
 }
 find('.traffic-user-row:not([hidden])').click();await settle();
 const identity=find('#identityFields').textContent;
 for(const value of ['key','2026','vpn-test','3'])assert(identity.includes(value),identity);
 assert(find('.admin-trial-badge'));
 const field=k=>find('[name='+k+']');
 field('freeVpn').click();
 for(const [k,v] of Object.entries({downloadMbps:'50',uploadMbps:'50',maxConnections:'10',quotaGB:''}))assert.equal(field(k).value,v);
 field('freeVpn').click();assert.equal(field('downloadMbps').value,'8');assert.equal(field('quotaGB').value,'1');
 field('freeVpn').click();field('downloadMbps').value='100';field('uploadMbps').value='5';field('maxConnections').value='3';
 find('.admin-policy-form button[type=submit]').click();await settle();
 assert.equal(saved.policy.downloadMbps,100);assert.equal(saved.policy.uploadMbps,5);
 assert.equal(saved.policy.maxConnections,3);assert.equal(saved.policy.freeVpn,true);assert.equal(saved.policy.quotaBytes,null);
 assert.equal(field('downloadMbps').value,'100');
 find('#closeDetail').click();
 await search('');
 assert.equal(reports,1);
 find('[data-period="7d"]').click();await settle();
 assert.match(amount(),/^4[.,]000/);
 const kind=find('#accountKindFilter');
 kind.value='all';kind.dispatchEvent(new w.Event('change'));await settle();
 assert.deepEqual(visible(),[1,3]);assert.match(amount(),/^9[.,]000/);
 find('.traffic-zero-filter input').click();assert.deepEqual(visible(),[1,3,2]);
 find('[data-tab="traffic"]').click();await settle();
 assert(!find('#searchForm').hidden);assert.deepEqual(visible(),[1,3,2]);
 w.close();
}
Promise.all(['ru','lv','en'].map(test)).then(()=>console.log('Traffic accounts passed'));
