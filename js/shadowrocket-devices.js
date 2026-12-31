(()=>{
'use strict';
const srTexts={
ru:{
 title:'Доступы Shadowrocket',intro:'Логин и пароль AnyConnect войдут в файл настройки.',taken:'Такой логин уже занят. Измени название устройства.',invalid:'Укажи название устройства с буквами или цифрами. Логин с названием устройства должен уместиться в 32 знака.',unavailable:'Не сохранён',passwordLabel:'Пароль',
 name:'Название устройства',placeholder:'Например, iPad',add:'Создать доступ',
 details:'Показать реквизиты подключения',closeDetails:'Скрыть реквизиты подключения',active:'Доступ активен',pending:'Настраиваем доступ на четырёх серверах',revoking:'Отзываем доступ',slow:'Ждём подтверждения от серверов. Проверь статус позже.',retry:'Проверить ещё раз',
 user:'Логин',show:'Показать',hide:'Скрыть',copy:'Копировать',done:'Скопировано',
 private:'Сохрани файл в надёжном месте. В нём есть пароль.',
 install:'Установить в Shadowrocket',link:'Подготовить установку',download:'Загрузить',rotate:'Сменить пароль',revoke:'Отозвать доступ',
 askRotate:'Сменить пароль AnyConnect? После синхронизации установи новую конфигурацию. Старый файл перестанет работать.',
 askRevoke:'Отозвать доступ только этого устройства? Его соединение будет отключено.',
 wait:'Подожди…',error:'Не удалось получить подтверждение от сервера.',dup:'Такое название уже занято.',limit:'Достигнут лимит профилей.',rate:'Слишком много попыток. Попробуй позже.',expiry:'Ссылка одноразовая и действует 5 минут.',revoked:'Доступ отозван.',offline:'Проверь подключение и обнови статус.',nocopy:'Выдели и скопируй значение вручную.'
},
en:{
 title:'Shadowrocket devices',intro:'The configuration file includes your AnyConnect username and password.',taken:'Username already taken. Change the device name.',invalid:'Use letters or digits in the device name. The full username must fit in 32 characters.',unavailable:'Not saved',passwordLabel:'Password',
 name:'Device name',placeholder:'For example, iPad',add:'Create access',
 details:'Show connection details',closeDetails:'Hide connection details',active:'Access active',pending:'Setting up access on four servers',revoking:'Revoking access',slow:'Still waiting for the servers. Check the status later.',retry:'Try again',
 user:'Username',show:'Show',hide:'Hide',copy:'Copy',done:'Copied',
 private:'Save the file securely. It contains your password.',
 install:'Install in Shadowrocket',link:'Prepare installation',download:'Download',rotate:'Change password',revoke:'Revoke access',
 askRotate:'Change the AnyConnect password? After synchronization, install the new configuration. The old file will stop working.',
 askRevoke:'Revoke access for this device only? Its connection will be closed.',
 wait:'Please wait…',error:'The server has not confirmed the result.',dup:'This device name is taken.',limit:'Profile limit reached.',rate:'Too many attempts. Try later.',expiry:'The single-use link expires in 5 minutes.',revoked:'Access revoked.',offline:'Check your connection and refresh the status.',nocopy:'Select and copy the value manually.'
},
lv:{
 title:'Shadowrocket ierīces',intro:'AnyConnect lietotājvārds un parole būs konfigurācijas failā.',taken:'Lietotājvārds jau ir aizņemts. Maini ierīces nosaukumu.',invalid:'Ierīces nosaukumā izmanto burtus vai ciparus. Kopējais lietotājvārda garums nedrīkst pārsniegt 32 rakstzīmes.',unavailable:'Nav saglabāta',passwordLabel:'Parole',
 name:'Ierīces nosaukums',placeholder:'Piemēram, iPad',add:'Izveidot piekļuvi',
 details:'Rādīt savienojuma datus',closeDetails:'Paslēpt savienojuma datus',active:'Piekļuve aktīva',pending:'Iestatām piekļuvi četriem serveriem',revoking:'Piekļuve tiek atsaukta',slow:'Gaidām serveru apstiprinājumu. Pārbaudi statusu vēlāk.',retry:'Pārbaudīt vēlreiz',
 user:'Lietotājvārds',show:'Rādīt',hide:'Slēpt',copy:'Kopēt',done:'Nokopēts',
 private:'Glabā failu drošā vietā. Tajā ir parole.',
 install:'Instalēt Shadowrocket',link:'Sagatavot instalēšanu',download:'Lejupielādēt',rotate:'Mainīt paroli',revoke:'Atsaukt piekļuvi',
 askRotate:'Vai mainīt šīs AnyConnect paroli? Pēc sinhronizācijas instalē jauno konfigurāciju. Vecais fails vairs nedarbosies.',
 askRevoke:'Vai atsaukt tikai šīs ierīces piekļuvi? Savienojums tiks pārtraukts.',
 wait:'Lūdzu, uzgaidi…',error:'Serveris vēl nav apstiprinājis rezultātu.',dup:'Ierīces nosaukums jau tiek lietots.',limit:'Sasniegts profilu limits.',rate:'Pārāk daudz mēģinājumu. Mēģini vēlāk.',expiry:'Vienreizējā saite ir derīga 5 minūtes.',revoked:'Piekļuve atsaukta.',offline:'Pārbaudi savienojumu un atjaunini statusu.',nocopy:'Atlasi un nokopē vērtību manuāli.'
}};
function mountShadowDevices(root,legacy,apiRequest,shareConfiguration,selectedRouting){
  const path='/oc/shadowrocket/devices';
  const t=k=>(srTexts[document.documentElement.lang]||srTexts.en)[k];
  const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n;};
  const btn=(key,fn,cls='secondary')=>{const n=el('button',cls,t(key));n.type='button';n.onclick=fn;return n;};
  const note=k=>el('p','sr-note',t(k));
  let generation=0,enabled=false,working=false,timer,deadline=0,rows=[],draft='',msg='',routing=null,link=null;
  let displayName='',ui=null,background=false,directVersion=0;
  let loginBase='';
  let polling=0,operation=null;
  function finishProgress(){
    operation?.finish?.();
    operation=null;
  }
  // Keep the site's dialog open across polls for the requested device only.
  function syncProgress(){
    if(!operation||working)return;
    const pending=rows.some(r=>r.id===operation.id&&r.revision===operation.revision&&
      (r.state==='pending'||r.state==='revoking'));
    if(!pending||Date.now()>=deadline||['error','offline','slow'].includes(msg))finishProgress();
  }
  const shared=document.getElementById('srDirectSettings');
  const original=shared?.nextSibling;
  const parent=shared?.parentNode;
  const cards=new Map();
  function routesChanged(){
    if(!enabled)return;
    routing=selectedRouting();directVersion++;link=null;render();
  }
  shared?.addEventListener('change',routesChanged);
  const secrets=new Map();
  function reset(){
    finishProgress();
    generation++;clearTimeout(timer);enabled=false;working=false;rows=[];draft='';displayName='';link=null;msg='';secrets.clear();
    if(shared&&parent&&shared.parentNode!==parent)parent.insertBefore(shared,original);
    ui=null;cards.clear();polling++;background=false;loginBase='';
    root.replaceChildren();root.hidden=true;legacy.open=true;legacy.querySelector('summary').hidden=true;
  }
  function status(key){
    msg=key;
    render();
  }
  function keyOf(r){return r.id+'/'+r.revision;}
  function file(r,pw){
    const text=TolfShadowrocketConfig.build(r.username,pw,false,routing.directCountries,routing.keepCountries).split('\n').map(l=>
      l.startsWith('TOLF_Saint_Petersburg = openconnect,')?l.replace('user='+r.username+',','user='+r.spb+','):l
    ).join('\n').replace('Contains your account password.','Contains your VPN password.');
    if(!/^tolf-oc-[0-9a-f]{32}$/.test(r.spb)||text.split('user='+r.spb+',').length!==2||text.split('user='+r.username+',').length!==4)throw Error('template');
    return new File([text],TolfShadowrocketConfig.fileName,{type:'text/plain'});
  }
  function post(body){return apiRequest(path,{method:'POST',body:JSON.stringify(body),cache:'no-store',timeoutMs:30000});}
  async function prepare(r,pw,gen,ticket=polling){
    const version=directVersion;
    const res=await post({action:'link',id:r.id,revision:r.revision,password:pw,...routing});
    if(gen!==generation||version!==directVersion||ticket!==polling)return;
    const prefix='https://config.tolf.is/shadowrocket-install/';
    if(typeof res.url!=='string'||!res.url.startsWith(prefix)||!res.url.endsWith('/'+encodeURIComponent(TolfShadowrocketConfig.fileName))||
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
    if(Date.now()>=deadline){if(!msg)msg='slow';finishProgress();return;}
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
  async function job(fn,kind=null){
    if(working||!enabled)return;
    clearTimeout(timer);polling++;background=false;
    finishProgress();
    if(kind)operation={finish:window.tolfProgress?.(kind)};
    const gen=generation;working=true;msg='';render();
    try{await fn(gen);}
    catch(e){if(gen===generation)msg=({sr_username_taken:'taken',sr_username:'invalid',sr_duplicate:'dup',sr_limit:'limit',too_many_attempts:'rate',sr_invalid:'error'})[e.message]||'error';}
    finally{if(gen===generation){
      working=false;schedule();render();
    }}
  }
  function reload(){deadline=Date.now()+150000;return job(g=>refresh(g,true));}
  // Mirror the server's device_login. Keep the account name intact.
  const translit=new Map(Array.from('абвгдеёжзийклмнопрстуфхцчшщъыьэюя',(c,i)=>[c,
    ['a','b','v','g','d','e','yo','zh','z','i','y','k','l','m','n','o','p','r','s','t','u','f','kh','ts','ch','sh','shch','','y','','e','yu','ya'][i]]));
  function deviceLogin(){
    if(!draft.trim())return loginBase;
    const suffix=Array.from(draft.trim().normalize('NFC').toLowerCase(),c=>translit.get(c)??c)
      .join('').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
    return suffix?loginBase+'.'+suffix:'';
  }
  function mutate(action,r){
    if(r&&!window.confirm(titleFor(r)+'\n\n'+t(action==='rotate'?'askRotate':'askRevoke')))return;
    const username=deviceLogin();
    if(action==='create'&&(!draft.trim()||!loginBase||!username||username.length>32)){
      status('invalid');ui.input.focus();return;
    }
    return job(async gen=>{
      const answer=await post(r?{action,id:r.id,revision:r.revision}:{action,label:draft.trim(),username});
      if(gen!==generation)return;
      link=null;
      if(r)secrets.delete(keyOf(r));
      else draft='';
      const device=answer.device;
      operation.id=device.id;operation.revision=device.revision;
      rows=rows.filter(old=>old.id!==device.id).concat(device);
      if(action!=='revoke')secrets.set(keyOf(device),answer.password);
      deadline=Date.now()+150000;
      await refresh(gen,true);
    },({create:'access',rotate:'settings',revoke:'revoke'})[action]);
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
    if(!value){input.placeholder=t('unavailable');return box;}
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
        }else actions.append(btn('link',()=>job(g=>prepare(r,pw,g),'link'),'primary'));
      }
      actions.append(btn('download',()=>shareConfiguration(file(r,pw))));
      box.append(actions);
    }
    const manage=el('div','sr-actions sr-d-manage');
    if(r.state==='active')manage.append(btn('rotate',()=>mutate('rotate',r)));
    manage.append(btn('revoke',()=>mutate('revoke',r),'secondary sr-d-revoke'));
    box.append(manage,details);return box;
  }
  function render(){
    if(!enabled)return;
    const lang=document.documentElement.lang;
    if(!ui||ui.lang!==lang)mount(lang);
    syncProgress();
    const message=working&&!operation?.finish?t('wait'):msg?t(msg):'';
    if(ui.message.textContent!==message)ui.message.textContent=message;
    if(ui.notice.hidden!==!message)ui.notice.hidden=!message;
    const retry=!working&&['error','slow','offline'].includes(msg);
    if(retry&&!ui.retry.parentNode)ui.notice.after(ui.retry);
    if(!retry&&ui.retry.parentNode)ui.retry.remove();
    if(ui.input.value!==draft)ui.input.value=draft;
    const candidate=deviceLogin();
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
    for(const item of root.querySelectorAll('button,input')){
      if(item.disabled!==working)item.disabled=working;
    }
  }
  function mount(lang){
    cards.clear();
    const form=el('form','sr-form'),label=el('label','sr-field'),input=el('input');
    input.type='text';input.value=draft;input.placeholder=t('placeholder');input.maxLength=48;input.required=true;
    const loginLabel=el('label','sr-field'),login=el('input');
    login.type='text';login.readOnly=true;login.autocomplete='off';login.spellcheck=false;
    loginLabel.append(el('span','',t('user')),login);
    input.autocomplete='off';input.oninput=()=>{
      draft=input.value;login.value=deviceLogin();
      if(['taken','invalid','dup'].includes(msg))status('');
    };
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
    reset();if(!login||typeof login!=='string')return;enabled=true;loginBase=login;routing=selectedRouting();legacy.open=false;
    legacy.hidden=true;root.hidden=false;reload();
  },visible(v){root.hidden=!enabled||!v;legacy.hidden=!v||enabled;}};
}
window.tolfShadowDevices=mountShadowDevices;
})();
