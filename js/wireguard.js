(() => {
  'use strict';
  const parent = document.querySelector('#vpnCard .card-content');
  if (!parent) return;
  const panel = document.createElement('details');
  panel.id = 'wgRiga';
  panel.hidden = true;
  panel.innerHTML = `<summary>WireGuard <small></small></summary>
    <p class="wg-servers"></p>
    <p data-w="intro"></p>
    <p><a href="https://apps.apple.com/app/id6794257189" target="_blank" rel="noopener">Clash · iOS</a> &nbsp; <a href="https://github.com/concord-net/FlClash/releases" target="_blank" rel="noopener">FlClash · Android</a></p>
    <p data-w="help"></p>
    <p class="wg-old" data-w="legacyHelp" hidden></p>
    <label class="wg-select" hidden><span data-w="device"></span><select></select></label>
    <div class="wg-actions">
      <button type="button" class="primary" data-w="install" disabled hidden></button>
      <button type="button" class="secondary" data-w="create" disabled></button>
    </div>
    <button class="wg-copy" type="button" data-w="copy" disabled hidden></button>
    <p class="wg-hint" aria-live="polite"></p>
    <p role="status"></p><div class="wg-list"></div>`;
  parent.append(panel);

  const words={
    ru:{
      cities:{Riga:'Рига',Moscow:'Москва','Saint Petersburg':'Санкт-Петербург','New York':'Нью-Йорк'},
      servers:n=>n+' сервера',
      summary:(names,first)=>'В одном профиле доступны '+names+'. По умолчанию выбран сервер «'+first+'». В Clash → Proxies → TOLF выберите город вручную или нажмите Auto для автоматического выбора по задержке.',
      single:city=>'Профиль подключается к серверу «'+city+'».',
      intro:'В режиме Rule сайты в зонах .lv, .ru, .рф и .su открываются напрямую и видят ваш обычный IP. Остальные сайты открываются через выбранный сервер (IPv4). Нужна поддержка AmneziaWG 3.1.',
      help:'Установите подписку один раз. Для обновления серверов и правил в Clash нажмите Profiles → Update All. Храните ссылку и файл в секрете. Каждый из них даёт доступ к VPN.',
      legacyHelp:'У вас есть старые профили без подписки. Для перехода установите подписку один раз. После проверки можно удалить старые профили из Clash и отозвать их здесь.',
      device:'Подписка устройства', choose:'Выберите подписку', add:'＋ Новое устройство',
      start:'Установить в Clash', again:'Открыть в Clash', create:'Скачать YAML', copy:'Скопировать ссылку для Clash',
      plain:'Скопировать URL подписки', copied:'Вставьте ссылку в Profiles → Add Profile в Clash. Открывайте её только в Clash.',
      plainCopied:'Ссылка скопирована. Добавьте её в приложение как подписку.',
      copyError:'Копирование недоступно. Попробуйте открыть Clash или скачать YAML.',
      static:'Файл YAML обновляется только вручную. Для Update All установите подписку по ссылке.',
      opening:'Нажмите «Открыть», только если Safari показывает Clash. Подтвердите импорт в течение пяти минут.',
      existing:'Используется прежняя ссылка. Чтобы обновить серверы и правила в Clash, нажмите Profiles → Update All.',
      active:'Подписка', old:'Без подписки', revoke:'Отозвать', ask:'Отключить VPN для выбранного профиля и отозвать его ссылку?',
      wait:'Активация…', ready:'Готов', seen:'Последнее подключение', limit:'Лимит в 10 профилей. Для нового устройства отзовите ненужный профиль.',
      offline:'Выдача профиля временно недоступна. Повторите попытку позже.', error:'Не удалось получить данные. Повторите попытку.', revoked:'Профиль отозван. Отключение займёт до минуты.',
      newHelp:'Для другого устройства создайте отдельную подписку.', retry:'Ссылка обновляется. Повторите нажатие.'
    },
    en:{
      cities:{},
      servers:n=>n+' servers',
      summary:(names,first)=>'One profile includes '+names+'. The default server is '+first+'. In Clash → Proxies → TOLF, select a city or choose Auto to switch by latency.',
      single:city=>'This WireGuard profile connects to '+city+'.',
      intro:'In Rule mode, .lv, .ru, .рф and .su sites connect directly and see your usual IP address. Other sites go through the selected server (IPv4). Requires AmneziaWG 3.1 support.',
      help:'Install the subscription once. Use Profiles → Update All in Clash to refresh the servers and rules. Keep the link and file private. Either grants VPN access.',
      legacyHelp:'You have older profiles without a subscription. Install a subscription once. After testing, you can delete the old profiles from Clash and revoke them here.',
      device:'Device subscription', choose:'Choose a subscription', add:'＋ New device',
      start:'Install in Clash', again:'Open in Clash', create:'Download YAML', copy:'Copy link for Clash',
      plain:'Copy subscription URL', copied:'Paste in Profiles → Add Profile. Open the link only in Clash.',
      plainCopied:'Link copied. Add it as a subscription in your app.',
      copyError:'Copy unavailable. Try opening Clash or downloading YAML.',
      static:'A YAML file needs manual updates. For Update All, install the subscription using its link.',
      opening:'Tap Open only if Safari shows Clash. Confirm the import within five minutes.',
      existing:'Using the same link. Refresh the servers and rules in Clash with Profiles → Update All.',
      active:'Subscription', old:'No subscription', revoke:'Revoke', ask:'Disconnect this profile and revoke its link?',
      wait:'Activating…', ready:'Ready', seen:'Last handshake', limit:'10 profiles in use. Revoke an unused profile before adding a device.',
      offline:'Profiles are temporarily unavailable. Please try again later.', error:'Unable to load data. Please try again.', revoked:'Profile revoked. Disconnection may take up to a minute.',
      newHelp:'Use a separate subscription for each additional device.', retry:'Refreshing the link. Tap again in a moment.'
    }
  };
  const language=()=>document.documentElement.lang.startsWith('ru')?'ru':'en';
  const t=k=>words[language()][k];
  // Existing subscriptions keep the original label even after adding more cities.
  const profileName=d=>d.label==='TOLF-'+d.id?d.label:'TOLF-Riga-'+d.id;
  const $=q=>panel.querySelector(q);
  const selector=$('select'), install=$('[data-w=install]'), issue=$('[data-w=create]');
  const copy=$('[data-w=copy]'), hint=$('.wg-hint'), status=$('[role=status]'), list=$('.wg-list');
  const ios=()=>typeof currentPlatform!=='undefined' && currentPlatform==='ios';
  const storage='tolf.wg.device.v1';
  const valid=s=>typeof s==='string' && /^[a-f0-9]{32}$/.test(s);
  function remembered(){
    try {const key=localStorage.getItem(storage); return valid(key)?key:'';} catch {return '';}
  }
  function remember(key){
    // Public, non-authorizing preference only. Never persist URLs or private keys.
    try {if(key) localStorage.setItem(storage,key); else localStorage.removeItem(storage);} catch {}
  }
  const randomSlot=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  let signed=false, slot='', explicit=false, link=null, data=null, timer=0, seq=0, busy=false;
  const active=()=>data?.devices.find(d=>slot && d.slot===slot);
  const subscriptions=()=>data?.devices.filter(d=>valid(d.slot))||[];
  const eligible=()=>!!(signed && slot && data?.ready && (active() || data.devices.length<10));
  const open=()=>signed && panel.open && !document.hidden;
  function locked(){
    return busy || !eligible() || !link || link.slot!==slot || link.until<=Date.now();
  }
  function controls(){
    install.hidden=!ios();
    copy.hidden=typeof navigator.clipboard?.writeText!=='function';
    issue.className=ios()?'secondary':'primary';
    copy.textContent=t(ios()?'copy':'plain');
    install.textContent=t(active()?'again':'start');
    install.disabled=issue.disabled=copy.disabled=locked();
    selector.disabled=busy;
  }
  function translate(){
    panel.querySelectorAll('[data-w]').forEach(el=>{
      if(el!==install) el.textContent=t(el.dataset.w);
    });
    controls();
  }
  function cancel(){
    ++seq;
    clearTimeout(timer);
    link=null;
    hint.textContent='';
    controls();
  }
  function showDevices(){
    const cities=Array.isArray(data.cities)&&data.cities.length?data.cities:['Riga'];
    const names=cities.map(city=>t('cities')[city]||city);
    $('summary small').textContent='· '+(names.length===1?names[0]:t('servers')(names.length));
    $('.wg-servers').textContent=names.length===1?t('single')(names[0]):
      t('summary')(new Intl.ListFormat(language()).format(names),names[0]);
    const subs=subscriptions();
    // An unrecognized browser must not silently reuse a different device's VPN key.
    if (!active() && !explicit) {
      if (subs.length) slot='';
      else if (!slot) { slot=remembered()||randomSlot(); remember(slot); }
    }
    if (active()) explicit=false;
    const choices=[];
    if (!slot) choices.push(new Option(t('choose'),''));
    for (const d of subs) choices.push(new Option(profileName(d),d.slot));
    if(data.devices.length<10) choices.push(new Option(t('add'),'new'));
    const next=active()?slot:slot?'new':'';
    const signature=JSON.stringify(choices.map(o=>[o.value,o.text]));
    if (selector.dataset.options!==signature) {
      selector.replaceChildren(...choices);
      selector.dataset.options=signature;
    }
    selector.value=next;
    $('.wg-select').hidden=!subs.length;
    $('.wg-old').hidden=!data.devices.some(d=>!d.slot);
    status.textContent=!data.ready?t('offline'):!active()&&data.devices.length>=10?t('limit'):
      !slot?t('choose'):active()?t('existing'):subs.length?t('newHelp'):'';
    list.replaceChildren();
    for(const d of data.devices){
      const row=document.createElement('div'), label=document.createElement('span');
      label.textContent=profileName(d);
      const state=document.createElement('small');
      state.textContent=t(d.slot?'active':'old')+' · '+(d.handshake?t('seen')+' '+new Date(d.handshake*1000).toLocaleString():t(d.synced?'ready':'wait'));
      label.append(state);
      const revoke=document.createElement('button');
      revoke.type='button'; revoke.className='secondary'; revoke.textContent=t('revoke');
      revoke.onclick=()=>{if(confirm(profileName(d)+'\n'+t('ask'))) revokeDevice(d);};
      row.append(label,revoke); list.append(row);
    }
    controls();
  }
  async function request(path,method='GET'){
    const response=await fetch(API+'/wireguard/'+path,{method,credentials:'include',cache:'no-store',signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw response.status;
    return response.json();
  }
  async function refresh(){
    clearTimeout(timer);
    if(!signed || busy) return;
    const run=++seq;
    try {
      const result=await request('devices');
      if(run!==seq) return;
      const wasActive=active();
      data=result;
      if(wasActive && !active()){
        link=null; explicit=false; slot=''; remember('');
      }
      panel.hidden=false;
      showDevices();
      if(!open() || !eligible()){
        link=null;controls();return;
      }
      if(link && link.slot===slot && link.until>Date.now()+20000 && link.active===!!active()) return;
      link=null; controls();
      const start=Date.now();
      const grant=await request('clash-link?slot='+slot+(explicit?'&new=1':''),'POST');
      if(run!==seq || !open()) return;
      if(grant.slot!==slot || !/^[A-Za-z0-9_-]{43}$/.test(grant.ticket) ||
         !/^[a-f0-9]{16}$/.test(grant.id) || !Number.isInteger(grant.ttl) || grant.ttl<1 || grant.ttl>300) throw Error();
      const url=API+'/wireguard/TOLF-Riga.yaml?ticket='+grant.ticket;
      link={slot,label:profileName(grant),active:grant.subscription,url,until:start+grant.ttl*1000,
        uri:'clashmeta://install-config?rules=original&url='+encodeURIComponent(url)};
      controls();
    } catch(e){
      if(run!==seq) return;
      link=null;controls();
      if(e===401 || e===403){account(null);return;}
      status.textContent=t(e===409?'limit':'error');
    } finally {
      if(run===seq && open()) timer=setTimeout(refresh,10000);
    }
  }
  selector.onchange=()=>{
    cancel();
    explicit=selector.value==='new';
    slot=explicit?randomSlot():selector.value;
    if(slot && !explicit) remember(slot);
    showDevices();refresh();
  };
  function action(){
    if(!open() || busy) return null;
    if(locked()){ hint.textContent=t('retry'); refresh(); return null; }
    remember(slot);
    return link;
  }
  install.onclick=()=>{
    const target=action();
    if(!ios() || !target) return;
    hint.textContent=t(target.active?'existing':'opening');
    // Keep the navigation inside the Safari gesture. Repeated taps reuse the URL.
    install.disabled=true;
    const now=++seq;
    clearTimeout(timer);
    timer=setTimeout(()=>{if(now===seq) refresh();},1700);
    window.location.assign(target.uri);
  };
  copy.onclick=async()=>{
    const target=action();
    if(!target) return;
    const useClash=ios();
    try {
      await navigator.clipboard.writeText(useClash?target.uri:target.url);
      if(link===target) hint.textContent=t(useClash?'copied':'plainCopied');
    } catch { if(link===target) hint.textContent=t('copyError'); }
  };
  issue.onclick=async()=>{
    const target=action();
    if(!target) return;
    const run=++seq;
    clearTimeout(timer);busy=true;controls();
    try {
      const res=await fetch(target.url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(15000)});
      if(!res.ok) throw Error();
      const blob=await res.blob();
      if(run!==seq || !blob.size) return;
      const a=document.createElement('a');
      const url=URL.createObjectURL(blob);
      a.href=url; a.download=target.label+'.yaml';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      hint.textContent=t('static');
    } catch { if(run===seq) hint.textContent=t('error'); }
    finally {if(run===seq){busy=false;refresh();}}
  };
  async function revokeDevice(d){
    if(!signed || busy) return;
    cancel(); busy=true; controls();
    const run=seq;
    try {
      const res=await fetch(API+'/wireguard/revoke/'+d.id,{method:'POST',credentials:'include',cache:'no-store',signal:AbortSignal.timeout(15000)});
      if(!res.ok) throw Error();
      if(run!==seq) return;
      if(d.slot && d.slot===slot){remember('');slot='';explicit=false;}
      hint.textContent=t('revoked');
    } catch { if(run===seq) hint.textContent=t('error'); }
    finally { if(run===seq){busy=false;refresh();} }
  }
  function account(value){
    busy=false;cancel();signed=!!value?.authenticated;data=null;
    explicit=false;slot=remembered();panel.hidden=true;panel.open=false;
    list.replaceChildren();selector.replaceChildren();delete selector.dataset.options;
    status.textContent='';controls();if(signed) refresh();
  }
  function suspend(){
    cancel();busy=false;
  }
  function resume(){ if(signed && !document.hidden) refresh(); }
  panel.ontoggle=()=>{if(panel.open) refresh();else if(!busy) cancel();};
  window.addEventListener('tolf:account-state',e=>account(e.detail));
  window.addEventListener('vpnplatformchange',()=>{translate();if(open()) refresh();});
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',resume);
  new MutationObserver(()=>{translate();if(data) showDevices();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  translate();
  account(window.tolfAccountState);
})();
