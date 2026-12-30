(() => {
 'use strict';
 const {groups,ru}=globalThis.SRCatalog;
 const US='TOLF_New_York', EU='TOLF_Riga';
 const policies=Object.freeze([US,EU]);
 const zones=['gov','mil'];
 const rus=['ru','su','xn--p1ai'];
 const shared=['tolf.is','local','lan','home.arpa','localhost'];
 const protectedSuffix=[...shared,...rus,'lv',...zones];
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
 const builtins=Object.entries(groups).flatMap(([source,names])=>names.map(domain=>({source,domain,policy:US})));
 const byDomain=new Map(builtins.map(r=>[r.domain,r]));
 const fixed=zones.map(domain=>({source:'zone',domain,policy:US})).concat(builtins);
 const blockedSuffix=new Set(['co.uk','com.au','com.br','co.nz','co.jp','co.in','com.cn','org.uk','org.au','ac.uk','gov.uk','com.tr','co.za']);
 function pinned(d){
  for(let suffix=d;;suffix=suffix.slice(suffix.indexOf('.')+1)){
   if(byDomain.has(suffix))return byDomain.get(suffix);
   if(!suffix.includes('.'))return zones.includes(suffix)?{source:'zone',domain:suffix,policy:US}:null;
  }
 }
 function edits(rows){
  if(!Array.isArray(rows)||rows.length>250)invalid('tooMany');
  const seen=new Set();
  return rows.map(r=>{
   if(!r||!policies.includes(r.policy)||typeof r.domain!=='string'||typeof r.exact!=='boolean')invalid('badEdit');
   const d=hostname(r.domain);
   if(d!==r.domain||seen.has(d)||blockedSuffix.has(d))invalid('badEdit');
   if(protectedSuffix.some(s=>isIn(d,s))||russian.has(d)||pinned(d)||
      (!r.exact&&[...russian.keys()].some(n=>isIn(n,d))))invalid('reserved');
   seen.add(d);
   return {domain:d,policy:r.policy,exact:r.exact};
  });
 }
 function personal(rows){
  return edits(rows).sort((a,b)=>b.domain.length-a.domain.length||a.domain.localeCompare(b.domain,'en'))
   .map(r=>({...r,source:'personal'}));
 }
 function ordered(rows){return fixed.concat(personal(rows))}
 function resolve(raw,rows=[],settings={}){
  const host=hostname(raw);
  const local=shared.find(x=>isIn(host,x));
  if(local)return {host,policy:'DIRECT',source:'local',domain:local};
  const rule=pinned(host)||personal(rows).find(r=>r.exact?r.domain===host:isIn(host,r.domain));
  if(rule)return {...rule,host};
  const root=rus.find(x=>isIn(host,x));
  if(settings.keepCountries&&(root||russian.has(host)))return {host,policy:settings.directRU?'DIRECT':'ru',source:root?'ru':russian.get(host),domain:root||host};
  if(settings.keepCountries&&settings.directLV&&isIn(host,'lv'))return {host,policy:'DIRECT',source:'lv',domain:'lv'};
  if(settings.country==='us')return {host,policy:US,source:'geo'};
  // A missing database match reaches FINAL. An unsimulated lookup has no assumed country.
  if(settings.country==='other'||settings.country==='missing')return {host,policy:EU,source:'final'};
  return {host,policy:'conditional',source:'unknown'};
 }
 const begin='# TOLF-US-PILOT BEGIN ',end='# TOLF-US-PILOT END ';
 const geo='GEOIP,US,'+US,finalEU='FINAL,'+EU;
 function domainRules(rows){
  const lines=[];
  let last;
  for(const r of ordered(rows)){
   if(last!==r.source){last=r.source;lines.push('# '+last)}
   lines.push([r.exact?'DOMAIN':'DOMAIN-SUFFIX',r.domain,r.policy].join(','));
  }
  return lines;
 }
 function block(rows,keepCountries=false){
  return [...domainRules(rows),...(keepCountries?['# Keep existing RU and direct rules here']:[]),geo,finalEU].join('\n');
 }
 const countryStart='DOMAIN-SUFFIX,ru,';
 function countryRules(ruPolicy,lv){
  const lines=rus.map(tld=>'DOMAIN-SUFFIX,'+tld+','+ruPolicy);
  for(const n of [1,2,3])lines.push('DOMAIN-SET,https://files.tolf.is/SR/RU-'+n+'.txt,'+ruPolicy);
  if(lv)lines.push('DOMAIN-SUFFIX,lv,DIRECT');
  return lines;
 }
 // Only local destinations may precede the fixed rules. An unknown public override
 // needs review in the original profile, even if its destination looks harmless.
 function localRule(l){
  if(!l||l.startsWith('#'))return true;
  if(/^DOMAIN-SUFFIX,(?:tolf\.is|local|lan|home\.arpa),DIRECT$/.test(l))return true;
  if(/^IP-CIDR,(?:127\.0\.0\.0\/8|169\.254\.0\.0\/16|224\.0\.0\.0\/4),DIRECT,no-resolve$/.test(l))return true;
  const ip=/^IP-CIDR,(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2}),[^,]+,no-resolve$/.exec(l);
  if(!ip)return false;
  const [a,b,c,d,mask]=ip.slice(1).map(Number);
  return [a,b,c,d].every(n=>n<256)&&mask<=32&&((a===10&&mask>=8)||
   (a===172&&b>=16&&b<=31&&mask>=12)||(a===192&&b===168&&mask>=16));
 }
 // The stock browser and API templates use the same four settings. Keep one
 // boolean per original setting for restoration. No account data goes into comments.
 function endpoints(lines,unique,undo){
  const ny=unique(/^TOLF_New_York\s*=/i,'proxy');
  const riga=unique(/^TOLF_Riga\s*=/i,'proxy');
  if(!/^TOLF_New_York = openconnect, oc-us(?:-moscow)?\.tolf\.is, 4443, /.test(lines[ny])||
     !/^TOLF_Riga = openconnect, oc-riga\.tolf\.is, 443, /.test(lines[riga]))invalid('badFile');
  const changes=[[ny,', oc-us-moscow.tolf.is, 4443,',', oc-us.tolf.is, 4443,']];
  for(const key of ['dns-server','fallback-dns-server']){
   const i=unique(new RegExp('^'+key+'\\s*=','i'),'general');
   const old=key+' = 10.254.0.53#proxy=TOLF';
   changes.push([i,old,old+'_Riga']);
  }
  const route=unique(/^IP-CIDR,10\.254\.0\.53\/32,/i,'rule');
  changes.push([route,'IP-CIDR,10.254.0.53/32,TOLF,no-resolve','IP-CIDR,10.254.0.53/32,TOLF_Riga,no-resolve']);
  return changes.map(([i,old,next],bit)=>{
   const has=s=>i===ny?lines[i].startsWith('TOLF_New_York = openconnect'+s):lines[i]===s;
   if(undo){
    if(!has(next))invalid('badBlock');
    if(undo[bit]==='1')lines[i]=lines[i].replace(next,old);
   }else if(has(old)){
    lines[i]=lines[i].replace(old,next);
    return '1';
   }else if(!has(next))invalid('badFile');
   return '0';
  }).join('');
 }
 const savedGroup='# saved-group ';
 const twoServers='TOLF = select, TOLF_Riga, TOLF_New_York, select=0';
 // Retain original group definitions as comments so the pilot can be undone.
 // Do not schedule fallback probes via Moscow or St Petersburg in two-city mode.
 function restrictGroups(lines,inside,nl){
  for(const [i,l] of lines.entries()){
   if(!inside(i,'proxy group'))continue;
   if(l.startsWith(savedGroup))invalid('badBlock');
   if(/^TOLF\s*=\s*select\s*,/.test(l))lines[i]=savedGroup+l+nl+twoServers;
   else if(/=\s*fallback\s*,/.test(l)&&/TOLF_(?:Moscow|Saint_Petersburg)\b/.test(l))lines[i]=savedGroup+l;
  }
 }
 function restoreGroups(lines,inside){
  const at=lines.findIndex((l,i)=>inside(i,'proxy group')&&l===twoServers);
  if(at<1||!lines[at-1].startsWith(savedGroup+'TOLF'))invalid('badBlock');
  for(const [i,l] of lines.entries()){
   if(!inside(i,'proxy group')||!l.startsWith(savedGroup))continue;
   const original=l.slice(savedGroup.length);
   if(!/^[^#\[\]=]+=\s*(?:select|fallback)\s*,/.test(original))invalid('badBlock');
   lines[i]=original;
  }
  lines.splice(at,1);
 }
 function patch(input,rows=[],options={}){
  const {remove=false,keepCountries=false}=options;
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
   ![...sections.values()].some(n=>n>sections.get(section)&&n<=index);
  const unique=(re,section)=>{
   const indexes=lines.map((l,i)=>re.test(l.trim())?i:-1).filter(i=>i>=0&&inside(i,section));
   if(indexes.length!==1)invalid('badFile');
   return indexes[0];
  };
  const final=unique(/^FINAL\s*,/i,'rule');
  const markers=lines.flatMap((line,i)=>line.startsWith('# TOLF-US-PILOT')?[i]:[]);
  if(markers.length){
   const [a,b]=markers;
   const strict=lines[b+1]?.startsWith('# original-countries ');
   if(markers.length!==2||!inside(a,'rule')||!inside(b,'rule')||b>=final)invalid('badBlock');
   if(lines[a]===begin+'v1'){
    if(lines[b]!==end+'v1'||b!==final-1||lines[final]!=='FINAL,TOLF'||
       !lines.slice(a+1,b).every(l=>/^# [a-z0-9-]+$/i.test(l)||l===geo||
       /^DOMAIN(?:-SUFFIX)?,[a-z0-9.-]+,(?:TOLF|TOLF_(?:New_York|Moscow|Saint_Petersburg|Riga))$/.test(l)))invalid('badBlock');
   }else{
    const bits=/^# original-routing ([01]{4})$/.exec(lines[a+1])?.[1];
    const saved=/^# original-countries (DIRECT|Moscow_First) (0|1)$/.exec(lines[b+1]);
    if(!bits||lines[a]!==begin+'v2'||lines[b]!==end+'v2'||(!saved&&!lines[b+1].startsWith(countryStart))||
      !lines.slice(a+2,b).every(l=>/^# (?:zone|US-[1-4]|personal)$/.test(l)||
       /^DOMAIN(?:-SUFFIX)?,[a-z0-9.-]+,TOLF_(?:New_York|Riga)$/.test(l))||
      lines[final-1]!==geo||lines[final]!==finalEU)invalid('badBlock');
    endpoints(lines,unique,bits);
    lines.splice(final-1,2,'FINAL,TOLF');
    if(saved){
     if(b+1!==final-2)invalid('badBlock');
     lines.splice(b+1,1,...countryRules(saved[1],saved[2]==='1'));
    }
   }
   lines.splice(a,b-a+1);
   if(strict)restoreGroups(lines,inside);
   const restored=bom+lines.join(nl);
   return remove?restored:patch(restored,rows,options);
  }
  if(remove)invalid('noBlock');
  if(lines[final]!=='FINAL,TOLF')invalid('badFile');
  const rule=sections.get('rule');
  const preceding=lines.slice(rule+1,final).map(l=>l.trim());
  if(preceding.some(l=>/^GEOIP\s*,\s*US\s*,/i.test(l)))invalid('priorUS');
  const first=unique(/^DOMAIN-SUFFIX,ru,/,'rule');
  const ruPolicy=lines[first].slice(countryStart.length);
  const reserved=countryRules(ruPolicy,lines[final-1]==='DOMAIN-SUFFIX,lv,DIRECT');
  if(!['DIRECT','Moscow_First'].includes(ruPolicy)||first+reserved.length!==final||
     !reserved.every((l,i)=>lines[first+i]===l)||!preceding.includes('DOMAIN-SUFFIX,tolf.is,DIRECT'))invalid('badFile');
  if(!lines.slice(rule+1,first).every(l=>localRule(l.trim())))invalid('priorRules');
  for(const name of ['TOLF_Moscow','TOLF_Saint_Petersburg'])unique(new RegExp('^'+name+'\\s*=\\s*openconnect\\s*,','i'),'proxy');
  unique(/^TOLF\s*=\s*select\s*,/,'proxy group');
  if(lines.some((l,i)=>inside(i,'proxy group')&&/^\s*TOLF_(?:New_York|Riga)\s*=/i.test(l)))invalid('badFile');
  if(!(sections.get('general')<sections.get('proxy')&&sections.get('proxy')<sections.get('proxy group')&&sections.get('proxy group')<rule))invalid('badFile');
  const original=endpoints(lines,unique);
  if(!keepCountries)restrictGroups(lines,inside,nl);
  lines.splice(final,1,geo,finalEU);
  if(!keepCountries)lines.splice(first,reserved.length,'# original-countries '+ruPolicy+' '+Number(reserved.length===7));
  lines.splice(first,0,begin+'v2','# original-routing '+original,...domainRules(rows),end+'v2');
  const output=bom+lines.join(nl);
  if(output.length>2097152)invalid('badFile');
  return output;
 }
 async function readProfile(file){
  if(!file||!(/\.conf$/i.test(file.name))||file.size>2097152)invalid('badFile');
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
 }
 globalThis.SRRules=Object.freeze({hostname,resolve,edits,ordered,block,patch,readProfile,builtins,policies,byDomain});
})();
