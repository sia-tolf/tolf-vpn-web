(() => {
 'use strict';
 const {groups,ru}=globalThis.SRCatalog;
 const US='TOLF_New_York', STANDARD='TOLF';
 const policies=[US,'TOLF_Riga','TOLF_Moscow','TOLF_Saint_Petersburg',STANDARD];
 const zones=['gov','mil','us'];
 const rus=['ru','su','xn--p1ai'];
 const shared=['tolf.is','local','lan','home.arpa','localhost'];
 const protectedSuffix=[...shared,...rus,'lv'];
 const isIn=(domain,suffix)=>domain===suffix||domain.endsWith('.'+suffix);
 const russian=new Map();
 ru.rows.forEach((row,i)=>row.forEach(d=>russian.set(d,'RU-'+(i+1))));
 const invalid=code=>{throw new Error(code)};
 // Parse only a host. Never keep paths, query parameters or URL user information.
 function hostname(raw){
  if(typeof raw!=='string'||raw.length>2048)invalid('badHost');
  const value=raw.trim();
  if(!value||/[\s\\@,;*]/.test(value)||/^(?!https?:)[a-z][a-z0-9+.-]*:\/\//i.test(value))invalid('badHost');
  let url;
  try{url=new URL(/^https?:\/\//i.test(value)?value:'https://'+value)}catch{invalid('badHost')}
  const d=url.hostname.toLowerCase().replace(/\.$/,'');
  if(d.length>253||(!d.includes('.')&&d!=='localhost')||/^[0-9.]+$/.test(d)||
    !d.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)))invalid('badHost');
  return d;
 }
 function protectedRule(d,settings){
  const local=shared.find(x=>isIn(d,x));
  if(local)return {policy:'DIRECT',source:'local',domain:local};
  const root=rus.find(x=>isIn(d,x));
  if(root||russian.has(d))return {policy:settings.directRU?'DIRECT':'ru',source:root?'ru':russian.get(d),domain:root||d};
  if(settings.directLV&&isIn(d,'lv'))return {policy:'DIRECT',source:'lv',domain:'lv'};
  return null;
 }
 const builtins=Object.entries(groups).flatMap(([source,names])=>names.map(domain=>({
  source,domain,policy:source==='US-EXCEPT'?STANDARD:US
 })));
 const byDomain=new Map(builtins.map(r=>[r.domain,r]));
 const blockedSuffix=new Set(['co.uk','com.au','com.br','co.nz','co.jp','co.in','com.cn','org.uk','org.au','ac.uk','gov.uk','com.tr','co.za']);
 function edits(rows){
  if(!Array.isArray(rows)||rows.length>250)invalid('tooMany');
  const seen=new Set();
  return rows.map(r=>{
   if(!r||!policies.includes(r.policy)||typeof r.domain!=='string'||typeof r.exact!=='boolean')invalid('badEdit');
   const d=hostname(r.domain);
   if(d!==r.domain||seen.has(d)||blockedSuffix.has(d))invalid('badEdit');
   if(protectedSuffix.some(s=>isIn(d,s))||russian.has(d))invalid('reserved');
   seen.add(d);
   return {domain:d,policy:r.policy,exact:r.exact};
  });
 }
 function ordered(rows){
  const sorted=edits(rows).sort((a,b)=>b.domain.length-a.domain.length||a.domain.localeCompare(b.domain,'en'));
  const custom=sorted.map(r=>({...r,source:'personal'}));
  const defaults=builtins.filter(r=>!custom.some(c=>!c.exact&&isIn(r.domain,c.domain)));
  return [...custom,...defaults,...zones.map(domain=>({source:'zone',domain,policy:US}))];
 }
 function resolve(raw,rows,settings){
  const host=hostname(raw);
  const rule=protectedRule(host,settings)||ordered(rows).find(r=>r.exact?r.domain===host:isIn(host,r.domain));
  if(rule)return {...rule,host};
  if(settings.geo){
   if(settings.country==='us')return {policy:US,source:'geo',host};
   if(settings.country!=='other')return {policy:'conditional',source:'unknown',host};
  }
  return {host,policy:STANDARD,source:'final'};
 }
 const begin='# TOLF-US-PILOT BEGIN v1', end='# TOLF-US-PILOT END v1';
 function block(rows,geo){
  const lines=[begin];
  let last;
  for(const r of ordered(rows)){
   if(last!==r.source){last=r.source;lines.push('# '+last)}
   lines.push([r.exact?'DOMAIN':'DOMAIN-SUFFIX',r.domain,r.policy].join(','));
  }
  if(geo)lines.push('GEOIP,US,'+US);
  lines.push(end);
  return lines.join('\n');
 }
 // Only the marked rule block may be changed. Preserve the rest of the file byte for byte.
 function patch(input,rows,geo,remove=false){
  if(typeof input!=='string'||!input||input.length>2*1024*1024||input.includes('\0')||input.includes('\ufffd'))invalid('badFile');
  const nl=input.includes('\r\n')?'\r\n':'\n';
  const bom=input.startsWith('\uFEFF')?'\uFEFF':'';
  const lines=input.slice(bom.length).split(nl);
  if(lines.some(l=>/[\r\n]/.test(l)))invalid('badFile');
  const sections=new Map();
  for(const [i,l] of lines.entries()){
   const head=/^\[([^\]]+)\]$/.exec(l.trim());
   if(head){
    const key=head[1].toLowerCase();
    if(sections.has(key))invalid('badFile');
    sections.set(key,i);
   }
  }
  const inside=(index,section)=>sections.has(section)&&index>sections.get(section)&&
   ![...sections.values()].some(n=>n>sections.get(section)&&n<index);
  const unique=(re,section)=>{
   const indexes=lines.map((l,i)=>re.test(l.trim())?i:-1).filter(i=>i>=0&&inside(i,section));
   if(indexes.length!==1)invalid('badFile');
   return indexes[0];
  };
  const final=unique(/^FINAL\s*,/i,'rule');
  if(!/^FINAL\s*,\s*TOLF$/.test(lines[final].trim()))invalid('badFile');
  const markers=lines.flatMap((line,i)=>line.includes('TOLF-US-PILOT')?[i]:[]);
  if(markers.length){
   const [a,b]=markers;
   if(markers.length!==2||lines[a]!==begin||lines[b]!==end||b!==final-1||!inside(a,'rule')||!inside(b,'rule'))invalid('badBlock');
   if(!lines.slice(a+1,b).every(l=>/^# [a-z0-9-]+$/i.test(l)||/^GEOIP,US,TOLF_New_York$/.test(l)||
      /^DOMAIN(?:-SUFFIX)?,[a-z0-9.-]+,(?:TOLF|TOLF_(?:New_York|Moscow|Saint_Petersburg|Riga))$/.test(l)))invalid('badBlock');
   lines.splice(a,b-a+1);
  }else if(remove)invalid('noBlock');
  if(!remove){
   for(const name of policies.slice(0,-1))unique(new RegExp('^'+name+'\\s*=\\s*openconnect\\s*,','i'),'proxy');
   unique(/^TOLF\s*=\s*select\s*,/,'proxy group');
   const before=lines.slice(sections.get('rule')+1,markers[0]??final);
   if(!before.some(l=>/^DOMAIN-SUFFIX,tolf\.is,DIRECT$/i.test(l.trim()))||
      !before.some(l=>/^DOMAIN-SUFFIX,ru,(DIRECT|Moscow_First)$/i.test(l.trim())))invalid('badFile');
   if(before.some(l=>/^GEOIP\s*,\s*US\s*,/i.test(l.trim())))invalid('priorUS');
   lines.splice(markers[0]??final,0,block(rows,geo).replaceAll('\n',nl));
  }
  return bom+lines.join(nl);
 }
 async function readProfile(file){
  if(!file||!(/\.conf$/i.test(file.name))||file.size>2097152)invalid('badFile');
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
 }
 globalThis.SRRules=Object.freeze({hostname,resolve,edits,ordered,block,patch,readProfile,builtins,policies,byDomain});
})();
