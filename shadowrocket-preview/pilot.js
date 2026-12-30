(() => {
 'use strict';
 const api=window.SRRules,catalog=window.SRCatalog,labels=window.SRLabels;
 const $=id=>document.getElementById(id);
 const key='tolf.sr-pilot.v2';
 const langs=['ru','en','lv'],url=new URL(location.href);
 let lang=langs.includes(url.searchParams.get('lang'))?url.searchParams.get('lang'):'ru';
 const t=name=>labels[name]?.[langs.indexOf(lang)]||name;
 const step=6;
 let custom=[],group='us',page=0,target=null,editing='',sequence=0,copyURL='',rulesURL='';
 try{
  const saved=localStorage.getItem(key);
  if(saved!==null)custom=api.edits(JSON.parse(saved));
  else{
   const previous=JSON.parse(localStorage.getItem('tolf.sr-pilot.v1')||'[]');
   if(previous.length){
    custom=api.edits(previous.filter(r=>{try{api.edits([r]);return true}catch{return false}}));
    $('migrated').hidden=custom.length===previous.length;
    localStorage.setItem(key,JSON.stringify(custom));
   }
  }
 }catch{$('storage').hidden=false}
 $('keep').checked=url.searchParams.get('countries')==='keep';
 const filters=()=>({keepCountries:$('keep').checked,country:$('country').value,directRU:$('directRU').checked,directLV:$('directLV').checked});
 const escapeName=name=>name==='ru'?'RU':name==='lv'?'LV':t(name);
 const editIcon=document.createElementNS('http://www.w3.org/2000/svg','svg');
 editIcon.setAttribute('viewBox','0 0 24 24');
 editIcon.setAttribute('aria-hidden','true');
 const pen=document.createElementNS(editIcon.namespaceURI,'path');
 pen.setAttribute('d','m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15z');
 editIcon.append(pen);

 function verify(){
  $('country-options').hidden=$('snapshot').hidden=!$('keep').checked;
  const box=document.querySelector('.result');
  target=null;
  try{target=api.resolve($('host').value,custom,filters())}catch{}
  for(const b of document.querySelectorAll('[data-host]'))b.setAttribute('aria-pressed',String(b.dataset.host===target?.host));
  $('host-result').textContent=target?.host||'';
  box.dataset.place=target?.policy||'';
  $('destination').textContent=target?t(target.policy):'';
  box.querySelector('svg').style.display=target?'':'none';
  if(!target){
   $('reason').textContent=t('badHost');
   $('origin').textContent='';
   $('customize').hidden=true;
   return;
  }
  const {source,domain}=target;
  const fixed=source==='local'||source==='ru'||source==='lv'||source.startsWith('RU-');
  $('customize').hidden=fixed||source==='zone'||source.startsWith('US-')||target.host.endsWith('.lv');
  $('geo-settings').hidden=!['unknown','geo','final'].includes(source);
  const label=source==='zone'?'.'+domain:source==='geo'||source==='unknown'?'GeoIP':
   source==='final'?'FINAL':source.startsWith('US-')?source:escapeName(source);
  $('origin').textContent=label;
  const message=fixed?'reservedRoute':source==='unknown'?'twoWays':source==='geo'?'geoMatch':source==='final'?'finalMatch':'selected';
  const extra=source.startsWith('US-')?t(source)+'. ':'';
  $('reason').textContent=extra+t(message);
 }
 function test(domain,focus=false){
  $('host').value=domain;
  verify();
  if(focus&&matchMedia('(max-width:800px)').matches)document.querySelector('.check').scrollIntoView({block:'start'});
 }
 function list(){
  const sets={us:api.builtins,user:custom};
  for(const [id,items] of Object.entries(sets)){
   const el=$('tab-'+id);
   el.textContent=t(id==='us'?'tabUS':id)+' · '+items.length;
   el.setAttribute('aria-pressed',String(id===group));
  }
  $('category').hidden=group!=='us';
  $('list-info').textContent=t({us:'news',user:'own'}[group]);
  const needle=$('filter').value.trim().toLowerCase();
  const rows=sets[group].filter(r=>(group!=='us'||!$('category').value||$('category').value===r.source)&&r.domain.includes(needle));
  page=Math.max(0,Math.min(page,Math.ceil(rows.length/step)-1));
  const offset=page*step;
  $('domains').replaceChildren();
  if(!rows.length){
   const p=document.createElement('p');p.className='muted';
   p.textContent=t(group==='user'&&!custom.length?'emptyMine':'empty');
   $('domains').append(p);
  }
  for(const row of rows.slice(offset,offset+step)){
   const d=document.createElement('div');
   d.className='domain';
   const name=document.createElement('button'), source=document.createElement('small'), edit=document.createElement('button');
   name.dir='ltr';name.textContent=row.domain;name.onclick=()=>test(row.domain,true);
   const override=custom.find(c=>c.domain===row.domain);
   source.textContent=override?t(override.policy):row.source;
   if(override)source.setAttribute('data-changed','');
   edit.className='edit';edit.setAttribute('aria-label',t('entry')+' '+row.domain);
   edit.append(editIcon.cloneNode(true));edit.onclick=()=>openEditor(row.domain);
   d.append(name,source);
   if(group==='user')d.append(edit);
   $('domains').append(d);
  }
  $('previous').disabled=!page;$('next').disabled=offset+step>=rows.length;
  $('range').textContent=rows.length?(offset+1)+'–'+Math.min(offset+step,rows.length)+' / '+rows.length:'0';
 }
 function chooseGroup(id){
  group=id;page=0;$('filter').value='';$('category').value='';list();
 }
 function openEditor(domain=''){
  editing=domain;
  const prev=custom.find(e=>e.domain===domain);
  $('name').value=domain;$('name').readOnly=!!domain;
  $('route').value=prev?.policy||api.byDomain.get(domain)?.policy||'TOLF_New_York';
  $('delete').hidden=!prev;
  $('exact').checked=!!prev?.exact;
  $('edit-error').textContent='';
  $('editor').showModal();
  $(domain?'route':'name').focus();
 }
 function commit(remove){
  try{
   if(remove&&!editing)throw Error('badEdit');
   const d=editing||api.hostname($('name').value);
   const changed=custom.filter(r=>r.domain!==d);
   if(!remove)changed.unshift({domain:d,policy:$('route').value,exact:$('exact').checked});
   const clean=api.edits(changed);
   try{
    if(clean.length||localStorage.getItem('tolf.sr-pilot.v1'))localStorage.setItem(key,JSON.stringify(clean));
    else localStorage.removeItem(key);
   }catch{throw Error('storage')}
   custom=clean;
   $('storage').hidden=true;
   $('editor').close();chooseGroup('user');test(d,true);
  }catch(e){$('edit-error').textContent=t(labels[e.message]?e.message:'badEdit')}
 }

 // The profile is only read in memory. The only stored data is the domain editor's
 // allow-listed {domain,policy,exact} array. No network calls or account access.
 function releaseCopy(){
  sequence++;
  if(copyURL)URL.revokeObjectURL(copyURL);
  copyURL='';$('download').hidden=true;$('download').removeAttribute('href');$('file-error').textContent='';
 }
 function clean(){
  releaseCopy();$('file').value='';
  if(rulesURL)URL.revokeObjectURL(rulesURL);
  rulesURL='';$('save-block').removeAttribute('href');
 }
 function describe(){
  $('build-summary').textContent=$('restore').checked?t('removed'):
   t($('keep').checked?'kept':'strict')+' · '+(api.ordered(custom).length+2)+' · GeoIP';
  $('snippet').hidden=$('restore').checked;
 }
 function prepare(){
  clean();$('restore').checked=false;$('snippet').open=false;
  const block=api.block(custom,$('keep').checked);
  $('block').textContent=block;
  rulesURL=URL.createObjectURL(new Blob([block+'\n'],{type:'text/plain;charset=UTF-8'}));
  $('save-block').href=rulesURL;
  describe();$('builder').showModal();
 }
 async function readFile(){
  releaseCopy();describe();
  const file=$('file').files[0],ticket=sequence;
  if(!file)return;
  try{
   const contents=await api.readProfile(file);
   if(ticket!==sequence||!$('builder').open)return;
   const remove=$('restore').checked;
   const copy=api.patch(contents,custom,{remove,keepCountries:$('keep').checked});
   copyURL=URL.createObjectURL(new Blob([copy],{type:'application/octet-stream'}));
   const output=$('download');output.download=remove?'TOLF-Restored.conf':'TOLF-US-Pilot.conf';
   output.href=copyURL;output.hidden=false;
  }catch(e){
   if(ticket===sequence)$('file-error').textContent=t(labels[e.message]?e.message:'badFile');
  }
 }
 function render(){
  document.documentElement.lang=lang;
  document.title='TOLF · '+t('title');
  $('back-demo').href='./?lang='+lang+'&v=4'+($('keep').checked?'&countries=keep':'');
  document.querySelector('.brand').href='https://tolf.is/'+lang+'/';
  for(const el of document.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t);
  for(const el of document.querySelectorAll('[data-lang]'))el.setAttribute('aria-pressed',String(el.dataset.lang===lang));
  for(const el of document.querySelectorAll('[data-close]'))el.setAttribute('aria-label',t('close'));
  for(const id of ['previous','next'])$(id).setAttribute('aria-label',t(id));
  $('filter').placeholder=t('search');$('filter').setAttribute('aria-label',t('search'));
  $('category').setAttribute('aria-label',t('all'));
  const old=$('category').value;
  $('category').replaceChildren(new Option(t('all'),''));
  for(const code of Object.keys(catalog.groups))$('category').add(new Option(t(code),code));
  $('category').value=old;
  $('route').replaceChildren(...api.policies.map(p=>new Option(t(p),p)));
  $('storage').textContent=t('storage');
  const date=new Intl.DateTimeFormat(lang,{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'}).format(new Date(catalog.ru.asOf));
  $('snapshot').textContent=t('ruInfo').replace('{date}',date);
  $('downloads').replaceChildren();
  for(const code of Object.keys(catalog.groups)){
   const a=document.createElement('a');a.href='lists/'+code+'.txt?v=4';a.textContent=code+' ('+catalog.groups[code].length+')';a.download=code+'.txt';$('downloads').append(a);
  }
  list();verify();$('workspace').hidden=false;
 }
 for(const el of document.querySelectorAll('[data-lang]'))el.onclick=()=>{
  lang=el.dataset.lang;url.searchParams.set('lang',lang);history.replaceState(null,'',url);render();
 };
 for(const b of document.querySelectorAll('[data-host]'))b.onclick=()=>test(b.dataset.host);
 for(const b of document.querySelectorAll('[data-group]'))b.onclick=()=>chooseGroup(b.dataset.group);
 for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
 for(const id of ['country','directRU','directLV'])$(id).onchange=verify;
 $('keep').onchange=()=>{
  if($('keep').checked)url.searchParams.set('countries','keep');
  else url.searchParams.delete('countries');
  history.replaceState(null,'',url);render();
 };
 $('host').oninput=verify;
 $('host').onkeydown=e=>{if(e.key==='Enter'){$('host').blur();verify()}};
 $('category').onchange=$('filter').oninput=()=>{page=0;list()};
 $('previous').onclick=()=>{page--;list()};$('next').onclick=()=>{page++;list()};
 $('customize').onclick=()=>{if(target)openEditor(target.host)};
 $('add').onclick=()=>openEditor();$('save').onclick=()=>commit(false);$('delete').onclick=()=>commit(true);
 $('prepare').onclick=prepare;$('file').onchange=$('restore').onchange=readFile;
 $('builder').onclose=clean;
 window.addEventListener('pagehide',()=>{if($('builder').open)$('builder').close();clean()});
 render();
})();
