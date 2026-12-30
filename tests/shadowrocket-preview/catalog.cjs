// Build from curated, reviewable domain files. A new RU snapshot is opt-in.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../shadowrocket-preview');
const snapshot=path.join(__dirname,'ru-snapshot.json');
const codes=['US-1','US-2','US-3','US-4','US-EXCEPT'];
const sameOrInside=(name,parent)=>name===parent||name.endsWith('.'+parent);
const valid=d=>d.length<=253&&d.includes('.')&&d.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x));
const lines=s=>s.trim().split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
async function getSnapshot(){
 const rows=await Promise.all([1,2,3].map(async n=>{
  const r=await fetch('https://files.tolf.is/SR/RU-'+n+'.txt',{signal:AbortSignal.timeout(12000),redirect:'error',headers:{'User-Agent':'TOLF-preview-check'}});
  assert.ok(r.ok&&!r.headers.get('content-type')?.includes('text/html'));
  return lines(await r.text());
 }));
 return {asOf:new Date().toISOString().slice(0,10),rows};
}
(async()=>{
 const refresh=process.argv.includes('--refresh-ru');
 const ru=refresh?await getSnapshot():JSON.parse(fs.readFileSync(snapshot,'utf8'));
 const groups=Object.fromEntries(codes.map(key=>[key,lines(fs.readFileSync(path.join(dir,'lists',key+'.txt'),'utf8'))]));
 const domains=Object.values(groups).flat(), russian=ru.rows.flat();
 assert.equal(ru.rows.length,3);
 assert.ok(ru.rows.every(set=>set.length>50));
 assert.equal(new Set(russian).size,russian.length,'Duplicates in RU');
 assert.ok(codes.every(c=>groups[c].length>0));
 // Keep source records intact. Bare labels are not ordinary hostnames.
 const bare=russian.filter(s=>!s.includes('.'));
 assert.ok(bare.every(x=>['psk','yandex'].includes(x)),'Review new single-label RU entries');
 for(const d of domains.concat(russian.filter(d=>d.includes('.'))))assert.ok(valid(d),'Bad domain '+d);
 const collisions=[];
 for(const d of domains){
  assert.ok(domains.filter(x=>sameOrInside(d,x)).length===1,'Duplicate or nested entry '+d);
  assert.ok(!['tolf.is','local','lan','home.arpa','ru','su','xn--p1ai','lv'].some(x=>sameOrInside(d,x)),'Reserved domain '+d);
  for(const name of russian){
   if(sameOrInside(name,d)||sameOrInside(d,name))collisions.push([name,d]);
  }
 }
 assert.ok(!russian.some(d=>['us','gov','mil'].some(x=>sameOrInside(d,x))),'RU domain in US space');
 // Reject any new ambiguity until its winner is reviewed. RU lists come before the pilot.
 assert.deepEqual(collisions.sort(),[
  ['firebaseinstallations.googleapis.com','googleapis.com'],['storage.googleapis.com','googleapis.com']
 ]);
 assert.ok(groups['US-EXCEPT'].includes('zoom.us'));
 const out="'use strict';\nglobalThis.SRCatalog="+JSON.stringify({groups,ru,collisions})+";\n";
 const target=path.join(dir,'catalog.js');
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(target,'utf8'),out,'Rebuild the preview catalog');
 else{
  if(refresh)fs.writeFileSync(snapshot,JSON.stringify(ru)+'\n');
  fs.writeFileSync(target,out);
 }
 console.log('Catalog OK',domains.length-groups['US-EXCEPT'].length,'US,',groups['US-EXCEPT'].length,'exceptions,',russian.length,'RU,',collisions.length,'reviewed overlaps');
})().catch(e=>{console.error(e);process.exitCode=1});
