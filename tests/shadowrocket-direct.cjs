const assert=require('node:assert/strict');
const fixture=require('./ios-manual-clients.cjs');
async function open(options={}) {
  const f=await fixture({existing:true,...options});
  f.d.documentElement.lang='ru';f.q('manualSetupLink').click();await f.settle();
  f.w.tolfIosManual.select('shadowrocket');await f.settle();return f;
}
function check(f,id,value) {f.q(id).checked=value;f.q(id).dispatchEvent(new f.w.Event('change',{bubbles:true}));}
async function download(f) {
  f.q('srPassword').value='Test_only_2026_Secret';check(f,'srInstalled',true);
  f.q('srConfigForm').dispatchEvent(new f.w.Event('submit',{cancelable:true}));await f.settle();
  assert(!f.q('srReady').hidden&&!f.q('srDirectSummary').hidden);
  f.q('srShareConfig').click();return f.files.at(-1).text();
}
const ids=['srDirectRu','srDirectLv','srDirectUs','srDirectOther'];
const codes=['RU','LV','US','OTHER'];
const selected=f=>codes.filter((_,i)=>f.q(ids[i]).checked);
async function useAccount(f,userId){
  f.w.dispatchEvent(new f.w.CustomEvent('tolf:account-state',{detail:{authenticated:true,userId}}));
  await f.settle();
}
(async()=>{
  const f=await open({country:'LV'});
  assert.equal(f.q('srKeepCountries'),null);
  const fieldset=f.q('srDirectSettings'),help=f.q('srAdditionalInfo');
  assert.equal(fieldset.querySelectorAll('input').length,4);
  assert.equal(fieldset.querySelectorAll('small,[title]').length,0);
  assert.deepEqual(ids.map(id=>f.q(id).closest('label').textContent),[
    'Российские сайты напрямую','Латвийские сайты напрямую',
    'Американские сайты напрямую','Все остальные сайты напрямую'
  ]);
  assert.equal(fieldset.querySelectorAll('details').length,1);
  assert.equal(help.open,false);
  assert.equal(help.querySelector('summary').textContent,'Как работает маршрутизация?');
  for(const name of ['.ru','.su','.рф','RU-1','RU-2','RU-3','Москву','Санкт-Петербург','.lv','Ригу','.gov','.mil','Нью-Йорк','GeoIP'])
    assert(help.textContent.includes(name),name);
  assert(!f.calls.some(c=>c.path==='/client-country'));
  assert.deepEqual(selected(f),[]);
  for(let mask=0;mask<16;mask++){
    ids.forEach((id,i)=>check(f,id,Boolean(mask&(1<<i))));
    const countries=codes.filter((_,i)=>mask&(1<<i));
    assert.deepEqual(selected(f),countries);
    const config=await download(f);
    const policy=(bit,route)=>mask&bit?'DIRECT':route;
    const ru=policy(1,'Moscow_First'),us=policy(4,'TOLF_New_York');
    assert(config.includes('RULE-SET,https://files.tolf.is/SR/US.list,'+us+'\n'));
    for(const suffix of ['ru','su','xn--p1ai'])assert(config.includes('DOMAIN-SUFFIX,'+suffix+','+ru+'\n'));
    for(const i of [1,2,3])assert(config.includes('/RU-'+i+'.txt,'+ru+'\n'));
    assert(config.includes('DOMAIN-SUFFIX,lv,'+policy(2,'TOLF_Riga')+'\nGEOIP,US,'+us+'\nFINAL,'+policy(8,'TOLF_Riga')+'\n'));
    assert(f.q('srManualInstructions').contains(f.q('srDirectSummary')));
    assert.deepEqual(JSON.parse(f.w.localStorage.getItem('tolfShadowrocketDirect:v2:account-one')),{version:2,countries});
    f.q('srBack').click();await f.settle();
    assert.deepEqual(selected(f),countries);
  }
  await useAccount(f,'account-two');assert.deepEqual(selected(f),[]);
  await useAccount(f,'account-one');assert.deepEqual(selected(f),codes);
  f.dom.window.close();
  for(const [options,expected] of [
    [{directPreferences:['RU']},['RU']],
    [{directPreferences:['RU','LV'],legacyEnabled:false},[]],
    [{directPreferences:['US']},[]],
    [{directPreferences:['RU'],directV2:[]},[]],
    [{directV2:['US','OTHER']},['US','OTHER']],
    [{directV2:['INVALID','RU']},[]]
  ]){
    const session=await open(options);
    assert.deepEqual(selected(session),expected);
    session.dom.window.close();
  }
  const device=await open({pilot:true,deviceState:'active'});
  assert(device.q('srDevices').contains(device.q('srAdditionalInfo')));
  assert.equal(device.q('srDevices').querySelectorAll('p.sr-note').length,0);
  check(device,'srDirectOther',true);
  for(const [lang,heading,route] of [['en','How does routing work?','New York'],['lv','Kā darbojas maršrutēšana?','Ņujorku']]){
    device.d.documentElement.lang=lang;await device.settle();
    assert.equal(device.q('srAdditionalInfo').querySelector('summary').textContent,heading);
    assert(device.q('srAdditionalInfo').textContent.includes(route));
    assert.deepEqual(selected(device),['OTHER']);
  }
  device.dom.window.close();
  const blocked=await open({storageUnavailable:true});
  check(blocked,'srDirectUs',true);
  await useAccount(blocked,'account-two');assert.deepEqual(selected(blocked),[]);
  await useAccount(blocked,'account-one');assert.deepEqual(selected(blocked),['US']);
  blocked.dom.window.close();
  console.log('PASS: all 16 selections in the form, one translated routing disclosure, account isolation, migration and unavailable storage');
})().catch(error=>{console.error(error);process.exit(1);});
