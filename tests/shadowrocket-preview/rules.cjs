'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../../shadowrocket-preview/catalog.js');
require('../../shadowrocket-preview/engine.js');
require('../../js/shadowrocket-config.js');
const api=globalThis.SRRules;
const ny='TOLF_New_York',riga='TOLF_Riga';
const match=(d,opts={},rows=[])=>api.resolve(d,rows,{geo:true,country:'unknown',...opts});
const row=(domain,policy,exact=false)=>({domain,policy,exact});
function checkProfile(source,direct){
 const conf=api.patch(source,[],true),off=api.patch(conf,[],false);
 const lines=conf.split(/\r?\n/);
 assert.equal(api.patch(conf,[],true),conf);
 assert.equal(api.patch(conf,[],true,true),source);
 assert.equal(api.patch(off,[],false,true),source);
 assert.equal(lines.filter(l=>l==='GEOIP,US,'+ny).length,1);
 assert.ok(!off.includes('GEOIP,US,'));
 assert.ok(conf.includes('DOMAIN-SUFFIX,ru,'+(direct.includes('RU')?'DIRECT':'Moscow_First')));
 assert.equal(conf.includes('DOMAIN-SUFFIX,lv,DIRECT'),direct.includes('LV'));
 const order=['/RU-3.txt,','# TOLF-US-PILOT BEGIN','DOMAIN-SUFFIX,usps.com,'+ny,'DOMAIN-SUFFIX,zoom.us,TOLF','DOMAIN-SUFFIX,us,'+ny,'GEOIP,US,'+ny,'# TOLF-US-PILOT END','FINAL,TOLF'];
 let prev=-1;
 for(const s of order){assert.ok(conf.indexOf(s)>prev,'Wrong order '+s);prev=conf.indexOf(s)}
 const override=api.patch(conf,[row('usps.com',riga)],false);
 assert.ok(override.includes('DOMAIN-SUFFIX,usps.com,'+riga));
 assert.ok(!override.includes('DOMAIN-SUFFIX,usps.com,'+ny));
 assert.equal(api.patch(override,[],false,true),source);
 assert.throws(()=>api.patch(source,[],false,true),/noBlock/);
 assert.throws(()=>api.patch(conf.replace('END v1\nFINAL','END v3\nFINAL'),[],true),/badBlock/);
}
let tested=0;
for(const [i,direct] of [[],['RU'],['LV'],['RU','LV']].entries()){
 const conf=TolfShadowrocketConfig.build('srpreview','',true,direct);
 checkProfile(conf,direct);tested++;
 const extra=conf.replace('# TOLF-LAN END','DOMAIN,personal.example,TOLF_Riga\n# TOLF-LAN END');
 const bom='\ufeff'+extra.replaceAll('\n','\r\n');
 assert.equal(api.patch(api.patch(bom,[],true),[],false,true),bom);
 if(process.env.SR_MOCK_DIR){
  checkProfile(fs.readFileSync(path.join(process.env.SR_MOCK_DIR,'mock-'+i+'.conf'),'utf8'),direct);
  tested++;
 }
 for(const input of [conf.replaceAll(ny,'other'),conf.replace('[Rule]','[Rule]\n[Rule]'),conf.replace('FINAL,TOLF','FINAL,DIRECT'),conf+'\0','',conf.replace('FINAL,TOLF','GEOIP,US,TOLF\nFINAL,TOLF')]){
  assert.throws(()=>api.patch(input,[],true),/badFile|priorUS/);
 }
}
for(const {domain,policy,source} of api.builtins){
 const ex=source==='US-EXCEPT';
 assert.equal(policy,ex?'TOLF':ny);
 for(const name of [domain,'shop.'+domain]){
  assert.equal(match(name,{country:ex?'us':'other'}).policy,policy);
  assert.equal(match(name,{geo:false}).source,source);
 }
}
for(const [i,rows] of SRCatalog.ru.rows.entries()){
 for(const name of rows.filter(n=>n.includes('.'))){
  const res=match(name,{country:'us'});
  assert.equal(res.policy,'ru',name);
  assert.ok(res.source==='ru'||res.source==='RU-'+(i+1));
  assert.equal(match(name,{directRU:true}).policy,'DIRECT');
 }
}
for(const d of ['a.us','irs.gov','a.mil','HTTPS://USA.USPS.COM.:443/a?b','a.b.usps.com'])assert.equal(match(d,{country:'other'}).policy,ny);
for(const d of ['notusps.com','usps.com.example.org','example.org','a.gov.uk','example.lv']) {
 assert.equal(match(d).policy,'conditional');
 assert.equal(match(d,{country:'us'}).source,'geo');
 assert.equal(match(d,{country:'other'}).source,'final');
 assert.equal(match(d,{geo:false,country:'us'}).policy,'TOLF');
}
assert.equal(match('example.lv',{directLV:true,country:'us'}).policy,'DIRECT');
for(const d of ['пример.рф','ya.ru','a.su'])assert.equal(match(d,{country:'us'}).policy,'ru');
for(const d of ['x.tolf.is','office.home.arpa','test.local','printer.lan'])assert.equal(match(d,{country:'us'}).policy,'DIRECT');
const edits=[row('usps.com',riga),row('api.usps.com','TOLF',true)];
assert.equal(match('api.usps.com',{},edits).policy,'TOLF');
assert.equal(match('x.api.usps.com',{},edits).policy,riga);
assert.equal(match('usps.com',{},[row('usps.com',riga,true)]).policy,riga);
assert.equal(match('x.usps.com',{},[row('usps.com',riga,true)]).policy,ny);
assert.ok(api.block(edits,true).includes('DOMAIN,api.usps.com,TOLF\nDOMAIN-SUFFIX,usps.com,TOLF_Riga'));
for(const d of ['','http://','ftp://a.org','localhost:bad','a,b.com','192.168.1.1','[::1]','*.example.com','a..com','user:x@example.com','x.org\nFINAL,DIRECT'])assert.throws(()=>api.hostname(d),/badHost/);
for(const d of ['test.ru','storage.googleapis.com','co.uk','tolf.is','a.tolf.is','test.lv'])assert.throws(()=>api.edits([row(d,ny)]));
assert.throws(()=>api.edits([row('a.us','DIRECT')]));
assert.throws(()=>api.edits([row('a.us',ny),row('a.us',riga)]));
console.log('OK. Tested '+tested+' profiles, '+api.builtins.length+' pilot entries, RU precedence, GeoIP simulation, local edits, exact restore and invalid input.');
