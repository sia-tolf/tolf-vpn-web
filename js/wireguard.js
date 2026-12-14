(() => {
  'use strict';
  const parent = document.querySelector('#vpnCard .card-content');
  if (!parent) return;
  const panel = document.createElement('details');
  panel.id = 'wgRiga';
  panel.hidden = true;
  panel.innerHTML = `<summary><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="8" cy="8" r="5"/><path d="M12 12l9 9m-3-3 3-3m-6 0 2-2"/></svg><span class="ios-manual-client-copy"><strong>Clash</strong> <small data-w="subtitle"></small></span></summary>
    <div class="vpn-client-install-row" hidden>
      <a class="button-link secondary" href="https://apps.apple.com/app/id6794257189" target="_blank" rel="noopener noreferrer" data-w="getApp"></a>
      <label class="sr-check"><input id="wgInstalled" type="checkbox" aria-controls="wgSubscription"><span data-w="installed"></span></label>
    </div>
    <div id="wgSubscription" hidden>
    <p class="wg-old" data-w="legacyHelp" hidden></p>
    <label class="wg-select" hidden><span data-w="device"></span><select></select></label>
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
    <button class="wg-copy" type="button" data-w="copy" disabled hidden></button>
    <p class="wg-hint" aria-live="polite"></p>
    <p role="status"></p>
    <details><summary data-w="manual"></summary><p data-w="steps"></p></details><div class="wg-list"></div></div>`;
  parent.append(panel);

  const words={
    ru:{
      subtitle:'WireGuard · Гибкая маршрутизация', getApp:'Установить Clash', installed:'Clash установлен',
      cities:{Riga:'Рига',Moscow:'Москва','Saint Petersburg':'Санкт-Петербург','New York':'Нью-Йорк'},
      summary:(names,first)=>'В одном профиле доступны '+names+'. По умолчанию выбран сервер «'+first+'». Сменить сервер можно в Clash → Proxies → TOLF.',
      single:city=>'Профиль подключается к серверу «'+city+'».',
      domains:'Домены без VPN', ru:'Российские домены', lv:'Латвийские домены', recommended:'Рекомендуется',
      info:'Дополнительная информация', manual:'Ручная установка файла',
      steps:'В Clash откройте Profiles → Add Profile → Import File и выберите скачанный YAML. Выберите профиль TOLF, затем Home → Rule → START.',
      geo:'Рекомендация основана на IP. При включённом VPN может определиться страна сервера. В поездках ваш выбор сохраняется.',
      intro:'В режиме Rule действует выбор по окончанию домена, включая поддомены. Остальные сайты открываются через выбранный сервер (IPv4). Нужна поддержка AmneziaWG 3.1.',
      via:'В режиме Rule все сайты открываются через выбранный сервер.', bypass:'Ваш обычный IP видят сайты в зонах ',
      saved:'Сохранено. В Clash нажмите Profiles → Update All.', saving:'Сохраняем правила…', failed:'Не удалось подтвердить сохранение. Проверьте галочки и повторите выбор.',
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
      subtitle:'WireGuard · Flexible routing', getApp:'Install Clash', installed:'Clash installed',
      cities:{},
      summary:(names,first)=>'One profile includes '+names+'. The default server is '+first+'. To switch servers, open Clash → Proxies → TOLF.',
      single:city=>'This WireGuard profile connects to '+city+'.',
      domains:'Domains without VPN', ru:'Russian domains', lv:'Latvian domains', recommended:'Recommended',
      info:'Additional information', manual:'Manual file installation',
      steps:'In Clash, use Profiles → Add Profile → Import File and select the downloaded YAML. Choose the TOLF profile, then Home → Rule → START.',
      geo:'The suggestion uses your IP, which may reflect your VPN server. Your choices stay the same when you travel.',
      intro:'Rule mode matches domain suffixes and subdomains. Other sites use the selected server (IPv4). Requires AmneziaWG 3.1 support.',
      via:'In Rule mode all sites use the selected server.', bypass:'Sites that see your regular IP include ',
      saved:'Saved. In Clash tap Profiles → Update All.', saving:'Saving rules…', failed:'Could not confirm the changes. Check the boxes and try again.',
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
  words.lv={
      subtitle:'WireGuard · Elastīga maršrutēšana', getApp:'Instalēt Clash', installed:'Clash ir instalēts',
    cities:{Riga:'Rīga',Moscow:'Maskava','Saint Petersburg':'Sanktpēterburga','New York':'Ņujorka'},
    summary:(names,first)=>'Pieejamie serveri ir '+names+'. Noklusējuma serveris ir '+first+'. Serveri var mainīt Clash → Proxies → TOLF.',
    single:city=>'Izvēlētais serveris ir '+city+'.', domains:'Domēni bez VPN',ru:'Krievijas domēni',lv:'Latvijas domēni',recommended:'Ieteicams',
    info:'Papildu informācija',manual:'Manuāla faila instalēšana',steps:'Clash sadaļā Profiles → Add Profile → Import File izvēlieties lejupielādēto YAML failu. Izvēlieties TOLF profilu un Home → Rule → START.',
    geo:'Ieteikums balstās uz IP adresi. VPN var uzrādīt servera valsti. Ceļojot izvēle nemainās.',
    intro:'Rule režīmā izvēle attiecas arī uz apakšdomēniem. Pārējās vietnes izmanto izvēlēto serveri (IPv4). Nepieciešams AmneziaWG 3.1 atbalsts.',
    via:'Rule režīmā visas vietnes izmanto izvēlēto serveri.',bypass:'Jūsu parasto IP adresi redzēs ',
    saved:'Saglabāts. Clash nospiediet Profiles → Update All.',saving:'Saglabā noteikumus…',failed:'Neizdevās apstiprināt izmaiņas. Pārbaudiet izvēli un mēģiniet vēlreiz.',
    help:'Instalējiet abonementu vienreiz. Atjauniniet ar Profiles → Update All. Saite un fails dod piekļuvi VPN. Neizpaudiet tos.',
    legacyHelp:'Iepriekšējiem profiliem nav abonementa. Instalējiet abonementu un pēc pārbaudes atsauciet vecos profilus.',
    device:'Ierīces abonements',choose:'Izvēlieties abonementu',add:'＋ Jauna ierīce',start:'Instalēt Clash',again:'Atvērt Clash',create:'Lejupielādēt YAML',
    copy:'Kopēt saiti Clash lietotnei',plain:'Kopēt abonementa URL',copied:'Ielīmējiet saiti Clash sadaļā Profiles → Add Profile.',plainCopied:'Saite nokopēta. Pievienojiet to kā abonementu.',
    copyError:'Neizdevās nokopēt. Atveriet Clash vai lejupielādējiet YAML.',static:'YAML fails jāatjaunina manuāli. Update All darbojas ar abonementa saiti.',
    opening:'Atveriet tikai tad, ja Safari norāda Clash. Apstipriniet piecu minūšu laikā.',existing:'Saite saglabāta. Atjauniniet Clash sadaļā Profiles → Update All.',
    active:'Abonements',old:'Bez abonementa',revoke:'Atsaukt',ask:'Atvienot profilu un atsaukt saiti?',wait:'Aktivizē…',ready:'Gatavs',seen:'Pēdējais savienojums',
    limit:'Sasniegts 10 profilu limits. Atsauciet nevajadzīgu profilu.',offline:'Profili īslaicīgi nav pieejami.',error:'Neizdevās ielādēt datus. Mēģiniet vēlreiz.',
    revoked:'Profils atsaukts. Atvienošana var ilgt minūti.',newHelp:'Katrai ierīcei izmantojiet atsevišķu abonementu.',retry:'Saite tiek atjaunota. Mēģiniet vēlreiz.'
  };
  const language=()=>({ru:'ru',lv:'lv'})[document.documentElement.lang.slice(0,2)]||'en';
  const android=()=>typeof currentPlatform!=='undefined' && currentPlatform==='android';
  const mobile=()=>ios() || android();
  const androidWords={
    ru:{
      summary:names=>'Доступны '+names+'. Выберите город вручную в группе TOLF.',
      opening:'Подтвердите импорт в FlClash. Если приложение не открылось, скопируйте URL подписки и добавьте его в FlClash.',
      existing:'Для обновления правил и серверов обновите подписку TOLF в FlClash.',
      saved:'Сохранено. Обновите подписку TOLF в FlClash.',
      help:'Установите подписку один раз. Включите режим Rule. Храните ссылку и файл в секрете. Каждый из них даёт доступ к VPN.',
      static:'Для обновления файла YAML скачайте и импортируйте его заново.',
      steps:'В FlClash добавьте профиль из скачанного файла YAML, выберите его и включите режим Rule.'
    },
    en:{
      summary:names=>'Available servers include '+names+'. Select a city in the TOLF group.',
      opening:'Confirm the import in FlClash. If it does not open, copy the subscription URL and add it in FlClash.',
      existing:'Refresh the TOLF subscription in FlClash to update rules and servers.',
      saved:'Saved. Refresh the TOLF subscription in FlClash.',
      help:'Install the subscription once and enable Rule mode. Keep the link and file private. Either grants VPN access.',
      static:'Download and import the YAML file again to update it.',
      steps:'In FlClash, add a profile from the downloaded YAML file, select it and enable Rule mode.'
    },
    lv:{
      summary:names=>'Pieejamie serveri ir '+names+'. Izvēlieties pilsētu TOLF grupā.',
      opening:'Apstipriniet importēšanu lietotnē FlClash. Ja tā neatveras, nokopējiet abonementa URL un pievienojiet to lietotnē FlClash.',
      existing:'Lai atjauninātu noteikumus un serverus, atjauniniet TOLF abonementu lietotnē FlClash.',
      saved:'Saglabāts. Atjauniniet TOLF abonementu lietotnē FlClash.',
      help:'Instalējiet abonementu vienreiz un ieslēdziet Rule režīmu. Saite un fails dod piekļuvi VPN. Neizpaudiet tos.',
      static:'Lai atjauninātu YAML failu, lejupielādējiet un importējiet to vēlreiz.',
      steps:'FlClash pievienojiet profilu no lejupielādētā YAML faila, izvēlieties to un ieslēdziet Rule režīmu.'
    }
  };
  const t=k=>(android()?androidWords[language()][k]:undefined)??words[language()][k];
  // Existing subscriptions keep the original label even after adding more cities.
  const profileName=d=>d.label==='TOLF-'+d.id?d.label:'TOLF-Riga-'+d.id;
  const $=q=>panel.querySelector(q);
  const selector=$('select'), install=$('[data-w=install]'), issue=$('[data-w=create]');
  const copy=$('[data-w=copy]'), hint=$('.wg-hint'), status=$('[role=status]'), list=$('.wg-list');
  const ios=()=>typeof currentPlatform!=='undefined' && currentPlatform==='ios';
  const installed=$('#wgInstalled'), setup=$('.vpn-client-install-row'), subscription=$('#wgSubscription');
  const appLink=$('[data-w=getApp]'), appStore=appLink.href;
  let confirmed={};
  function showSetup(){
    setup.hidden=!mobile();
    installed.checked=confirmed[android()?"android":"ios"] ?? subscriptions().length>0;
    installed.disabled=busy;
    subscription.hidden=mobile() && !installed.checked;
  }
  installed.onchange=()=>{
    confirmed[android()?"android":"ios"]=installed.checked;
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
  const randomSlot=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  let signed=false, slot='', explicit=false, link=null, data=null, timer=0, seq=0, busy=false;
  const active=()=>data?.devices.find(d=>slot && d.slot===slot);
  const subscriptions=()=>data?.devices.filter(d=>valid(d.slot))||[];
  const eligible=()=>!!(signed && !subscription.hidden && slot && data?.ready && (active() || data.devices.length<10));
  const open=()=>signed && panel.open && !document.hidden;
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
    install.hidden=!mobile();
    copy.hidden=typeof navigator.clipboard?.writeText!=='function';
    issue.className=mobile()?'secondary':'primary';
    copy.textContent=t(ios()?'copy':'plain');
    install.textContent=t(active()?'again':'start');
    install.disabled=issue.disabled=copy.disabled=locked();
    selector.disabled=busy;
  }
  function translate(){
    panel.querySelectorAll('[data-w]').forEach(el=>{
      if(el!==install) el.textContent=t(el.dataset.w);
    });
    appLink.href=android()?'https://concord-net.github.io/FlClash/':appStore;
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
    status.textContent=hint.textContent===t('saved')?'':!data.ready?t('offline'):!active()&&data.devices.length>=10?t('limit'):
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
  async function request(path,method='GET',body){
    const response=await fetch(API+'/wireguard/'+path,{method,...(body?{body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}:{}),credentials:'include',cache:'no-store',signal:AbortSignal.timeout(15000)});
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
      link={slot,id:grant.id,directCountries:grant.directCountries,label:profileName(grant),active:grant.subscription,url,until:start+grant.ttl*1000,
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
  selector.onchange=()=>{
    cancel();
    pending=null;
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
    if(!mobile() || !target) return;
    hint.textContent=t(target.active && ios()?'existing':'opening');
    // Keep the navigation inside the Safari gesture. Repeated taps reuse the URL.
    install.disabled=true;
    const now=++seq;
    clearTimeout(timer);
    timer=setTimeout(()=>{if(now===seq) refresh();},1700);
    // Restrict delivery of the bearer URL to the official Android package.
    if(android()){
      const intent='intent://install-config?url='+encodeURIComponent(target.url)+
        '#Intent;scheme=flclash;package=com.follow.clash;end';
      window.location.assign(intent);
    }else window.location.assign(target.uri);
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
    confirmed={};pending=null;recommendation="";++countryRun;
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
  window.addEventListener('vpnplatformchange',()=>{hint.textContent='';translate();if(data) showDevices();if(open()) refresh();});
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',resume);
  new MutationObserver(()=>{translate();if(data) showDevices();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  translate();
  account(window.tolfAccountState);
})();
