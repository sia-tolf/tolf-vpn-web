const assert=require('node:assert/strict');
require('../js/shadowrocket-config.js');
const config=globalThis.TolfShadowrocketConfig;
const content=config.build('test-user','Test_only-2026!@');
assert.equal((content.match(/ = openconnect,/g)||[]).length,4);
assert.match(content,/TOLF_Moscow = openconnect, oc\.tolf\.is, 4443, user=test-user, password=Test_only-2026!@, udp=1/);
assert.match(content,/TOLF_New_York = openconnect, oc-us\.tolf\.is, 4443/);
assert.match(content,/TOLF_Saint_Petersburg = openconnect, oc-spb\.tolf\.is, 4443, user=test-user, password=Test_only-2026!@, udp=1/);
assert(!content.includes('oc-us-moscow.tolf.is'));
assert.match(content,/dns-server = 10\.254\.0\.53#proxy/);
assert(content.includes('[Proxy Group]'));
assert.match(content,/FINAL,TOLF/);
const groups = content.split('[Proxy Group]\n')[1].split('\n\n')[0].split('\n');
const check = 'url=https://captive.apple.com/hotspot-detect.html, interval=60, timeout=8';
assert.deepEqual(groups, ['Moscow_First = fallback, TOLF_Moscow, TOLF_Saint_Petersburg, '+check,
  'TOLF = select, TOLF_Riga, TOLF_New_York, select=0']);
const rules=content.split('[Rule]\n')[1].split('\n\n')[0].split('\n');
assert.deepEqual(rules.slice(-2),['GEOIP,US,TOLF_New_York','FINAL,TOLF_Riga']);
const usSet='RULE-SET,https://files.tolf.is/SR/US.list,TOLF_New_York';
assert.deepEqual(rules.filter(l=>l.startsWith('RULE-SET,')),[usSet]);
assert(!rules.some(l=>l.startsWith('DOMAIN-SUFFIX,')&&l.endsWith(',TOLF_New_York')));
assert(Buffer.byteLength(content,'utf8')<4096);
for(const d of ['google.com','bbc.com','zoom.us','us','bank','insurance','citi.com','apple.com'])assert(!rules.some(l=>l.includes(','+d+',')));
assert(content.includes('IP-CIDR,10.254.0.53/32,TOLF_Riga,no-resolve'));
assert(content.includes('dns-server = 10.254.0.53#proxy=TOLF_Riga'));
assert(content.includes('fallback-dns-server = 10.254.0.53#proxy=TOLF_Riga'));
assert(content.indexOf('10.254.0.53/32,TOLF')<content.indexOf('10.0.0.0/8,DIRECT'));
assert.match(content,/DOMAIN-SUFFIX,tolf\.is,DIRECT/);
for(const value of ['pass, udp=0',' leading-space','trailing-space ','with space','with"quote','with\\slash','with#comment','password\n[Rule]\nFINAL,DIRECT']) {
  assert.equal(config.supportsPassword(value),false);
  assert.throws(()=>config.build('test-user',value));
  const fallback=config.build('test-user',value,true);
  assert(!fallback.includes(value));
  assert.equal((fallback.match(/password=, udp=1/g)||[]).length,4);
}
assert.throws(()=>config.build('injected,invalid','Test_only-2026!@'));
const credentials=config.credentialsText('test-user','Test_only-2026!@');
assert(credentials.includes('https://vpn.tolf.is/auth/'));
assert(credentials.includes('test-user')&&credentials.includes('Test_only-2026!@'));
console.log('PASS: four endpoints, direct New York, GeoIP fallback to Riga, own DNS, direct public service domains, credential injection prevention and explicit manual fallback');

for(let mask=0;mask<16;mask++) {
 const countries=['RU','LV','US','OTHER'].filter((_,bit)=>mask&(1<<bit));
 const output=config.build('test-user','Test_only-2026!@',false,countries);
 const policy=mask&1?'DIRECT':'Moscow_First';
 const lv=mask&2?'DIRECT':'TOLF_Riga';
 const us=mask&4?'DIRECT':'TOLF_New_York';
 const other=mask&8?'DIRECT':'TOLF_Riga';
 const list='RULE-SET,https://files.tolf.is/SR/US.list,'+us;
 const sets=[1,2,3].map(i=>'DOMAIN-SET,https://files.tolf.is/SR/RU-'+i+'.txt,'+policy);
 const suffixes=['ru','su','xn--p1ai'].map(tld=>'DOMAIN-SUFFIX,'+tld+','+policy);
 const lines=output.split('\n');
 assert.deepEqual(lines.filter(x=>x.startsWith('DOMAIN-SET,')),sets);
 assert.deepEqual(lines.filter(x=>/^DOMAIN-SUFFIX,(ru|su|xn--p1ai),/.test(x)),suffixes);
 assert.equal(lines.filter(x=>x==='Moscow_First = fallback, TOLF_Moscow, TOLF_Saint_Petersburg, '+check).length,policy==='DIRECT'?0:1);
 const order=['[Proxy]','# TOLF-PROXY BEGIN v1','# TOLF-PROXY END v1','[Proxy Group]','[Rule]',
   'IP-CIDR,10.254.0.53/32,TOLF_Riga,no-resolve','# TOLF-LAN BEGIN v1','# TOLF-LAN END v1',
   'DOMAIN-SUFFIX,lan,DIRECT','IP-CIDR,192.168.0.0/16,DIRECT,no-resolve',list,...suffixes,...sets,'DOMAIN-SUFFIX,lv,'+lv,'GEOIP,US,'+us,'FINAL,'+other,'[Host]'];
 let previous=-1;
 for(const row of order) {
  assert.equal(lines.filter(l=>l===row).length,1);
  assert(lines.indexOf(row)>previous,row);
  previous=lines.indexOf(row);
 }
 for(const type of ['PROXY','LAN'])
  assert.equal(lines.indexOf('# TOLF-'+type+' BEGIN v1')+1,lines.indexOf('# TOLF-'+type+' END v1'));
 assert.deepEqual(lines.filter(x=>/^(RULE-SET,|DOMAIN-SUFFIX,lv,|GEOIP,|FINAL,)/.test(x)),
   [list,'DOMAIN-SUFFIX,lv,'+lv,'GEOIP,US,'+us,'FINAL,'+other]);
 assert(Buffer.byteLength(output)<4096);
 assert.match(output,/dns-direct-system = true/);
 assert(output.indexOf('10.254.0.53/32,TOLF')<output.indexOf('10.0.0.0\/8,DIRECT'));
}
assert.equal(new URL('https://пример.рф').hostname.split('.').pop(),'xn--p1ai');
for(const bad of [null,'RU',['CA'],['US','US'],['other'],['RU\nFINAL,DIRECT']])assert.throws(()=>config.build('test-user','Test_only-2026!@',false,bad));
const manualDirect=config.build('test-user','unsafe,password',true,['RU','LV']);
assert(!manualDirect.includes('unsafe,password'));assert(manualDirect.includes('DOMAIN-SUFFIX,lv,DIRECT'));
console.log('PASS: 16 independent routing combinations, canonical Cyrillic TLD, rule priority, DNS via Riga, no duplicate rules and country input validation');
