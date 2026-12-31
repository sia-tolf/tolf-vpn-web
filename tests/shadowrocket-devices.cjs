const assert=require('node:assert/strict');
const fixture=require('./ios-manual-clients.cjs');
(async()=>{
 for(const pilot of [false,true]){
  const f=await fixture({existing:true,pilot}),{w,d,q}=f;
  let pendingPoll,advanceClock,clockTime=1000000;
  if(pilot){
   Object.defineProperty(d,'hidden',{value:false,configurable:true});
   w.eval(require('node:fs').readFileSync('js/operation-progress.js','utf8'));
   w.Date.now=()=>clockTime;
   w.setInterval=(fn,ms)=>{assert.equal(ms,1000);advanceClock=fn;return 71;};
   w.clearInterval=id=>{if(id===71)advanceClock=null;};
   const schedule=w.setTimeout;
   w.setTimeout=(fn,ms=0,...args)=>{
    if(ms===6500){pendingPoll=fn;return 0;}
    return ms>=6000?0:schedule(fn,ms,...args);
   };
  }
  try{
   d.documentElement.lang='ru';q('manualSetupLink').click();await f.settle();
   w.tolfIosManual.select('shadowrocket');await f.settle();
   assert.equal(q('srDevices').hidden,!pilot);
   assert.equal(q('srLegacy').open,!pilot);
   assert.equal(q('srConfigPanel').hidden,pilot);
   if(pilot){
    assert.match(q('srDevices').textContent,/Создать доступ/);
    assert.equal(d.querySelectorAll('#srDirectSettings').length,1);
    assert(q('srDevices').contains(q('srDirectSettings')));
    assert.equal(q('srLegacy').hidden,true);
    q('srLegacy').open=true;
    assert(!q('srLegacy').contains(q('srDirectRu')));
    assert(!q('srLegacy').contains(q('srDirectLv')));
    assert(!q('srKeepCountries').checked);
    q('srKeepCountries').click();q('srDirectRu').click();
    q('srLegacy').open=false;
    const input=q('srDevices').querySelector('form input');
    input.value='iPad';input.dispatchEvent(new w.Event('input'));
    const login=q('srDevices').querySelectorAll('form input')[1];
    assert(login.readOnly);
    assert.equal(login.value,'existing-user.ipad');
    login.value='custom.tablet';login.dispatchEvent(new w.Event('input'));
    q('srDevices').querySelector('form button').click();
    await f.settle();
    const clock=()=>q('tolfOperation').querySelector('span');
    const dialog=q('tolfOperation');
    assert(dialog.querySelector('.tolf-wait-ring'));
    assert.equal(q('srDevices').querySelector('input[type=file]'),null);
    assert.equal(q('srDevices').querySelector('.sr-d-clock'),null);
    assert.equal(clock().textContent,'00:00');
    clockTime+=4000;advanceClock();
    await f.settle();
    assert.equal(clock().textContent,'00:04');
    clockTime+=57000;advanceClock();
    assert.equal(clock().textContent,'01:01');
    assert.equal(q('srDevices').querySelector('h4').textContent,'Test Owner · iPad');
    const card=q('srDevices').querySelector('article');
    input.value='draft';input.dispatchEvent(new w.Event('input'));
    input.focus();input.setSelectionRange(2,2);
    const changes=[];
    const observer=new w.MutationObserver(records=>changes.push(...records));
    observer.observe(q('srDevices'),{subtree:true,childList:true,attributes:true,characterData:true});
    await pendingPoll();await f.settle();
    observer.disconnect();
    assert.equal(q('tolfOperation'),dialog);
    assert.equal(changes.length,0);
    assert.equal(clock().textContent,'01:01');
    assert.equal(d.activeElement,input);
    assert.equal(input.selectionStart,2);
    assert.equal(input.value,'draft');
    assert(q('srDirectRu').checked);
    const details=card.querySelector('.sr-d-credentials');
    assert.equal(card.lastElementChild,details);
    assert.equal(details.open,false);
    assert.equal(details.firstElementChild.textContent,'Показать реквизиты подключения');
    assert.equal(q('srDevices').querySelector(':scope > button'),null);
    assert.equal(card.querySelector('input'),null);
    details.open=true;await new Promise(r=>setTimeout(r,15));
    assert.equal(details.querySelectorAll('input').length,2);
    assert.equal(details.querySelector('input').value,'existing-user.ipad');
    assert.equal(details.querySelector('input[type=password]').value.length,16);
    assert.equal(details.querySelectorAll('button[data-icon=copy]').length,2);
    details.querySelector('[data-icon=show]').click();
    assert.equal(details.querySelectorAll('input[type=text]').length,2);
    details.querySelector('[data-icon=hide]').click();
    assert(details.querySelector('input[type=password]'));
    assert.equal(q('srDevices').querySelector('a'),null);
    details.open=false;await new Promise(r=>setTimeout(r,15));
    assert.equal(card.querySelector('input'),null);
    assert.equal(q('srPassword').value,'');
    assert(!JSON.stringify(w.localStorage).includes('Aa12'.repeat(4)));
    w.dispatchEvent(new w.CustomEvent('tolf:account-state',{detail:{authenticated:false}}));await f.settle();
    assert.equal(q('srDevices').childElementCount,0);
    assert.equal(advanceClock,null);
    assert.equal(q('tolfOperation'),null);
    assert(q('srLegacy').contains(q('srDirectSettings')));
   }
  }finally{await f.settle();w.close();}
 }
 const f=await fixture({existing:false,pilot:true}),{w,d,q}=f;
 try{
  d.documentElement.lang='ru';q('manualSetupLink').click();await f.settle();
  w.tolfIosManual.select('shadowrocket');await f.settle();
  assert(q('srDevices').hidden&&!q('srLegacy').hidden&&q('srLegacy').open);
  assert(!q('srAccountForm').hidden);
  assert.match(q('srAccountForm').textContent,/Зарегистрируйте логин TOLF/);
  assert(!f.calls.some(c=>c.path==='/oc/shadowrocket/devices'));
  q('srNewUsername').value='Test-User';
  q('srNewPassword').value=q('srRepeatPassword').value='Test_only_2026';
  q('srAccountForm').dispatchEvent(new w.Event('submit',{cancelable:true}));await f.settle();
  assert(q('srLegacy').hidden&&q('srAccountForm').hidden&&!q('srDevices').hidden);
  assert.equal(q('srNewPassword').value+q('srRepeatPassword').value+q('srPassword').value,'');
  assert.equal(f.calls.filter(c=>c.path==='/password/set').length,1);
  assert(!f.calls.some(c=>c.path==='/password/register'||c.path==='/password/verify'));
  const [device,login]=q('srDevices').querySelectorAll('form input');
  assert(login.readOnly);assert.equal(login.value,'test-user');
  for(const [label,suffix] of [['iPhone','iphone'],['iPad','ipad'],['Мой планшет','moy-planshet'],['Rīgas tālrunis','rigas-talrunis']]){
   device.value=label;device.dispatchEvent(new w.Event('input'));
   assert.equal(login.value,'test-user.'+suffix);
  }
  assert(!f.calls.some(c=>c.body?.action==='create'));
 }finally{w.close();}
 console.log('PASS registration and automatic device usernames');
 console.log('PASS integrated pilot, legacy account, independent credentials, pending, logout cleanup');
})().catch(err=>{console.error(err.message.slice(0,120));process.exitCode=1;});
