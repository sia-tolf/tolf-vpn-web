'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../../shadowrocket-preview/catalog.js');
require('../../shadowrocket-preview/engine.js');
require('../../js/shadowrocket-config.js');
const api=globalThis.SRRules;
const ny='TOLF_New_York',riga='TOLF_Riga';
const match=(d,opts={},rows=[])=>api.resolve(d,rows,{country:'unknown',...opts});
const undo={remove:true};
const row=(domain,policy,exact=false)=>({domain,policy,exact});
const countries=['us','other','missing'];
const order=['DOMAIN-SUFFIX,tolf.is,DIRECT','# TOLF-US-PILOT BEGIN v2','DOMAIN-SUFFIX,gov,'+ny,
 'DOMAIN-SUFFIX,mil,'+ny,'DOMAIN-SUFFIX,chase.com,'+ny,'DOMAIN-SUFFIX,usps.com,'+ny,
 '# TOLF-US-PILOT END v2','DOMAIN-SUFFIX,ru,','/RU-3.txt,','GEOIP,US,'+ny,'FINAL,'+riga];
// Independently interpret the exported domain and country rules. The GeoIP result
// is an explicit input, as it would be in the client's routing engine.
function route(conf,name,country){
 const block=conf.split('[Rule]')[1].split('[Host]')[0].trim();
 for(const rule of block.split(/\r?\n/)){
  const [type,key,policy]=rule.split(',');
  if(type==='DOMAIN-SUFFIX'&&(name===key||name.endsWith('.'+key)))return policy;
  if(type==='DOMAIN'&&name===key)return policy;
  if(type==='DOMAIN-SET'&&SRCatalog.ru.rows[Number(key.at(-5))-1].includes(name))return policy;
  if(type==='GEOIP'&&country===key.toLowerCase())return policy;
  if(type==='FINAL')return key;
 }
 assert.fail('unrouted '+name);
}
function checkProfile(source,direct,keepCountries=false){
 const options={keepCountries};
 const conf=api.patch(source,[],options),lines=conf.split(/\r?\n/);
 assert.equal(api.patch(conf,[],options),conf);
 assert.equal(api.patch(conf,[],undo),source);
 assert.deepEqual(lines.filter(l=>/^(?:GEOIP|FINAL),/.test(l)),['GEOIP,US,'+ny,'FINAL,'+riga]);
 assert.equal(conf.includes('DOMAIN-SUFFIX,ru,'+(direct.includes('RU')?'DIRECT':'Moscow_First')),keepCountries);
 if(!keepCountries){
  const active=lines.filter(l=>!l.startsWith('#')).join('\n').split('[Proxy Group]')[1];
  assert.doesNotMatch(active,/Moscow|Petersburg|RU-[123]|,ru,|,su,|,lv,|xn--p1ai|Москва/);
  assert.ok(active.includes('TOLF = select, TOLF_Riga, TOLF_New_York, select=0'));
  assert.equal(api.patch(api.patch(conf,[],{keepCountries:true})),conf);
 }
 assert.equal(conf.includes('DOMAIN-SUFFIX,lv,DIRECT'),keepCountries&&direct.includes('LV'));
 assert.ok(!conf.includes('oc-us-moscow.tolf.is'));
 assert.ok(conf.includes('TOLF_New_York = openconnect, oc-us.tolf.is, 4443,'));
 assert.ok(conf.includes('TOLF_Riga = openconnect, oc-riga.tolf.is, 443,'));
 assert.equal(lines.filter(l=>l.endsWith('10.254.0.53#proxy=TOLF_Riga')).length,2);
 assert.ok(lines.includes('IP-CIDR,10.254.0.53/32,TOLF_Riga,no-resolve'));
 assert.ok(!lines.some(l=>/^DOMAIN-SUFFIX,(?:us|zoom\.us|google\.com|bank|insurance|com),/.test(l)));
 assert.ok(!lines.some(l=>/^(?:DOMAIN.*|FINAL|GEOIP|IP-CIDR),.*\bTOLF(?:,|$)/.test(l)));
 assert.equal(lines.filter(l=>l.endsWith(','+ny)).length,api.builtins.length+3);
 let prev=-1;
 for(const s of order.filter(s=>keepCountries||!['DOMAIN-SUFFIX,ru,','/RU-3.txt,'].includes(s))){assert.ok(conf.indexOf(s)>prev,'Wrong order '+s);prev=conf.indexOf(s)}
 for(const d of ['irs.gov','www.army.mil','chase.com','geico.com','walmart.com','www.bell.bank','bbc.com',
  'google.com','example.org','zoom.us','storage.googleapis.com','firebaseinstallations.googleapis.com','global.bank','bank.example','www.example.lv','2gis.com','mail.ru','sample.su','tolf.is']){
  for(const country of countries){
   const sim=match(d,{country,keepCountries,directRU:direct.includes('RU'),directLV:direct.includes('LV')});
   assert.equal(route(conf,d,country),sim.policy==='ru'?'Moscow_First':sim.policy,d+' '+country);
  }
 }
 const withEdits=api.patch(conf,[row('example.org',riga),row('api.example.org',ny,true)]);
 assert.equal(route(withEdits,'api.example.org','other'),ny);
 assert.equal(route(withEdits,'other.example.org','us'),riga);
 assert.equal(api.patch(withEdits,[],undo),source);
 assert.throws(()=>api.patch(source,[],undo),/noBlock/);
 assert.throws(()=>api.patch(conf.replace('END v2','END v3')),/badBlock/);
 assert.throws(()=>api.patch(conf.replace('original-routing ','original-routing x')),/badBlock/);
 assert.throws(()=>api.patch(conf.replace('oc-us.tolf.is','oc-us-moscow.tolf.is')),/badBlock/);
}
let tested=0;
for(const [i,direct] of [[],['RU'],['LV'],['RU','LV']].entries()){
 const conf=TolfShadowrocketConfig.build('srpreview','',true,direct);
 for(const keep of [false,true]){checkProfile(conf,direct,keep);tested++}
 const extra=conf.replace('# TOLF-LAN END','IP-CIDR,192.168.65.0/24,KEENETIC_RIGA,no-resolve\n# TOLF-LAN END');
 const bom='\ufeff'+extra.replaceAll('\n','\r\n');
 assert.equal(api.patch(api.patch(bom),[],undo),bom);
 const partial=conf.replace('oc-us-moscow.tolf.is','oc-us.tolf.is').replace('#proxy=TOLF','#proxy=TOLF_Riga');
 assert.equal(api.patch(api.patch(partial),[],undo),partial);
 const old=conf.replace('FINAL,TOLF','# TOLF-US-PILOT BEGIN v1\n# US-EXCEPT\nDOMAIN-SUFFIX,google.com,TOLF\nGEOIP,US,TOLF_New_York\n# TOLF-US-PILOT END v1\nFINAL,TOLF');
 assert.equal(api.patch(old),api.patch(conf));
 assert.equal(api.patch(old,[],undo),conf);
 if(process.env.SR_MOCK_DIR){
  for(const keep of [false,true]){checkProfile(fs.readFileSync(path.join(process.env.SR_MOCK_DIR,'mock-'+i+'.conf'),'utf8'),direct,keep);tested++}
 }
 for(const input of [conf.replaceAll(ny,'other'),conf.replace('[Rule]','[Rule]\n[Rule]'),conf.replace('FINAL,TOLF','FINAL,DIRECT'),conf+'\0','',
  conf.replace('oc-riga.tolf.is','oc.tolf.is'),conf.replace('oc-us-moscow.tolf.is','other.example'),
  conf.replace('FINAL,TOLF','GEOIP,US,TOLF\nFINAL,TOLF'),conf.replace('[Rule]','[Rule]\nDOMAIN-SUFFIX,google.com,TOLF'),
  conf.replace('[Rule]','[Rule]\nIP-CIDR,10.0.0.0/0,TOLF_Moscow,no-resolve')]){
  assert.throws(()=>api.patch(input),/badFile|priorUS|priorRules/);
 }
}
for(const {domain,policy,source} of api.builtins){
 assert.equal(policy,ny);
 for(const name of [domain,'shop.'+domain]){
  assert.equal(match(name,{country:'other'}).policy,ny);
  assert.equal(match(name,{country:'missing'}).source,source);
 }
}
for(const [i,rows] of SRCatalog.ru.rows.entries()){
 for(const name of rows.filter(n=>n.includes('.'))){
  assert.equal(match(name,{country:'us'}).policy,ny);
  assert.equal(match(name,{country:'other'}).policy,riga);
  const res=match(name,{country:'us',keepCountries:true});
  assert.equal(res.policy,'ru',name);
  assert.ok(res.source==='ru'||res.source==='RU-'+(i+1));
  assert.equal(match(name,{directRU:true,keepCountries:true}).policy,'DIRECT');
 }
}
for(const d of ['irs.gov','a.mil','HTTPS://USA.USPS.COM.:443/a?b','a.b.usps.com','secure.bankofamerica.com','progressive.com','statefarm.com','capitalone.com','53.com'])assert.equal(match(d,{country:'other'}).policy,ny);
for(const d of ['notusps.com','usps.com.example.org','example.org','a.gov.uk','example.lv','zoom.us','a.us','a.bank','google.com','www.google.com','bbc.com','hsbc.com','td.com','americanexpress.com','example.insurance','example.mil.test']){
 assert.equal(match(d).policy,'conditional');
 assert.equal(match(d,{country:'us'}).policy,ny);
 for(const country of ['other','missing'])assert.equal(match(d,{country}).policy,riga);
}
assert.equal(match('example.lv',{directLV:true,country:'us',keepCountries:true}).policy,'DIRECT');
for(const d of ['пример.рф','ya.ru','a.su'])assert.equal(match(d,{country:'us',keepCountries:true}).policy,'ru');
for(const d of ['x.tolf.is','office.home.arpa','test.local','printer.lan'])assert.equal(match(d,{country:'us'}).policy,'DIRECT');
const edits=[row('example.org',riga),row('api.example.org',ny,true)];
assert.equal(match('api.example.org',{},edits).policy,ny);
assert.equal(match('x.api.example.org',{},edits).policy,riga);
assert.ok(api.block(edits).includes('DOMAIN,api.example.org,TOLF_New_York\nDOMAIN-SUFFIX,example.org,TOLF_Riga'));
for(const d of ['','http://','ftp://a.org','localhost:bad','a,b.com','192.168.1.1','[::1]','*.example.com','a..com','user:x@example.com','x.org\nFINAL,DIRECT'])assert.throws(()=>api.hostname(d),/badHost/);
for(const d of ['test.ru','storage.googleapis.com','co.uk','tolf.is','a.tolf.is','test.lv','www.usps.com','geico.com','chase.com','irs.gov','www.army.mil','googleapis.com'])assert.throws(()=>api.edits([row(d,riga)]));
for(const policy of ['DIRECT','TOLF_Moscow','TOLF_Saint_Petersburg','TOLF','Moscow_First'])assert.throws(()=>api.edits([row('a.us',policy)]));
assert.throws(()=>api.edits([row('a.us',ny),row('a.us',riga)]));
console.log('OK. Tested '+tested+' profiles, '+api.builtins.length+' fixed US entries, RU priority, both GeoIP routes, no-match, direct NY, DNS, edits, exact restore and invalid inputs.');
