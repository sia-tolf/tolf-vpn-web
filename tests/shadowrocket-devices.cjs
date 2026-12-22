const assert=require('node:assert/strict');
const fixture=require('./ios-manual-clients.cjs');
(async()=>{
 for(const pilot of [false,true]){
  const f=await fixture({existing:true,pilot}),{w,d,q}=f;
   if(pilot){const schedule=w.setTimeout;w.setTimeout=(fn,ms=0,...args)=>ms>=6000?0:schedule(fn,ms,...args);}
  try{
   d.documentElement.lang='ru';q('manualSetupLink').click();await f.settle();
   w.tolfIosManual.select('shadowrocket');await f.settle();
   assert.equal(q('srDevices').hidden,!pilot);
   assert.equal(q('srLegacy').open,!pilot);
   assert.equal(q('srConfigPanel').hidden,false);
   if(pilot){
    assert.match(q('srDevices').textContent,/Создать доступ/);
    const input=q('srDevices').querySelector('form input');
    input.value='iPad';input.dispatchEvent(new w.Event('input'));
    q('srDevices').querySelector('form button').click();await f.settle();
    assert.equal(q('srDevices').querySelector('h4').textContent,'Test Owner · iPad');
    const card=q('srDevices').querySelector('article');
    const details=card.querySelector('.sr-d-credentials');
    assert.equal(card.lastElementChild,details);
    assert.equal(details.open,false);
    assert.equal(details.firstElementChild.textContent,'Показать реквизиты подключения');
    assert.equal(q('srDevices').querySelector(':scope > button'),null);
    assert.equal(card.querySelector('input'),null);
    details.open=true;await new Promise(r=>setTimeout(r,15));
    assert.equal(q('srDevices').querySelector('input[type=password]').value.length,32);
    assert.equal(q('srDevices').querySelector('a'),null);
    details.open=false;await new Promise(r=>setTimeout(r,15));
    assert.equal(card.querySelector('input'),null);
    assert.equal(q('srPassword').value,'');
    assert(!JSON.stringify(w.localStorage).includes('A'.repeat(32)));
    w.dispatchEvent(new w.CustomEvent('tolf:account-state',{detail:{authenticated:false}}));await f.settle();
    assert.equal(q('srDevices').childElementCount,0);
   }
  }finally{await f.settle();w.close();}
 }
 console.log('PASS integrated pilot, legacy account, independent credentials, pending, logout cleanup');
})().catch(err=>{console.error(err.message.slice(0,120));process.exitCode=1;});
