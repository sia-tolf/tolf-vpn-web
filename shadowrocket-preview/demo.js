(()=>{
 'use strict';
 const api=window.SRRules;
 const $=id=>document.getElementById(id);
 const url=new URL(location.href), langs=['ru','en','lv'];
 let lang=langs.includes(url.searchParams.get('lang'))?url.searchParams.get('lang'):'ru';
 const t=id=>window.SRDemoText[id][langs.indexOf(lang)];
 const examples=[...document.querySelectorAll('[data-example]')];
 // This demo always models the stock pilot. Drafts in the editor belong to its own export.
 const exampleHost=()=>examples.find(b=>'#'+b.dataset.example===location.hash)?.dataset.example||
  (location.hash==='#zoom.us'?'zoom.us':examples[0].dataset.example);
 $('keep').checked=url.searchParams.get('countries')==='keep';
 const options=()=>({keepCountries:$('keep').checked});
 const initial=exampleHost();
 let host=initial, ticket=0, copy=null, link='';
 function showSite(name){
  // Show the actual policy decision for each possible country result, with no DNS request.
  const us=api.resolve(name,[],{...options(),country:'us'}),other=api.resolve(name,[],{...options(),country:'other'});
  host=other.host;
  const places={TOLF_New_York:'ny',TOLF_Riga:'riga',ru:'moscow',DIRECT:'normal'};
  const place=places[other.policy],different=places[us.policy]!==place;
  const explanation=different?'unknownWhy':place+'Why';
  $('invalid').textContent='';
  $('address').removeAttribute('aria-invalid');
  examples.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.example===host)));
  $('site').textContent=host;
  $('via').textContent=different?'':t(place);
  $('via').hidden=different;
  $('alternatives').hidden=!different;
  $('us-path').textContent=different?t(places[us.policy]):'';
  $('other-path').textContent=different?t(place):'';
  $('why').textContent=t(explanation)+($('keep').checked&&host.endsWith('.lv')?' '+t('lvWhy'):'');
  $('example-result').dataset.place=different?'split':place;
  if(different)return;
  // Restart a single short movement when switching examples. No layout reads.
  const trail=document.querySelector('.track i');
  trail.replaceWith(trail.cloneNode());
 }
 function check(){
  try{showSite($('address').value)}
  catch{
   $('invalid').textContent=t('invalid');
   $('address').setAttribute('aria-invalid','true');
   $('address').focus();return;
  }
  $('address').value=host;
  if(url.hash)setPreset('');
  $('address').blur();
  $('other').open=false;
  $('other').querySelector('summary').focus({preventScroll:true});
  if($('example-result').getBoundingClientRect().top<80)$('example-result').scrollIntoView({block:'center'});
 }
 function render(){
  document.documentElement.lang=lang;
  document.title='TOLF · '+t('heading');
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  document.querySelectorAll('[data-lang]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.lang===lang)));
  document.querySelector('.brand').href='https://tolf.is/'+lang+'/';
  $('rules').href='editor.html?lang='+lang+'&v=4'+($('keep').checked?'&countries=keep':'');
  $('account').href='/?lang='+lang+'&platform=ios';
  $('close').setAttribute('aria-label',t('close'));
  $('address').setAttribute('aria-label',t('address'));
  $('address').placeholder=t('hint');
  showSite(host);
  $('demo').hidden=$('actions').hidden=false;
 }
 // Only the preset examples can become URL fragments. Never put visitor input in a URL.
 function setPreset(preset){
  url.hash=preset;
  history.replaceState(null,'',url);
 }
 examples.forEach(b=>b.onclick=()=>{
  $('other').open=false;$('address').value='';showSite(b.dataset.example);setPreset(b.dataset.example);
 });
 window.addEventListener('hashchange',()=>{
  url.hash=location.hash;$('other').open=false;$('address').value='';showSite(exampleHost());
 });
 document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
  lang=b.dataset.lang;url.searchParams.set('lang',lang);history.replaceState(null,'',url);render();
 });
 $('keep').onchange=()=>{
  if($('keep').checked)url.searchParams.set('countries','keep');
  else url.searchParams.delete('countries');
  history.replaceState(null,'',url);render();
 };
 $('check').onclick=check;
 $('other').ontoggle=()=>{
  if($('other').open){$('address').focus();$('address').select()}
 };
 $('address').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}};
 $('address').oninput=()=>{$('invalid').textContent='';$('address').removeAttribute('aria-invalid')};

 // Explicit user actions only. No account requests, device credentials or profile data in storage.
 function clear(){
  ticket++;
  if(link)URL.revokeObjectURL(link);
  link='';copy=null;
  $('profile').value='';
  $('save-copy').removeAttribute('href');
  $('share-status').textContent=$('error').textContent='';
  $('missing').open=false;
  $('start').hidden=false;$('ready').hidden=true;
  $('choose').disabled=$('share').disabled=false;
 }
 function present(share){
  $('share').hidden=!share;
  $('save-copy').className=share?'alternative':'primary';
  $('open-file').hidden=share;
  $('next').textContent=t(share?'shareNext':'saveNext');
 }
 $('try').onclick=()=>{
  clear();
  $('find').textContent=t($('keep').checked?'findKeep':'find');
  $('trial-heading').textContent=t('chooseTitle');
  $('trial').showModal();
  $('trial-heading').focus();
 };
 $('close').onclick=()=>$('trial').close();
 $('trial').onclose=clear;
 $('choose').onclick=()=>$('profile').click();
 $('profile').onchange=async()=>{
  const file=$('profile').files[0],id=++ticket;
  if(!file)return;
  $('profile').value='';$('error').textContent='';$('choose').disabled=true;
  try{
   const src=await api.readProfile(file);
   if(ticket!==id||!$('trial').open)return;
   if(src.includes('# TOLF-US-PILOT BEGIN'))throw Error('already');
   const next=api.patch(src,[],options());
   copy=new File([next],'TOLF-US-Pilot.conf',{type:'application/octet-stream'});
   link=URL.createObjectURL(copy);
   $('save-copy').href=link;
   let share=false;
   try{share=typeof navigator.share==='function'&&navigator.canShare?.({files:[copy]})===true}catch{}
   $('trial-heading').textContent=t('ready');
   $('start').hidden=true;$('ready').hidden=false;
   present(share);
   $('trial').scrollTop=0;$('trial-heading').focus();
  }catch(err){
   if(ticket===id)$('error').textContent=t(err.message==='priorRules'?'priorRules':['already','priorUS'].includes(err.message)?'already':'badFile');
  }finally{if(ticket===id)$('choose').disabled=false}
 };
 $('save-copy').onclick=()=>present(false);
 $('share').onclick=async()=>{
  if(!copy||!$('trial').open)return;
  const id=ticket;
  $('share').disabled=true;
  try{await navigator.share({files:[copy]})}
  catch(err){
   if(ticket!==id||err.name==='AbortError')return;
   present(false);$('share-status').textContent=t('shareFail');
  }finally{if(id===ticket)$('share').disabled=false}
 };
 window.addEventListener('pagehide',()=>{
  if($('trial').open)$('trial').close();
  clear();
 });
 render();
})();
