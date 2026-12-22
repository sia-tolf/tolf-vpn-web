(()=>{
'use strict';
const srTexts={
ru:{
 elapsed:'Прошло времени',creating:'Создаём доступ',rotating:'Меняем пароль',preparing:'Готовим установку',
 title:'Доступы Shadowrocket',intro:'Логин и пароль AnyConnect войдут в файл настройки.',taken:'Логин занят. Выбери другой.',invalid:'От 3 до 32 знаков. Начни с латинской буквы или цифры. Допустимы точка, дефис и подчёркивание.',fromFile:'Из файла .conf',passwordLabel:'Пароль',
 name:'Название устройства',placeholder:'Например, iPad',add:'Создать доступ',
 details:'Показать реквизиты подключения',closeDetails:'Скрыть реквизиты подключения',active:'Доступ активен',pending:'Настраиваем доступ на четырёх серверах',revoking:'Отзываем доступ',slow:'Ждём подтверждения от серверов. Проверь статус позже.',retry:'Проверить ещё раз',
 user:'Логин',show:'Показать',hide:'Скрыть',copy:'Копировать',done:'Скопировано',
 private:'Сохрани файл в надёжном месте. В нём есть пароль.',saved:'Для повторной установки открой сохранённый файл или смени пароль.',
 install:'Установить в Shadowrocket',link:'Подготовить установку',download:'Скачать конфигурацию',file:'Открыть сохранённый .conf',badFile:'Выбери файл этого устройства с действующим паролем.',rotate:'Сменить пароль',revoke:'Отозвать доступ',
 askRotate:'Сменить пароль AnyConnect? После синхронизации установи новую конфигурацию. Старый файл перестанет работать.',
 askRevoke:'Отозвать доступ только этого устройства? Его соединение будет отключено.',
 wait:'Подожди…',error:'Не удалось получить подтверждение от сервера.',dup:'Такое название уже занято.',limit:'Достигнут лимит профилей.',rate:'Слишком много попыток. Попробуй позже.',expiry:'Ссылка одноразовая и действует 5 минут.',revoked:'Доступ отозван.',offline:'Проверь подключение и обнови статус.',nocopy:'Выдели и скопируй значение вручную.'
},
en:{
 elapsed:'Elapsed time',creating:'Creating access',rotating:'Changing password',preparing:'Preparing installation',
 title:'Shadowrocket devices',intro:'The configuration file includes your AnyConnect username and password.',taken:'This username is taken. Choose another.',invalid:'Use 3 to 32 characters. Start with a letter or digit. Dots, hyphens and underscores are allowed.',fromFile:'From .conf file',passwordLabel:'Password',
 name:'Device name',placeholder:'For example, iPad',add:'Create access',
 details:'Show connection details',closeDetails:'Hide connection details',active:'Access active',pending:'Setting up access on four servers',revoking:'Revoking access',slow:'Still waiting for the servers. Check the status later.',retry:'Try again',
 user:'Username',show:'Show',hide:'Hide',copy:'Copy',done:'Copied',
 private:'Save the file securely. It contains your password.',saved:'The password is in your saved file. To reinstall, open it or change the VPN password.',
 install:'Install in Shadowrocket',link:'Prepare installation',download:'Download configuration',file:'Open saved .conf',badFile:'Select this device’s file with the current password.',rotate:'Change password',revoke:'Revoke access',
 askRotate:'Change the AnyConnect password? After synchronization, install the new configuration. The old file will stop working.',
 askRevoke:'Revoke access for this device only? Its connection will be closed.',
 wait:'Please wait…',error:'The server has not confirmed the result.',dup:'This device name is taken.',limit:'Profile limit reached.',rate:'Too many attempts. Try later.',expiry:'The single-use link expires in 5 minutes.',revoked:'Access revoked.',offline:'Check your connection and refresh the status.',nocopy:'Select and copy the value manually.'
},
lv:{
 elapsed:'Pagājušais laiks',creating:'Veidojam piekļuvi',rotating:'Mainām paroli',preparing:'Sagatavojam instalēšanu',
 title:'Shadowrocket ierīces',intro:'AnyConnect lietotājvārds un parole būs konfigurācijas failā.',taken:'Lietotājvārds aizņemts. Izvēlies citu.',invalid:'Izmanto 3 līdz 32 rakstzīmes. Sāc ar latīņu burtu vai ciparu. Atļauts punkts, defise un pasvītrojums.',fromFile:'No .conf faila',passwordLabel:'Parole',
 name:'Ierīces nosaukums',placeholder:'Piemēram, iPad',add:'Izveidot piekļuvi',
 details:'Rādīt savienojuma datus',closeDetails:'Paslēpt savienojuma datus',active:'Piekļuve aktīva',pending:'Iestatām piekļuvi četriem serveriem',revoking:'Piekļuve tiek atsaukta',slow:'Gaidām serveru apstiprinājumu. Pārbaudi statusu vēlāk.',retry:'Pārbaudīt vēlreiz',
 user:'Lietotājvārds',show:'Rādīt',hide:'Slēpt',copy:'Kopēt',done:'Nokopēts',
 private:'Glabā failu drošā vietā. Tajā ir parole.',saved:'Parole ir saglabātajā failā. Lai instalētu vēlreiz, atver to vai maini paroli.',
 install:'Instalēt Shadowrocket',link:'Sagatavot instalēšanu',download:'Lejupielādēt konfigurāciju',file:'Atvērt saglabāto .conf',badFile:'Izvēlies šīs ierīces failu ar derīgu paroli.',rotate:'Mainīt paroli',revoke:'Atsaukt piekļuvi',
 askRotate:'Vai mainīt šīs AnyConnect paroli? Pēc sinhronizācijas instalē jauno konfigurāciju. Vecais fails vairs nedarbosies.',
 askRevoke:'Vai atsaukt tikai šīs ierīces piekļuvi? Savienojums tiks pārtraukts.',
 wait:'Lūdzu, uzgaidi…',error:'Serveris vēl nav apstiprinājis rezultātu.',dup:'Ierīces nosaukums jau tiek lietots.',limit:'Sasniegts profilu limits.',rate:'Pārāk daudz mēģinājumu. Mēģini vēlāk.',expiry:'Vienreizējā saite ir derīga 5 minūtes.',revoked:'Piekļuve atsaukta.',offline:'Pārbaudi savienojumu un atjaunini statusu.',nocopy:'Atlasi un nokopē vērtību manuāli.'
}};
function mountShadowDevices(root,legacy,apiRequest,download,countries){
  const path='/oc/shadowrocket/devices';
  const t=k=>(srTexts[document.documentElement.lang]||srTexts.en)[k];
  const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n;};
  const btn=(key,fn,cls='secondary')=>{const n=el('button',cls,t(key));n.type='button';n.onclick=fn;return n;};
  const note=k=>el('p','sr-note',t(k));
  let generation=0,enabled=false,working=false,timer,deadline=0,rows=[],draft='',msg='',direct=[],link=null;
  let displayName='',ui=null,background=false,directVersion=0;
  let loginBase='',chosen=null;
  let polling=0,operation=null,ticker=null;
  const starts=new Map(),clocks=new Map();
  function stopClocks(){
    clearInterval(ticker);ticker=null;clocks.clear();
  }
  function tick(){
    const now=Date.now();
    for(const [clock,start] of clocks){
      const seconds=Math.max(0,Math.floor((now-start)/1000));
      const value=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
      if(clock.textContent!==value)clock.textContent=value;
    }
  }
  function showClock(target,start){
    let clock=target.querySelector('.sr-d-clock');
    if(start==null){clock?.remove();return;}
    if(!clock){
      clock=el('span','sr-d-clock');
      clock.setAttribute('role','timer');
      clock.setAttribute('aria-live','off');
      clock.setAttribute('aria-label',t('elapsed'));
      target.append(clock);
    }
    clocks.set(clock,start);
  }
  function syncClocks(){
    clocks.clear();
    showClock(ui.notice,operation&&!operation.id?operation.start:null);
    const pending=new Set();
    for(const r of rows){
      const state=cards.get(r.id).node.querySelector('.sr-d-state');
      const current=operation?.id===r.id?operation:null;
      const key=keyOf(r)+'/'+r.state;
      let start=current?.start;
      if(r.state==='pending'||r.state==='revoking'){
        pending.add(key);
        if(!starts.has(key))starts.set(key,Date.now());
        if(!current&&Date.now()<deadline)start=starts.get(key);
      }
      const label=t(current?.label||r.state);
      if(state.firstElementChild.textContent!==label)state.firstElementChild.textContent=label;
      showClock(state,start);
    }
    for(const key of starts.keys())if(!pending.has(key))starts.delete(key);
    if(!clocks.size){stopClocks();return;}
    tick();
    if(ticker===null)ticker=setInterval(tick,1000);
  }
  const shared=document.getElementById('srDirectSettings');
  const original=shared?.nextSibling;
  const parent=shared?.parentNode;
  const cards=new Map();
  function routesChanged(){
    if(!enabled)return;
    direct=countries();directVersion++;link=null;render();
  }
  shared?.addEventListener('change',routesChanged);
  const secrets=new Map();
  function reset(){
    stopClocks();starts.clear();operation=null;
    generation++;clearTimeout(timer);enabled=false;working=false;rows=[];draft='';displayName='';link=null;msg='';secrets.clear();
    if(shared&&parent&&shared.parentNode!==parent)parent.insertBefore(shared,original);
    ui=null;cards.clear();polling++;background=false;loginBase='';chosen=null;
    root.replaceChildren();root.hidden=true;legacy.open=true;legacy.querySelector('summary').hidden=true;
  }
  function status(key){
    msg=key;
    render();
  }
  function keyOf(r){return r.id+'/'+r.revision;}
  function file(r,pw){
    const text=TolfShadowrocketConfig.build(r.username,pw,false,direct).split('\n').map(l=>
      l.startsWith('TOLF_Saint_Petersburg = openconnect,')?l.replace('user='+r.username+',','user='+r.spb+','):l
    ).join('\n').replace('Contains your account password.','Contains your VPN password.');
    if(!/^tolf-oc-[0-9a-f]{32}$/.test(r.spb)||text.split('user='+r.spb+',').length!==2||text.split('user='+r.username+',').length!==4)throw Error('template');
    return new File([text],'TOLF_Shadowrocket_'+r.username+'.conf',{type:'text/plain;charset=utf-8'});
  }
  function post(body){return apiRequest(path,{method:'POST',body:JSON.stringify(body),cache:'no-store',timeoutMs:30000});}
  async function prepare(r,pw,gen,ticket=polling){
    const version=directVersion;
    const res=await post({action:'link',id:r.id,revision:r.revision,password:pw,directCountries:direct});
    if(gen!==generation||version!==directVersion||ticket!==polling)return;
    const prefix='https://config.tolf.is/shadowrocket-install/';
    if(typeof res.url!=='string'||!res.url.startsWith(prefix)||!res.url.endsWith('/'+file(r,pw).name)||
       !/^[A-Za-z0-9_-]{43}$/.test(res.url.slice(prefix.length).split('/')[0])||res.url.slice(prefix.length).split('/').length!==2||
       !Number.isInteger(res.expiresIn)||res.expiresIn<1||res.expiresIn>300)throw Error('link');
    secrets.set(keyOf(r),pw);
    const current={key:keyOf(r),href:'shadowrocket://config/add/'+res.url,until:Date.now()+res.expiresIn*1000};
    link=current;
    setTimeout(()=>{if(link===current){link=null;render();}},res.expiresIn*1000);
  }
  async function refresh(gen,auto=false,ticket=polling){
    const data=await apiRequest(path,{cache:'no-store',timeoutMs:15000});
    if(gen!==generation||ticket!==polling)return;
    if(!data.enabled){reset();return;}
    displayName=typeof data.displayName==='string'?data.displayName.trim():'';
    const prev=rows;rows=data.devices;
    for(const k of secrets.keys())if(!rows.some(r=>keyOf(r)===k))secrets.delete(k);
    if(prev.some(p=>p.state==='revoking'&&!rows.some(r=>p.id===r.id)))msg='revoked';
    if(auto&&!link){
      const ready=rows.find(r=>r.state==='active'&&secrets.has(keyOf(r))&&prev.some(p=>p.id===r.id&&p.state==='pending'));
      if(ready)await prepare(ready,secrets.get(keyOf(ready)),gen);
    }
  }
  function schedule(){
    clearTimeout(timer);
    if(!enabled||!rows.some(r=>r.state!=='active'))return;
    if(Date.now()>=deadline){if(!msg)msg='slow';return;}
    timer=setTimeout(poll,6500);
  }
  async function poll(){
    if(working||background||!enabled)return;
    if(document.hidden||root.hidden){schedule();return;}
    const gen=generation,ticket=++polling;
    background=true;
    try{
      await refresh(gen,true,ticket);
      if(gen===generation&&ticket===polling&&msg==='offline')msg='';
    }catch{
      if(gen===generation&&ticket===polling)msg='offline';
    }finally{
      if(gen===generation&&ticket===polling){
        background=false;schedule();render();
      }
    }
  }
  async function job(fn,progress=null){
    if(working||!enabled)return;
    clearTimeout(timer);polling++;background=false;
    operation=progress?{...progress,start:Date.now()}:null;
    const gen=generation;working=true;msg='';render();
    try{await fn(gen);}
    catch(e){if(gen===generation)msg=({sr_username_taken:'taken',sr_username:'invalid',sr_duplicate:'dup',sr_limit:'limit',too_many_attempts:'rate',sr_invalid:'badFile',invalid_file:'badFile'})[e.message]||'error';}
    finally{if(gen===generation){
      operation=null;working=false;schedule();render();
    }}
  }
  function reload(){deadline=Date.now()+150000;return job(g=>refresh(g,true));}
  function suggested(){
    const part=draft.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
    if(!loginBase||!draft.trim())return '';
    const base=loginBase.slice(0,22);
    const stem=(base+'.'+(part||'vpn')).slice(0,32);
    let name=stem;
    for(let i=2;rows.some(row=>row.username===name);i++){
      const suffix='-'+i;
      name=stem.slice(0,32-suffix.length)+suffix;
    }
    return name;
  }
  function mutate(action,r){
    if(r&&!window.confirm(titleFor(r)+'\n\n'+t(action==='rotate'?'askRotate':'askRevoke')))return;
    if(action==='create'&&!draft.trim())return;
    const username=ui.login.value.trim().toLowerCase();
    if(action==='create'&&(!/^[a-z0-9][a-z0-9_.-]{2,31}$/.test(username)||/^(sr-|tolf-oc-)/.test(username))){
      status('invalid');ui.login.focus();return;
    }
    return job(async gen=>{
      const answer=await post(r?{action,id:r.id,revision:r.revision}:{action,label:draft.trim(),username});
      if(gen!==generation)return;
      link=null;
      if(r)secrets.delete(keyOf(r));
      else {draft='';chosen=null;}
      const device=answer.device;
      starts.set(keyOf(device)+'/'+device.state,operation.start);
      rows=rows.filter(old=>old.id!==device.id).concat(device);
      if(action!=='revoke')secrets.set(keyOf(device),answer.password);
      deadline=Date.now()+150000;
      await refresh(gen,true);
    },{id:r?.id,label:({create:'creating',rotate:'rotating',revoke:'revoking'})[action]});
  }
  const paths={
    copy:'M9 10a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1Z M15 6V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h2',
    done:'M4 13l5 5L20 6',
    show:'M2 12Q12 -4 22 12Q12 28 2 12Z M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
    hide:'M3 3l18 18 M9.5 4.7Q17 3 22 12q-1 2-3.1 4 M15.5 19Q7 22 2 12q1-2 3.2-4.3 M9 10a3.5 3.5 0 0 0 5 5'
  };
  function icon(button,action,key){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',paths[action]);svg.append(path);button.replaceChildren(svg);
    button.title=t(action)+' · '+t(key);button.setAttribute('aria-label',button.title);
    button.dataset.icon=action;
  }
  function field(key,value,hidden=false){
    const box=el('div','sr-field'),row=el('div','sr-d-line'),input=el('input');
    input.type=hidden?'password':'text';input.readOnly=true;input.autocomplete='off';input.spellcheck=false;
    input.setAttribute('aria-label',t(key));input.value=value||'';
    box.append(el('span','',t(key)),row);
    row.append(input);
    if(!value){input.placeholder=t('fromFile');return box;}
    if(hidden){
      row.classList.add('sr-d-secret');
      const toggle=btn('show',()=>{
        input.type=input.type==='password'?'text':'password';
        icon(toggle,input.type==='password'?'show':'hide',key);
      },'sr-d-icon sr-d-eye');
      icon(toggle,'show',key);row.append(toggle);
    }
    let feedback;
    const copy=btn('copy',async()=>{
      try{
        await navigator.clipboard.writeText(value);
        clearTimeout(feedback);icon(copy,'done',key);
        feedback=setTimeout(()=>icon(copy,'copy',key),1500);
      }catch{input.focus();input.select();status('nocopy');}
    },'sr-d-icon');
    icon(copy,'copy',key);row.append(copy);return box;
  }
  function titleFor(r){
    const norm=s=>s.trim().replace(/\s+/gu,' ').toLowerCase().replace(/ё/g,'е');
    const label=norm(r.label),owner=norm(displayName);
    return owner&&!label.includes(owner)?displayName+' · '+r.label:r.label;
  }
  function card(r){
    const box=el('article','sr-d-card'),pw=secrets.get(keyOf(r));
    const state=el('p','sr-d-state');state.dataset.state=r.state;
    state.append(el('span','',t(r.state)));
    box.append(el('h4','',titleFor(r)),state);
    if(r.state==='revoking')return box;
    const details=el('details','sr-d-credentials'),summary=el('summary','',t('details'));
    const fields=el('div','sr-d-fields');
    details.append(summary,fields);
    details.ontoggle=()=>{
      summary.textContent=t(details.open?'closeDetails':'details');
      fields.replaceChildren();
      if(!details.open)return;
      fields.append(field('user',r.username),field('passwordLabel',pw,true));
    };
    const actions=el('div','sr-actions');
    if(pw){
      box.append(note('private'));
      if(r.state==='active'){
        if(link?.key===keyOf(r)&&link.until>Date.now()){
          const a=el('a','button-link primary',t('install'));a.href=link.href;a.rel='noreferrer';
          a.onclick=e=>{if(working||link?.key!==keyOf(r)||Date.now()>=link.until)e.preventDefault();link=null;setTimeout(render,0);};
          actions.append(a);a.title=t('expiry');
        }else actions.append(btn('link',()=>job(g=>prepare(r,pw,g),{id:r.id,label:'preparing'}),'primary'));
      }
      actions.append(btn('download',()=>download(file(r,pw))));
    }else if(r.state==='active'){
      box.append(note('saved'));
      const picker=el('input');picker.type='file';picker.hidden=true;picker.accept='.conf,text/plain';
      picker.onchange=()=>{
        const f=picker.files[0];if(!f)return;
        job(async g=>{
          if(f.size>131072)throw Error('invalid_file');
          const line=(await f.text()).split(/\r?\n/).find(l=>l.startsWith('TOLF_Moscow = openconnect,')&&l.includes('user='+r.username+','));
          const match=line?.match(/, password=([A-Za-z0-9]{16}|[A-Za-z0-9_-]{32}),/);
          if(!match)throw Error('invalid_file');
          if(g===generation)await prepare(r,match[1],g);
        },{id:r.id,label:'preparing'});
      };
      actions.append(picker,btn('file',()=>picker.click()));
    }
    const manage=el('div','sr-actions sr-d-manage');
    if(r.state==='active')manage.append(btn('rotate',()=>mutate('rotate',r)));
    manage.append(btn('revoke',()=>mutate('revoke',r),'secondary sr-d-revoke'));
    box.append(actions,manage,details);return box;
  }
  function render(){
    if(!enabled)return;
    const lang=document.documentElement.lang;
    if(!ui||ui.lang!==lang)mount(lang);
    const message=operation?(operation.id?'':t(operation.label)):working?t('wait'):msg?t(msg):'';
    if(ui.message.textContent!==message)ui.message.textContent=message;
    if(ui.notice.hidden!==!message)ui.notice.hidden=!message;
    const retry=!working&&['error','slow','offline'].includes(msg);
    if(retry&&!ui.retry.parentNode)ui.notice.after(ui.retry);
    if(!retry&&ui.retry.parentNode)ui.retry.remove();
    if(ui.input.value!==draft)ui.input.value=draft;
    const candidate=chosen??suggested();
    if(ui.login.value!==candidate)ui.login.value=candidate;
    for(const [id,entry] of cards){
      if(!rows.some(r=>r.id===id)){entry.node.remove();cards.delete(id);}
    }
    let previous=retry?ui.retry:ui.notice;
    for(const r of rows){
      const key=keyOf(r),signature=JSON.stringify([r.state,r.revision,titleFor(r),secrets.has(key),link?.key===key?link.until:0]);
      let entry=cards.get(r.id);
      if(!entry||entry.signature!==signature){
        const node=card(r);
        if(entry)entry.node.replaceWith(node);
        entry={signature,node};cards.set(r.id,entry);
      }
      if(previous.nextElementSibling!==entry.node)previous.after(entry.node);
      previous=entry.node;
    }
    syncClocks();
    for(const item of root.querySelectorAll('button,input')){
      if(item.disabled!==working)item.disabled=working;
    }
  }
  function mount(lang){
    cards.clear();
    const form=el('form','sr-form'),label=el('label','sr-field'),input=el('input');
    input.type='text';input.value=draft;input.placeholder=t('placeholder');input.maxLength=48;input.required=true;
    const loginLabel=el('label','sr-field'),login=el('input');
    login.type='text';login.required=true;login.maxLength=32;login.autocomplete='off';login.autocapitalize='none';login.spellcheck=false;
    login.setAttribute('autocorrect','off');login.placeholder='alex.ipad';
    login.oninput=()=>{chosen=login.value;};
    loginLabel.append(el('span','',t('user')),login);
    input.autocomplete='off';input.oninput=()=>{draft=input.value;if(chosen===null)login.value=suggested();};
    label.append(el('span','',t('name')),input);
    const create=btn('add',null,'primary');create.type='submit';form.onsubmit=e=>{e.preventDefault();mutate('create');};
    form.append(label,loginLabel,create);
    const notice=el('p','sr-message sr-d-notice'),message=el('span');
    message.setAttribute('role','status');notice.append(message);
    const retry=btn('retry',reload,'secondary sr-d-retry');
    const children=[el('h3','',t('title')),note('intro')];
    if(shared)children.push(shared);
    root.replaceChildren(...children,form,notice);
    ui={lang,input,login,notice,message,retry};
  }
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  return {reset,start(login=''){
    reset();enabled=true;loginBase=typeof login==='string'?login:'';direct=countries();legacy.open=false;
    legacy.hidden=true;root.hidden=false;reload();
  },visible(v){root.hidden=!enabled||!v;legacy.hidden=!v||enabled;}};
}
window.tolfShadowDevices=mountShadowDevices;
})();
