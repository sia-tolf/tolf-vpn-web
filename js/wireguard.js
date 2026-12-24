(() => {
  'use strict';
  const parent = document.querySelector('#vpnCard .card-content');
  if (!parent) return;
  const panel = document.createElement('details');
  panel.id = 'wgRiga';
  panel.hidden = true;
  panel.innerHTML = `<summary><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="8" cy="8" r="5"/><path d="M12 12l9 9m-3-3 3-3m-6 0 2-2"/></svg><span class="ios-manual-client-copy"><strong>Clash</strong> <small data-w="subtitle"></small></span></summary>
    <label class="wg-select wg-variant" hidden><span data-w="variant"></span><select class="wg-mode">
      <option value="obfuscated" data-w="obfuscated"></option><option value="standard" data-w="standard"></option>
    </select></label>
    <div class="vpn-client-install-row" hidden>
      <a class="button-link secondary" href="https://apps.apple.com/app/id6794257189" target="_blank" rel="noopener noreferrer" data-w="getApp"></a>
      <label class="sr-check"><input id="wgInstalled" type="checkbox" aria-controls="wgSubscription"><span data-w="installed"></span></label>
    </div>
    <div id="wgSubscription" hidden>
    <p class="wg-old" data-w="legacyHelp" hidden></p>
    <label class="wg-select wg-device" hidden><span data-w="device"></span><select></select></label>

    <fieldset hidden><legend data-w="domains"></legend>
      <label><input type="checkbox" value="RU"><span><span data-w="ru"></span> <small data-w="recommended" hidden></small><small>.ru, .su, .рф</small></span></label>
      <label><input type="checkbox" value="LV"><span><span data-w="lv"></span> <small data-w="recommended" hidden></small><small>.lv</small></span></label>
    </fieldset>
    <p class="wg-route" aria-live="polite"></p>
    <details><summary data-w="info"></summary>
      <p data-w="geo" hidden></p><p data-w="intro"></p><p class="wg-servers"></p>
      <p data-w="help"></p><p data-w="static"></p>
    </details>
    <div class="wg-actions">
      <button type="button" class="primary" data-w="install" disabled hidden></button>
      <button type="button" class="secondary" data-w="create" disabled></button>
    </div>
    <button class="wg-copy" type="button" data-w="plain" disabled hidden></button>
    <div class="wg-native" hidden><button type="button" class="secondary" data-w="native" disabled></button>
    <p data-w="nativeHelp"></p><a href="https://www.wireguard.com/install/" target="_blank" rel="noopener noreferrer" data-w="nativeApp"></a></div>
    <p class="wg-hint" aria-live="polite"></p>
    <p role="status"></p>
    <details><summary data-w="manual"></summary><p data-w="steps"></p></details><div class="wg-list"></div></div>
    <p class="wg-revoked" data-w="revoked" aria-live="polite" hidden></p>`;
  parent.append(panel);

  const words={
    ru:{
      variant:'Вариант WireGuard', obfuscated:'WireGuard с обфускацией', standard:'Стандартный WireGuard', native:'Скачать для WireGuard (4 сервера)', nativeHelp:'ZIP содержит четыре отдельных конфигурации для официального приложения WireGuard. Правила Clash для доменов здесь не применяются; туннель IPv4.', nativeApp:'Установить WireGuard',
      subtitle:'WireGuard · Гибкая маршрутизация', getApp:'Установить Clash', installed:'Clash установлен',
      cities:{Riga:'Рига',Moscow:'Москва','Saint Petersburg':'Санкт-Петербург','New York':'Нью-Йорк'},
      summary:(names,first)=>'В одном профиле доступны '+names+'. По умолчанию выбран сервер «'+first+'». Сменить сервер можно в Clash → Proxies → TOLF.',
      single:city=>'Профиль подключается к серверу «'+city+'».',
      domains:'Домены без VPN', ru:'Российские домены', lv:'Латвийские домены', recommended:'Рекомендуется',
      info:'Дополнительная информация', manual:'Ручная установка файла',
      steps:'В Clash откройте Profiles → Add Profile → Import File и выберите скачанный YAML. Выберите профиль TOLF, затем Home → Rule → START.',
      geo:'Рекомендация основана на IP. При включённом VPN может определиться страна сервера. В поездках ваш выбор сохраняется.',
      intro:'В режиме Rule действует выбор по окончанию домена, включая поддомены. Остальные сайты открываются через выбранный сервер (IPv4). Для варианта с обфускацией требуется клиент с поддержкой формата 3.1.',
      via:'В режиме Rule все сайты открываются через выбранный сервер.', bypass:'Ваш обычный IP видят сайты в зонах ',
      saved:'Сохранено. В Clash нажмите Profiles → Update All.', saving:'Сохраняем правила…', failed:'Не удалось подтвердить сохранение. Проверьте галочки и повторите выбор.',
      help:'Установите подписку один раз. Для обновления серверов и правил в Clash нажмите Profiles → Update All. Храните ссылку и файл в секрете. Каждый из них даёт доступ к VPN.',
      legacyHelp:'У вас есть старые профили без подписки. Для перехода установите подписку один раз. После проверки можно удалить старые профили из Clash и отозвать их здесь.',
      device:'Подписка устройства', choose:'Выберите подписку', add:'＋ Новое устройство',
      start:'Установить в Clash', again:'Открыть в Clash', create:'Скачать YAML',
      confirmDownload:'Не удалось открыть меню «Поделиться». Загрузить TOLF.yaml напрямую?', shareAgain:'Файл готов. Нажмите «Скачать YAML» ещё раз, чтобы открыть меню «Поделиться».',
      plain:'Скопировать URL подписки',
      plainCopied:'Ссылка скопирована. Добавьте её в приложение как подписку.',
      copyError:'Копирование недоступно. Попробуйте открыть Clash или скачать YAML.',
      static:'Файл YAML обновляется только вручную. Для Update All установите подписку по ссылке.',
      opening:'Нажмите «Открыть», только если Safari показывает Clash. Подтвердите импорт в течение пяти минут.',
      existing:'Используется прежняя ссылка. Чтобы обновить серверы и правила в Clash, нажмите Profiles → Update All.',
      active:'Подписка', old:'Без подписки', revoke:'Отозвать', ask:'Отключить VPN для выбранного профиля и отозвать его ссылку?',
      wait:'Активация…', ready:'Готов', seen:'Последнее подключение', limit:'Лимит в 10 профилей. Для нового устройства отзовите ненужный профиль.',
      offline:'Выдача профиля временно недоступна. Повторите попытку позже.', error:'Не удалось получить данные. Повторите попытку.', revoked:'Профиль отозван. Доступ к серверам отключится в течение минуты. Удалите отозванный профиль из приложения Clash вручную.',
      newVariantHelp:'Будет создан отдельный профиль. Действующие профили сохранятся.', newHelp:'Для другого устройства создайте отдельную подписку.', retry:'Ссылка обновляется. Повторите нажатие.'
    },
    en:{
      variant:'WireGuard variant', obfuscated:'WireGuard with obfuscation', standard:'Standard WireGuard', native:'Download for WireGuard (4 servers)', nativeHelp:'The ZIP contains four separate configurations for the official WireGuard app. Clash domain rules do not apply; IPv4 tunnel.', nativeApp:'Install WireGuard',
      subtitle:'WireGuard · Flexible routing', getApp:'Install Clash', installed:'Clash installed',
      cities:{},
      summary:(names,first)=>'One profile includes '+names+'. The default server is '+first+'. To switch servers, open Clash → Proxies → TOLF.',
      single:city=>'This WireGuard profile connects to '+city+'.',
      domains:'Domains without VPN', ru:'Russian domains', lv:'Latvian domains', recommended:'Recommended',
      info:'Additional information', manual:'Manual file installation',
      steps:'In Clash, use Profiles → Add Profile → Import File and select the downloaded YAML. Choose the TOLF profile, then Home → Rule → START.',
      geo:'The suggestion uses your IP, which may reflect your VPN server. Your choices stay the same when you travel.',
      intro:'Rule mode matches domain suffixes and subdomains. Other sites use the selected server (IPv4). Obfuscation requires a client supporting format 3.1.',
      via:'In Rule mode all sites use the selected server.', bypass:'Sites that see your regular IP include ',
      saved:'Saved. In Clash tap Profiles → Update All.', saving:'Saving rules…', failed:'Could not confirm the changes. Check the boxes and try again.',
      help:'Install the subscription once. Use Profiles → Update All in Clash to refresh the servers and rules. Keep the link and file private. Either grants VPN access.',
      legacyHelp:'You have older profiles without a subscription. Install a subscription once. After testing, you can delete the old profiles from Clash and revoke them here.',
      device:'Device subscription', choose:'Choose a subscription', add:'＋ New device',
      start:'Install in Clash', again:'Open in Clash', create:'Download YAML',
      confirmDownload:'Could not open the share sheet. Download TOLF.yaml directly?', shareAgain:'File ready. Tap Download YAML again to open the share sheet.',
      plain:'Copy subscription URL',
      plainCopied:'Link copied. Add it as a subscription in your app.',
      copyError:'Copy unavailable. Try opening Clash or downloading YAML.',
      static:'A YAML file needs manual updates. For Update All, install the subscription using its link.',
      opening:'Tap Open only if Safari shows Clash. Confirm the import within five minutes.',
      existing:'Using the same link. Refresh the servers and rules in Clash with Profiles → Update All.',
      active:'Subscription', old:'No subscription', revoke:'Revoke', ask:'Disconnect this profile and revoke its link?',
      wait:'Activating…', ready:'Ready', seen:'Last handshake', limit:'10 profiles in use. Revoke an unused profile before adding a device.',
      offline:'Profiles are temporarily unavailable. Please try again later.', error:'Unable to load data. Please try again.', revoked:'Profile revoked. Server access will end within a minute. Manually delete the revoked profile from Clash.',
      newVariantHelp:'A separate profile will be created. Existing profiles are preserved.', newHelp:'Use a separate subscription for each additional device.', retry:'Refreshing the link. Tap again in a moment.'
    }
  };
  words.lv={
      variant:'WireGuard variants', obfuscated:'WireGuard ar obfuskāciju', standard:'Standarta WireGuard', native:'Lejupielādēt WireGuard (4 serveri)', nativeHelp:'ZIP satur četras atsevišķas konfigurācijas oficiālajai WireGuard lietotnei. Clash domēnu noteikumi netiek lietoti; IPv4 tunelis.', nativeApp:'Instalēt WireGuard',
      subtitle:'WireGuard · Elastīga maršrutēšana', getApp:'Instalēt Clash', installed:'Clash ir instalēts',
    cities:{Riga:'Rīga',Moscow:'Maskava','Saint Petersburg':'Sanktpēterburga','New York':'Ņujorka'},
    summary:(names,first)=>'Pieejamie serveri ir '+names+'. Noklusējuma serveris ir '+first+'. Serveri var mainīt Clash → Proxies → TOLF.',
    single:city=>'Izvēlētais serveris ir '+city+'.', domains:'Domēni bez VPN',ru:'Krievijas domēni',lv:'Latvijas domēni',recommended:'Ieteicams',
    info:'Papildu informācija',manual:'Manuāla faila instalēšana',steps:'Clash sadaļā Profiles → Add Profile → Import File izvēlieties lejupielādēto YAML failu. Izvēlieties TOLF profilu un Home → Rule → START.',
    geo:'Ieteikums balstās uz IP adresi. VPN var uzrādīt servera valsti. Ceļojot izvēle nemainās.',
    intro:'Rule režīmā izvēle attiecas arī uz apakšdomēniem. Pārējās vietnes izmanto izvēlēto serveri (IPv4). Obfuskācijai nepieciešams klients ar 3.1 formāta atbalstu.',
    via:'Rule režīmā visas vietnes izmanto izvēlēto serveri.',bypass:'Jūsu parasto IP adresi redzēs ',
    saved:'Saglabāts. Clash nospiediet Profiles → Update All.',saving:'Saglabā noteikumus…',failed:'Neizdevās apstiprināt izmaiņas. Pārbaudiet izvēli un mēģiniet vēlreiz.',
    help:'Instalējiet abonementu vienreiz. Atjauniniet ar Profiles → Update All. Saite un fails dod piekļuvi VPN. Neizpaudiet tos.',
    legacyHelp:'Iepriekšējiem profiliem nav abonementa. Instalējiet abonementu un pēc pārbaudes atsauciet vecos profilus.',
    device:'Ierīces abonements',choose:'Izvēlieties abonementu',add:'＋ Jauna ierīce',start:'Instalēt Clash',again:'Atvērt Clash',create:'Lejupielādēt YAML',
      confirmDownload:'Neizdevās atvērt kopīgošanas izvēlni. Vai lejupielādēt TOLF.yaml tieši?', shareAgain:'Fails ir gatavs. Lai atvērtu kopīgošanas izvēlni, vēlreiz nospiediet «Lejupielādēt YAML».',
    plain:'Kopēt abonementa URL',plainCopied:'Saite nokopēta. Pievienojiet to kā abonementu.',
    copyError:'Neizdevās nokopēt. Atveriet Clash vai lejupielādējiet YAML.',static:'YAML fails jāatjaunina manuāli. Update All darbojas ar abonementa saiti.',
    opening:'Atveriet tikai tad, ja Safari norāda Clash. Apstipriniet piecu minūšu laikā.',existing:'Saite saglabāta. Atjauniniet Clash sadaļā Profiles → Update All.',
    active:'Abonements',old:'Bez abonementa',revoke:'Atsaukt',ask:'Atvienot profilu un atsaukt saiti?',wait:'Aktivizē…',ready:'Gatavs',seen:'Pēdējais savienojums',
    limit:'Sasniegts 10 profilu limits. Atsauciet nevajadzīgu profilu.',offline:'Profili īslaicīgi nav pieejami.',error:'Neizdevās ielādēt datus. Mēģiniet vēlreiz.',
    revoked:'Profils atsaukts. Piekļuve serveriem tiks pārtraukta minūtes laikā. Manuāli izdzēsiet atsaukto profilu lietotnē Clash.',newVariantHelp:'Tiks izveidots atsevišķs profils. Esošie profili tiks saglabāti.',newHelp:'Katrai ierīcei izmantojiet atsevišķu abonementu.',retry:'Saite tiek atjaunota. Mēģiniet vēlreiz.'
  };
  const language=()=>({ru:'ru',lv:'lv'})[document.documentElement.lang.slice(0,2)]||'en';
  const android=()=>typeof currentPlatform!=='undefined' && currentPlatform==='android';
  const t=k=>words[language()][k];
  // Keep the imported name short. Distinguish devices only in the management UI.
  const profileName=d=>{
    if(data.devices.length===1) return 'TOLF · '+t(d.variant || 'obfuscated');
    const stamp=new Date(d.created*1000).toLocaleString(language());
    const same=data.devices.filter(x=>x.created===d.created);
    return 'TOLF · '+t(d.variant || 'obfuscated')+' · '+stamp+(same.length>1?' ('+(same.indexOf(d)+1)+')':'');
  };
  const $=q=>panel.querySelector(q);
  const mode=$('.wg-mode'), native=$('[data-w=native]');
  const selector=$('.wg-device select'), install=$('[data-w=install]'), issue=$('[data-w=create]');
  const copy=$('[data-w=plain]'), hint=$('.wg-hint'), status=$('[role=status]'), list=$('.wg-list');
  const ios=()=>typeof currentPlatform!=='undefined' && currentPlatform==='ios';
  const installed=$('#wgInstalled'), setup=$('.vpn-client-install-row'), subscription=$('#wgSubscription');
  let confirmed=null;
  function showSetup(){
    setup.hidden=!ios();
    installed.checked=confirmed ?? subscriptions().length>0;
    installed.disabled=busy;
    subscription.hidden=ios() && !installed.checked && variant()!=='standard';
  }
  installed.onchange=()=>{
    confirmed=installed.checked;
    cancel();
    if(installed.checked && open()) refresh();
  };
  const storage='tolf.wg.device.v1';
  const valid=s=>typeof s==='string' && /^[a-f0-9]{32}$/.test(s);
  function remembered(){
    try {const key=localStorage.getItem(storage); return valid(key)?key:'';} catch {return '';}
  }
  function remember(key){
    // Public, non-authorizing preference only. Never persist URLs or private keys.
    try {if(key) localStorage.setItem(storage,key); else localStorage.removeItem(storage);} catch {}
  }
  function rememberedVariant(value){
    try {const key=localStorage.getItem(storage+'.'+value);return valid(key)?key:'';} catch{return '';}
  }
  function rememberVariant(value,key){
    if(!['standard','obfuscated'].includes(value) || !valid(key))return;
    try{localStorage.setItem(storage+'.'+value,key);}catch{}
  }
  let drafts={};
  const randomSlot=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  let signed=false, slot='', explicit=false, link=null, data=null, timer=0, seq=0, busy=false;
  const active=()=>data?.devices.find(d=>slot && d.slot===slot);
  const subscriptions=()=>data?.devices.filter(d=>valid(d.slot))||[];
  const variant=()=>active()?.variant || mode.value || 'obfuscated';
  const ready=()=>variant()==='standard'?data?.standardReady:data?.ready;
  const eligible=()=>!!(signed && !android() && !subscription.hidden && slot && ready() && (active() || data.devices.length<10));
  const open=()=>signed && !android() && panel.open && !document.hidden;
  function locked(){
    return busy || !eligible() || !link || link.slot!==slot || link.until<=Date.now();
  }
  const boxes=Array.from(panel.querySelectorAll('fieldset input'));
  let recommendation='', countryRun=0, pending=null;
  async function suggest(){
    if(recommendation || typeof apiRequest!=='function') return;
    const run=++countryRun;
    try{
      const info=await apiRequest('/client-country',{cache:'no-store'});
      if(run!==countryRun || !signed) return;
      recommendation=['RU','LV'].includes(info?.countryCode)?info.countryCode:'none';
      controls();
    }catch{}
  }
  function directView(){
    const codes=active()?.directCountries ?? link?.directCountries;
    const visible=!!slot && Array.isArray(codes);
    $('fieldset').hidden=!visible;
    $('fieldset').disabled=locked();
    $('[data-w=geo]').hidden=!visible || !boxes.some(b=>b.value===recommendation);
    for(const box of boxes){
      box.checked=visible && codes.includes(box.value);
      box.parentElement.querySelector('small').hidden=box.value!==recommendation;
    }
    const zones=boxes.filter(b=>b.checked).map(b=>b.parentElement.querySelector('small:last-child').textContent);
    $('.wg-route').textContent=!visible?'':zones.length?t('bypass')+zones.join(', ')+'.':t('via');
  }
  async function saveRules(countries){
    clearPrepared();
    const run=++seq, target=link;
    clearTimeout(timer);
    busy=true;installed.disabled=true;
    hint.textContent=t('saving');
    $('fieldset').disabled=selector.disabled=install.disabled=copy.disabled=issue.disabled=true;
    try{
      const res=await request('direct/'+target.id,'POST',{countries});
      if(run!==seq) return;
      target.directCountries=res.directCountries;
      if(active()) active().directCountries=res.directCountries;
      pending=target.active?null:{slot,id:target.id,countries};
      hint.textContent=target.active?t('saved'):'';
    }catch(e){
      if(run!==seq) return;
      if(e===401 || e===403){account(null);return;}
      pending=null;link=null;
      hint.textContent=t('failed');
    }finally{
      if(run===seq){busy=false;controls();refresh();}
    }
  }
  for(const box of boxes) box.onchange=()=>{
    if(locked()){controls();refresh();return;}
    saveRules(boxes.filter(b=>b.checked).map(b=>b.value));
  };
  function controls(){
    showSetup();
    directView();
    install.hidden=!ios();
    copy.hidden=ios() || typeof navigator.clipboard?.writeText!=='function';
    issue.className=ios()?'secondary':'primary';
    install.textContent=t(active()?'again':'start');
    install.disabled=issue.disabled=copy.disabled=locked();
    selector.disabled=busy;
    $('.wg-variant').hidden=!data;
    if(active()) mode.value=active().variant || 'obfuscated';
    mode.disabled=busy;
    $('.wg-native').hidden=variant()!=='standard' || !slot;
    native.disabled=locked();
  }
  function translate(){
    panel.querySelectorAll('[data-w]').forEach(el=>{
      if(el!==install) el.textContent=t(el.dataset.w);
    });
    controls();
  }
  const revokedNotice=$('.wg-revoked');
  // A slow YAML response may outlive Safari's user gesture. Keep one retry in memory.
  let prepared=null, expiry=0;
  function clearPrepared(){
    clearTimeout(expiry);
    if(prepared) hint.textContent='';
    prepared=null;
  }
  function cancel(){
    clearPrepared();
    revokedNotice.hidden=true;
    ++seq;
    clearTimeout(timer);
    link=null;
    hint.textContent='';
    controls();
  }
  function showDevices(){
    const cities=Array.isArray(data.cities)&&data.cities.length?data.cities:['Riga'];
    const names=cities.map(city=>t('cities')[city]||city);
    $('.wg-servers').textContent=names.length===1?t('single')(names[0]):
      t('summary')(new Intl.ListFormat(language()).format(names),names[0]);
    const subs=subscriptions();
    // An unrecognized browser must not silently reuse a different device's VPN key.
    if (!active() && !explicit) {
      if (subs.length) slot='';
      else if (!slot) { slot=remembered()||randomSlot(); remember(slot); }
    }
    if (active()) {explicit=false;rememberVariant(active().variant||'obfuscated',slot);}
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
    $('.wg-device').hidden=!subs.length;
    $('.wg-old').hidden=!data.devices.some(d=>!d.slot);
    status.textContent=hint.textContent===t('saved')?'':!ready()?t('offline'):!active()&&data.devices.length>=10?t('limit'):
      !slot?t('choose'):active()?t('existing'):subs.length?t('newVariantHelp'):'';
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
  async function request(path,method='GET',body){
    const response=await fetch(API+'/wireguard/'+path,{method,...(body?{body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}:{}),credentials:'include',cache:'no-store',signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw response.status;
    return response.json();
  }
  async function refresh(){
    clearTimeout(timer);
    if(!signed || busy || android()) return;
    const run=++seq;
    try {
      const result=await request('devices');
      if(run!==seq) return;
      const wasActive=active();
      data=result;
      if(wasActive && !active()){
        clearPrepared();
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
      const selected=variant();
      const grant=await request('clash-link?slot='+slot+(explicit?'&new=1':'')+'&variant='+encodeURIComponent(selected),'POST');
      if(run!==seq || !open()) return;
      if(grant.slot!==slot || (grant.variant||'obfuscated')!==selected || !/^[A-Za-z0-9_-]{43}$/.test(grant.ticket) ||
         !/^[a-f0-9]{16}$/.test(grant.id) || !Number.isInteger(grant.ttl) || grant.ttl<1 || grant.ttl>300) throw Error();
      const url=API+'/wireguard/TOLF-Riga.yaml?ticket='+grant.ticket;
      link={slot,variant:grant.variant || 'obfuscated',id:grant.id,directCountries:grant.directCountries,active:grant.subscription,url,until:start+grant.ttl*1000,
        uri:'clashmeta://install-config?rules=original&url='+encodeURIComponent(url)};
      if(grant.subscription) pending=null;
      else if(pending?.slot===slot && pending.id!==grant.id) return saveRules(pending.countries);
      controls();
    } catch(e){
      if(run!==seq) return;
      link=null;controls();
      if(e===401 || e===403){account(null);return;}
      status.textContent=t(e===409?'limit':'error');
    } finally {
      if(run===seq && open() && !subscription.hidden) timer=setTimeout(refresh,10000);
    }
  }
  mode.onchange=()=>{
    if(!data || busy)return;
    const selected=mode.value, previous=active();
    if(previous && (previous.variant||'obfuscated')===selected){controls();return;}
    if(previous)rememberVariant(previous.variant||'obfuscated',previous.slot);
    // A profile of another variant is separate. Only reuse a subscription
    // previously chosen on this browser, never an arbitrary device's key.
    const saved=rememberedVariant(selected);
    const known=subscriptions().find(d=>d.slot===saved && (d.variant||'obfuscated')===selected);
    slot=known?saved:data.devices.length<10?(drafts[selected]||(drafts[selected]=randomSlot())):'';
    explicit=!!slot&&!known;
    pending=null;cancel();mode.value=selected;
    if(known)remember(slot);
    showDevices();refresh();
  };
  selector.onchange=()=>{
    const selected=selector.value, kind=variant();
    cancel();
    pending=null;
    explicit=selected==='new';
    slot=explicit?(drafts[kind]=randomSlot()):selected;
    if(slot && !explicit) remember(slot);
    showDevices();refresh();
  };
  function action(){
    if(!open() || busy) return null;
    if(locked()){ hint.textContent=t('retry'); refresh(); return null; }
    revokedNotice.hidden=true;
    remember(slot);rememberVariant(link.variant||'obfuscated',slot);
    return link;
  }
  native.onclick=()=>{
    const target=action(); if(!target || target.variant!=='standard') return;
    const a=document.createElement('a'); a.href=target.url+'&format=wireguard';
    a.referrerPolicy='no-referrer'; a.download='TOLF-WireGuard.zip'; document.body.append(a); a.click(); a.remove();
    setTimeout(refresh,2000);
  };
  install.onclick=()=>{
    const target=action();
    if(!ios() || !target) return;
    clearPrepared();
    hint.textContent=t(target.active && ios()?'existing':'opening');
    // Keep the navigation inside the Safari gesture. Repeated taps reuse the URL.
    install.disabled=true;
    const now=++seq;
    clearTimeout(timer);
    timer=setTimeout(()=>{if(now===seq) refresh();},1700);
    window.location.assign(target.uri);
  };
  copy.onclick=async()=>{
    if(copy.hidden) return;
    const target=action();
    if(!target) return;
    try {
      await navigator.clipboard.writeText(target.url);
      if(link===target) hint.textContent=t('plainCopied');
    } catch { if(link===target) hint.textContent=t('copyError'); }
  };
  function downloadYaml(file){
    const a=document.createElement('a');
    const url=URL.createObjectURL(file);
    a.href=url; a.download=file.name;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  issue.onclick=async()=>{
    const target=action();
    if(!target) return;
    const run=++seq;
    const current=()=>run===seq && open() && link===target && !subscription.hidden;
    const rules=JSON.stringify(active()?.directCountries ?? target.directCountries);
    const retry=prepared?.id===target.id && prepared.slot===slot && prepared.rules===rules;
    let file=retry ? prepared.file : null;
    clearPrepared();
    clearTimeout(timer);busy=true;controls();
    hint.textContent='';
    try {
      // The first GET activates a subscription. Never prefetch on page load.
      if(!file){
        const res=await fetch(target.url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(15000)});
        if(!res.ok) throw Error();
        const blob=await res.blob();
        if(!blob.size) throw Error();
        file=new File([blob],'TOLF.yaml',{type:'text/plain'});
      }
      if(!current()) return;
      if(typeof navigator.share==='function'){
        const expired=navigator.userActivation?.isActive===false;
        try {
          await navigator.share({files:[file]});
          if(current()) hint.textContent=t('static');
          return;
        } catch(error){
          if(!current() || error?.name==='AbortError' || error?.name==='InvalidStateError') return;
          if(!retry && expired && error?.name==='NotAllowedError'){
            prepared={file,id:target.id,slot,rules};
            expiry=setTimeout(clearPrepared,30000);
            hint.textContent=t('shareAgain');
            return;
          }
        }
      }
      if((ios() || typeof navigator.share==='function') && !window.confirm(t('confirmDownload'))) return;
      downloadYaml(file);
      hint.textContent=t('static');
    } catch { if(current()) hint.textContent=t('error'); }
    finally {if(run===seq){busy=false;controls();refresh();}}
  };
  async function revokeDevice(d){
    if(!signed || busy || android()) return;
    cancel(); busy=true; controls();
    const run=seq;
    try {
      const res=await fetch(API+'/wireguard/revoke/'+d.id,{method:'POST',credentials:'include',cache:'no-store',signal:AbortSignal.timeout(15000)});
      if(!res.ok) throw Error();
      if(run!==seq) return;
      if(d.slot && d.slot===slot){remember('');slot='';explicit=false;}
      revokedNotice.hidden=false;
    } catch { if(run===seq) hint.textContent=t('error'); }
    finally { if(run===seq){busy=false;refresh();} }
  }
  function account(value){
    confirmed=null;pending=null;drafts={};mode.value='obfuscated';recommendation="";++countryRun;
    busy=false;cancel();signed=!!value?.authenticated;data=null;
    explicit=false;slot=remembered();panel.hidden=true;panel.open=false;
    list.replaceChildren();selector.replaceChildren();delete selector.dataset.options;
    status.textContent='';controls();if(signed) refresh();
  }
  function suspend(){
    cancel();busy=false;
  }
  function resume(){ if(signed && !document.hidden) refresh(); }
  panel.ontoggle=()=>{if(panel.open){suggest();refresh();}else if(!busy) cancel();};
  window.addEventListener('tolf:account-state',e=>account(e.detail));
  window.addEventListener('vpnplatformchange',()=>{
    clearPrepared();
    if(android()){
      panel.hidden=true;
      panel.open=false;
      suspend();
      return;
    }
    hint.textContent='';
    translate();
    if(data){panel.hidden=false;showDevices();}
    if(!data || open()) refresh();
  });
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',resume);
  new MutationObserver(()=>{translate();if(data) showDevices();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  translate();
  account(window.tolfAccountState);
})();
