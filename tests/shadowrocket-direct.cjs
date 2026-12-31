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
function assertRuRoute(content,route) {
  const lines=content.split('\n');
  for(const suffix of ['ru','su','xn--p1ai'])assert.deepEqual(
    lines.filter(line=>line.startsWith('DOMAIN-SUFFIX,'+suffix+',')),['DOMAIN-SUFFIX,'+suffix+','+route]);
  assert.deepEqual(lines.filter(line=>line.startsWith('DOMAIN-SET,')),
    [1,2,3].map(i=>'DOMAIN-SET,https://files.tolf.is/SR/RU-'+i+'.txt,'+route));
  assert(lines.includes('FINAL,TOLF_Riga'));assert(lines.includes('GEOIP,US,TOLF_New_York'));
}
(async()=>{
  for(const country of ['RU','LV','US',null]) {
    const f=await open({country});
    assert(!f.q('srKeepCountries').checked&&f.q('srRegionOptions').hidden);
    assert.match(f.q('srAutoRoute').textContent,/Нью-Йорк.*Ригу/);
    const test=await download(f);
    assert(!test.includes('Moscow_First')&&!test.includes('RU-1.txt'));
    assert(test.includes('GEOIP,US,TOLF_New_York\nFINAL,TOLF_Riga'));
    f.q('srBack').click();
    check(f,'srKeepCountries',true);
    assert.equal(f.q('srDirectRuRecommended').hidden,country!=='RU');
    assert.equal(f.q('srDirectLvRecommended').hidden,country!=='LV');
    assert.equal(f.q('srDirectHint').hidden,!['RU','LV'].includes(country));
    assert.equal(f.q('srDirectRu').checked,false,'A recommendation is not consent');
    assert.equal(f.q('srDirectLv').checked,false,'No country is automatically bypassed');
    f.dom.window.close();
  }
  const f=await open({country:'LV',directPreferences:['RU']});
  assert(f.q('srDirectRu').checked&&!f.q('srDirectLv').checked,'Saved preference beats a changed IP suggestion');
  assert(!f.q('srKeepCountries').checked,'Old preferences cannot silently enable regional routes');
  check(f,'srKeepCountries',true);check(f,'srDirectLv',true);
  const stored=f.w.localStorage.getItem('tolfShadowrocketDirect:v1:account-one');
  assert.deepEqual(JSON.parse(stored),{version:1,countries:['RU','LV'],keepCountries:true});
  const content=await download(f);
  assertRuRoute(content,'DIRECT');
  assert(content.includes('DOMAIN-SUFFIX,lv,DIRECT'));
  assert.match(f.q('srDirectRu').closest('label').textContent,/Российские сайты напрямую.*RU-1.*RU-2.*RU-3.*флажок снят.*Москву.*Санкт-Петербург/);
  assert.equal(f.q('srDirectSummary').textContent,'Напрямую без VPN · .ru, .su, .рф, RU-1, RU-2, RU-3, .lv');
  assert(!stored.includes('Secret')&&!stored.includes('existing-user'),'Persistence contains only non-secret country choices');
  f.w.dispatchEvent(new f.w.CustomEvent('tolf:account-state',{detail:{authenticated:true,userId:'account-two'}}));await f.settle();
  assert(!f.q('srDirectRu').checked&&!f.q('srDirectLv').checked,'Another account does not inherit consent');
  f.w.dispatchEvent(new f.w.CustomEvent('tolf:account-state',{detail:{authenticated:true,userId:'account-one'}}));await f.settle();
  assert(f.q('srDirectRu').checked&&f.q('srDirectLv').checked,'Returning to an account restores its selection');
  f.d.documentElement.lang='lv';await f.settle();
  assert.equal(f.q('srDirectLvRecommended').textContent,'Ieteicams');
  f.dom.window.close();
  for(const lv of [false,true]) {
    const off=await open({country:'RU',directPreferences:lv?['LV']:[]});
    assert(!off.q('srDirectRu').checked,'Saved RU opt-out survives a Russian IP suggestion');
    assert(off.q('srDirectSummary').hidden);
    check(off,'srKeepCountries',true);
    const config=await download(off);
    assertRuRoute(config,'Moscow_First');
    assert.equal(config.includes('DOMAIN-SUFFIX,lv,DIRECT'),lv);
    assert.match(off.q('srDirectSummary').textContent,/Через Москву.*Санкт-Петербурге.*RU-1, RU-2, RU-3/);
    assert.equal(off.q('srDirectSummary').textContent.includes('Напрямую без VPN · .lv'),lv);
    off.dom.window.close();
  }
  const device=await open({pilot:true,deviceState:'active'});
  assert(device.q('srDevices').contains(device.q('srDirectSettings')));
  assert.equal(device.q('srDirectSettings').querySelectorAll('input,select').length,3);
  check(device,'srKeepCountries',true);
  for(const [lang,pattern] of [['en',/directly.*unchecked.*Moscow.*Saint Petersburg/],['lv',/tieši.*nav atzīmēta.*Maskavu.*Sanktpēterburgā/]]) {
    device.d.documentElement.lang=lang;await device.settle();
    assert.match(device.q('srDirectRu').closest('label').textContent,pattern);
  }
  device.dom.window.close();
  const blocked=await open({country:'RU',storageUnavailable:true});
  check(blocked,'srDirectRu',true);
  blocked.w.dispatchEvent(new blocked.w.CustomEvent('tolf:account-state',{detail:{authenticated:true,userId:'account-two'}}));await blocked.settle();
  blocked.w.dispatchEvent(new blocked.w.CustomEvent('tolf:account-state',{detail:{authenticated:true,userId:'account-one'}}));await blocked.settle();
  assert(blocked.q('srDirectRu').checked,'Storage failure keeps the in-page choice usable');blocked.dom.window.close();
  const late=await fixture({existing:true});let resolveCountry;
  const original=late.w.apiRequest;
  late.w.apiRequest=(path,...args)=>path==='/client-country'?new Promise(resolve=>{resolveCountry=resolve;}):original(path,...args);
  late.q('manualSetupLink').click();await late.settle();late.w.tolfIosManual.select('shadowrocket');await late.settle();
  check(late,'srDirectRu',true);resolveCountry({countryCode:'LV'});await late.settle();
  assert(late.q('srDirectRu').checked&&!late.q('srDirectLv').checked,'A delayed country hint cannot overwrite a manual selection');
  late.dom.window.close();
  console.log('PASS: RU direct and Moscow fallback, independent LV choice, translated controls, account isolation, storage failure and async country races');
})().catch(error=>{console.error(error);process.exit(1);});
