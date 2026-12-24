(() => {
  'use strict';
  const parent = document.querySelector('#vpnCard .card-content');
  if (!parent) return;
  const panel = document.createElement('details');
  panel.id = 'wgRiga';
  panel.hidden = true;
  panel.innerHTML = `<summary><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="8" cy="8" r="5"/><path d="M12 12l9 9m-3-3 3-3m-6 0 2-2"/></svg><span class="ios-manual-client-copy"><strong>Clash</strong> <small data-w="subtitle"></small></span></summary>
    <div class="wg-select wg-variant" hidden><label for="wgVariantSelect" data-w="variant"></label><select id="wgVariantSelect" class="wg-mode">
      <option value="" data-w="chooseVariant" disabled selected></option><option value="obfuscated" data-w="obfuscated"></option><option value="standard" data-w="standard"></option>
    </select></div>
    <div class="vpn-client-install-row" hidden>
      <a class="button-link secondary" href="https://apps.apple.com/app/id6794257189" target="_blank" rel="noopener noreferrer" data-w="getApp"></a>
      <label class="sr-check"><input id="wgInstalled" type="checkbox" autocomplete="off" aria-controls="wgSubscription"><span data-w="installed"></span></label>
    </div>
    <div id="wgSubscription" hidden>
    <p class="wg-old" data-w="legacyHelp" hidden></p>
    <div class="wg-device-picker" hidden>
      <div class="wg-new-name" hidden>
        <label for="wgNewDeviceName" data-w="newDeviceName"></label>
        <div class="wg-name-input"><input id="wgNewDeviceName" type="text" maxlength="64" required autocomplete="off" spellcheck="false"></div>
      </div>
      <div class="wg-select wg-device" hidden><label for="wgDeviceSelect" data-w="device"></label><select id="wgDeviceSelect"></select></div>
      <button type="button" class="secondary" data-w="beginAdd" disabled hidden></button>
      <p class="wg-draft-name" hidden></p>
    </div>

    <div class="wg-routing" hidden>
    <fieldset hidden><legend data-w="domains"></legend>
      <label><input type="checkbox" value="RU"><span><span data-w="ru"></span> <small data-w="recommended" hidden></small><small>.ru, .su, .рф</small></span></label>
      <label><input type="checkbox" value="LV"><span><span data-w="lv"></span> <small data-w="recommended" hidden></small><small>.lv</small></span></label>
    </fieldset>
    <p class="wg-route" aria-live="polite"></p>
    </div>
    <div class="wg-create-actions" hidden>
      <button type="button" class="secondary" data-w="cancelAdd" hidden></button>
      <button type="button" class="secondary" data-w="add" disabled hidden></button>
    </div>
    <section class="wg-clash" hidden>
    <details><summary data-w="info"></summary>
      <p data-w="geo" hidden></p><p data-w="intro"></p><p class="wg-servers"></p>
      <p data-w="help"></p><p data-w="static"></p>
    </details>
    <div class="wg-actions">
      <button type="button" class="primary" data-w="install" disabled hidden></button>
      <button type="button" class="secondary" data-w="create" disabled></button>
    </div>
    <button class="wg-copy" type="button" data-w="plain" disabled hidden></button>
    <details><summary data-w="manual"></summary><p data-w="steps"></p></details>
    </section>
    <div class="wg-native" hidden><button type="button" class="secondary" data-w="native" disabled></button>
    <p class="wg-native-status" role="status" aria-live="polite" hidden></p>
    <a class="button-link secondary wg-native-download" download="TOLF-WireGuard.zip" rel="noreferrer" referrerpolicy="no-referrer" data-w="nativeDirect" hidden></a>
    <p data-w="nativeHelp"></p><a href="https://www.wireguard.com/install/" target="_blank" rel="noopener noreferrer" data-w="nativeApp"></a></div>
    <p class="wg-hint" aria-live="polite"></p>
    <p class="wg-status" role="status"></p>
    <div class="wg-list"></div></div>
    <p class="wg-revoked" data-w="revoked" aria-live="polite" hidden></p>`;
  parent.append(panel);

  const words={
    ru:{
      variant:'Вариант WireGuard', chooseVariant:'Выберите вариант WireGuard', newDeviceName:'Имя нового устройства', obfuscated:'WireGuard с обфускацией', standard:'Стандартный WireGuard', native:'Скачать для WireGuard (4 сервера)', nativeHelp:'ZIP содержит четыре отдельных конфигурации для официального приложения WireGuard. Правила Clash для доменов здесь не применяются; туннель IPv4.', nativeApp:'Установить WireGuard',
      subtitle:'WireGuard · Гибкая маршрутизация', getApp:'Установить Clash', installed:'Clash установлен',
      cities:{Riga:'Рига',Moscow:'Москва','Saint Petersburg':'Санкт-Петербург','New York':'Нью-Йорк'},
      summary:(names,first)=>'В одном профиле доступны '+names+'. По умолчанию выбран сервер «'+first+'». Сменить сервер можно в Clash → Proxies → TOLF.',
      single:city=>'Профиль подключается к серверу «'+city+'».',
      domains:'Домены без VPN', ru:'Российские домены', lv:'Латвийские домены', recommended:'Рекомендуется',
      info:'Дополнительная информация о Clash', manual:'Ручная установка файла в Clash',
      steps:'В Clash откройте Profiles → Add Profile → Import File и выберите скачанный YAML. Выберите профиль TOLF, затем Home → Rule → START.',
      geo:'Рекомендация основана на IP. При включённом VPN может определиться страна сервера. В поездках ваш выбор сохраняется.',
      intro:'В режиме Rule действует выбор по окончанию домена, включая поддомены. Остальные сайты открываются через выбранный сервер (IPv4). Для варианта с обфускацией требуется клиент с поддержкой формата 3.1.',
      via:'В режиме Rule все сайты открываются через выбранный сервер.', bypass:'Ваш обычный IP видят сайты в зонах ',
      saved:'Сохранено. В Clash нажмите Profiles → Update All.', saving:'Сохраняем правила…', failed:'Не удалось подтвердить сохранение. Проверьте галочки и повторите выбор.',
      help:'Установите подписку один раз. Для обновления серверов и правил в Clash нажмите Profiles → Update All. Храните ссылку и файл в секрете. Каждый из них даёт доступ к VPN.',
      legacyHelp:'У вас есть старые профили без подписки. Для перехода установите подписку один раз. После проверки можно удалить старые профили из Clash и отозвать их здесь.',
      deviceName:'Имя устройства', nameExample:'Например, iPad', rename:'Переименовать', nameSaved:'Имя сохранено.', nameInvalid:'Введите имя (до 64 символов).', nameError:'Не удалось сохранить имя. Повторите попытку.',
      device:'Устройство', choose:'Выберите устройство', beginAdd:'Новое устройство', add:'Создать новый доступ', cancelAdd:'Отмена', draft:'Новый доступ',
      start:'Установить в Clash', again:'Открыть в Clash', create:'Скачать YAML',
      confirmDownload:'Не удалось открыть меню «Поделиться». Загрузить TOLF.yaml напрямую?', shareAgain:'Файл готов. Нажмите «Скачать YAML» ещё раз, чтобы открыть меню «Поделиться».', nativeShareAgain:'ZIP готов. Нажмите «Скачать для WireGuard» ещё раз, чтобы открыть меню «Поделиться».', nativeConfirm:'Не удалось открыть меню «Поделиться». Скачать ZIP для WireGuard напрямую?',
      nativePreparing:'Подготавливаем ZIP…', nativeUnavailable:'Не удалось подготовить ZIP. Нажмите кнопку, чтобы повторить запрос.', nativeShareError:'Safari не открыл меню «Поделиться».', nativeOpening:'Открываем меню «Поделиться»…', nativeShareFallback:'Если меню «Поделиться» не открылось, воспользуйтесь загрузкой через Safari.', nativeDirect:'Скачать ZIP через Safari', nativeDirectStarted:'Проверьте загрузки Safari. ZIP можно открыть в приложении «Файлы».',
      plain:'Скопировать URL подписки',
      plainCopied:'Ссылка скопирована. Добавьте её в приложение как подписку.',
      copyError:'Копирование недоступно. Попробуйте открыть Clash или скачать YAML.',
      static:'Файл YAML обновляется только вручную. Для Update All установите подписку по ссылке.',
      opening:'Нажмите «Открыть», только если Safari показывает Clash. Подтвердите импорт в течение пяти минут.',
      existing:'Используется прежняя ссылка. Чтобы обновить серверы и правила в Clash, нажмите Profiles → Update All.',
      active:'Подписка', old:'Без подписки', revoke:'Отозвать', ask:'Отключить VPN для выбранного профиля и отозвать его ссылку?',
      wait:'Активация…', ready:'Готов', seen:'Последнее подключение', limit:'Лимит в 10 профилей. Для нового устройства отзовите ненужный профиль.',
      offline:'Выдача профиля временно недоступна. Повторите попытку позже.', error:'Не удалось получить данные. Повторите попытку.', revoked:'Профиль отозван. Доступ к серверам отключится в течение минуты. Удалите отозванный профиль из приложения Clash вручную.',
      creatingAccess:'Создаём доступ…', newHelp:'Для другого устройства создайте отдельную подписку.', retry:'Ссылка обновляется. Повторите нажатие.'
    },
    en:{
      variant:'WireGuard variant', chooseVariant:'Choose a WireGuard variant', newDeviceName:'New device name', obfuscated:'WireGuard with obfuscation', standard:'Standard WireGuard', native:'Download for WireGuard (4 servers)', nativeHelp:'The ZIP contains four separate configurations for the official WireGuard app. Clash domain rules do not apply; IPv4 tunnel.', nativeApp:'Install WireGuard',
      subtitle:'WireGuard · Flexible routing', getApp:'Install Clash', installed:'Clash installed',
      cities:{},
      summary:(names,first)=>'One profile includes '+names+'. The default server is '+first+'. To switch servers, open Clash → Proxies → TOLF.',
      single:city=>'This WireGuard profile connects to '+city+'.',
      domains:'Domains without VPN', ru:'Russian domains', lv:'Latvian domains', recommended:'Recommended',
      info:'Additional information about Clash', manual:'Manual file installation in Clash',
      steps:'In Clash, use Profiles → Add Profile → Import File and select the downloaded YAML. Choose the TOLF profile, then Home → Rule → START.',
      geo:'The suggestion uses your IP, which may reflect your VPN server. Your choices stay the same when you travel.',
      intro:'Rule mode matches domain suffixes and subdomains. Other sites use the selected server (IPv4). Obfuscation requires a client supporting format 3.1.',
      via:'In Rule mode all sites use the selected server.', bypass:'Sites that see your regular IP include ',
      saved:'Saved. In Clash tap Profiles → Update All.', saving:'Saving rules…', failed:'Could not confirm the changes. Check the boxes and try again.',
      help:'Install the subscription once. Use Profiles → Update All in Clash to refresh the servers and rules. Keep the link and file private. Either grants VPN access.',
      legacyHelp:'You have older profiles without a subscription. Install a subscription once. After testing, you can delete the old profiles from Clash and revoke them here.',
      deviceName:'Device name', nameExample:'For example, iPad', rename:'Rename', nameSaved:'Name saved.', nameInvalid:'Enter a name (up to 64 characters).', nameError:'Could not save the name. Try again.',
      device:'Device', choose:'Choose a device', beginAdd:'New device', add:'Create new access', cancelAdd:'Cancel', draft:'New access',
      start:'Install in Clash', again:'Open in Clash', create:'Download YAML',
      confirmDownload:'Could not open the share sheet. Download TOLF.yaml directly?', shareAgain:'File ready. Tap Download YAML again to open the share sheet.', nativeShareAgain:'ZIP ready. Tap Download for WireGuard again to open the share sheet.', nativeConfirm:'Could not open the share sheet. Download the WireGuard ZIP directly?',
      nativePreparing:'Preparing ZIP…', nativeUnavailable:'Could not prepare the ZIP. Tap the button to retry.', nativeShareError:'The browser did not open the share sheet.', nativeOpening:'Opening the share sheet…', nativeShareFallback:'If the share sheet did not open, download the ZIP in Safari.', nativeDirect:'Download ZIP in browser', nativeDirectStarted:'Check browser downloads. You can open the ZIP in Files.',
      plain:'Copy subscription URL',
      plainCopied:'Link copied. Add it as a subscription in your app.',
      copyError:'Copy unavailable. Try opening Clash or downloading YAML.',
      static:'A YAML file needs manual updates. For Update All, install the subscription using its link.',
      opening:'Tap Open only if Safari shows Clash. Confirm the import within five minutes.',
      existing:'Using the same link. Refresh the servers and rules in Clash with Profiles → Update All.',
      active:'Subscription', old:'No subscription', revoke:'Revoke', ask:'Disconnect this profile and revoke its link?',
      wait:'Activating…', ready:'Ready', seen:'Last handshake', limit:'10 profiles in use. Revoke an unused profile before adding a device.',
      offline:'Profiles are temporarily unavailable. Please try again later.', error:'Unable to load data. Please try again.', revoked:'Profile revoked. Server access will end within a minute. Manually delete the revoked profile from Clash.',
      creatingAccess:'Creating access…', newHelp:'Use a separate subscription for each additional device.', retry:'Refreshing the link. Tap again in a moment.'
    }
  };
  words.lv={
      variant:'WireGuard variants', chooseVariant:'Izvēlieties WireGuard variantu', newDeviceName:'Jaunās ierīces nosaukums', obfuscated:'WireGuard ar obfuskāciju', standard:'Standarta WireGuard', native:'Lejupielādēt WireGuard (4 serveri)', nativeHelp:'ZIP satur četras atsevišķas konfigurācijas oficiālajai WireGuard lietotnei. Clash domēnu noteikumi netiek lietoti; IPv4 tunelis.', nativeApp:'Instalēt WireGuard',
      subtitle:'WireGuard · Elastīga maršrutēšana', getApp:'Instalēt Clash', installed:'Clash ir instalēts',
    cities:{Riga:'Rīga',Moscow:'Maskava','Saint Petersburg':'Sanktpēterburga','New York':'Ņujorka'},
    summary:(names,first)=>'Pieejamie serveri ir '+names+'. Noklusējuma serveris ir '+first+'. Serveri var mainīt Clash → Proxies → TOLF.',
    single:city=>'Izvēlētais serveris ir '+city+'.', domains:'Domēni bez VPN',ru:'Krievijas domēni',lv:'Latvijas domēni',recommended:'Ieteicams',
    info:'Papildu informācija par Clash',manual:'Manuāla faila instalēšana lietotnē Clash',steps:'Clash sadaļā Profiles → Add Profile → Import File izvēlieties lejupielādēto YAML failu. Izvēlieties TOLF profilu un Home → Rule → START.',
    geo:'Ieteikums balstās uz IP adresi. VPN var uzrādīt servera valsti. Ceļojot izvēle nemainās.',
    intro:'Rule režīmā izvēle attiecas arī uz apakšdomēniem. Pārējās vietnes izmanto izvēlēto serveri (IPv4). Obfuskācijai nepieciešams klients ar 3.1 formāta atbalstu.',
    via:'Rule režīmā visas vietnes izmanto izvēlēto serveri.',bypass:'Jūsu parasto IP adresi redzēs ',
    saved:'Saglabāts. Clash nospiediet Profiles → Update All.',saving:'Saglabā noteikumus…',failed:'Neizdevās apstiprināt izmaiņas. Pārbaudiet izvēli un mēģiniet vēlreiz.',
    help:'Instalējiet abonementu vienreiz. Atjauniniet ar Profiles → Update All. Saite un fails dod piekļuvi VPN. Neizpaudiet tos.',
    legacyHelp:'Iepriekšējiem profiliem nav abonementa. Instalējiet abonementu un pēc pārbaudes atsauciet vecos profilus.',
    deviceName:'Ierīces nosaukums',nameExample:'Piemēram, iPad',rename:'Pārdēvēt',nameSaved:'Nosaukums saglabāts.',nameInvalid:'Ievadiet nosaukumu (līdz 64 rakstzīmēm).',nameError:'Neizdevās saglabāt nosaukumu. Mēģiniet vēlreiz.',
    device:'Ierīce',choose:'Izvēlieties ierīci',beginAdd:'Jauna ierīce', add:'Izveidot jaunu piekļuvi', cancelAdd:'Atcelt', draft:'Jauna piekļuve',start:'Instalēt Clash',again:'Atvērt Clash',create:'Lejupielādēt YAML',
      confirmDownload:'Neizdevās atvērt kopīgošanas izvēlni. Vai lejupielādēt TOLF.yaml tieši?', shareAgain:'Fails ir gatavs. Lai atvērtu kopīgošanas izvēlni, vēlreiz nospiediet «Lejupielādēt YAML».', nativeShareAgain:'ZIP ir gatavs. Lai atvērtu kopīgošanas izvēlni, vēlreiz nospiediet «Lejupielādēt WireGuard».', nativeConfirm:'Neizdevās atvērt kopīgošanas izvēlni. Vai lejupielādēt WireGuard ZIP tieši?',
      nativePreparing:'Sagatavo ZIP…', nativeUnavailable:'Neizdevās sagatavot ZIP. Nospiediet pogu, lai mēģinātu vēlreiz.', nativeShareError:'Pārlūks neatvēra kopīgošanas izvēlni.', nativeOpening:'Atver kopīgošanas izvēlni…', nativeShareFallback:'Ja kopīgošanas izvēlne neatvērās, lejupielādējiet ZIP pārlūkā.', nativeDirect:'Lejupielādēt ZIP pārlūkā', nativeDirectStarted:'Pārbaudiet pārlūka lejupielādes. ZIP var atvērt lietotnē Faili.',
    plain:'Kopēt abonementa URL',plainCopied:'Saite nokopēta. Pievienojiet to kā abonementu.',
    copyError:'Neizdevās nokopēt. Atveriet Clash vai lejupielādējiet YAML.',static:'YAML fails jāatjaunina manuāli. Update All darbojas ar abonementa saiti.',
    opening:'Atveriet tikai tad, ja Safari norāda Clash. Apstipriniet piecu minūšu laikā.',existing:'Saite saglabāta. Atjauniniet Clash sadaļā Profiles → Update All.',
    active:'Abonements',old:'Bez abonementa',revoke:'Atsaukt',ask:'Atvienot profilu un atsaukt saiti?',wait:'Aktivizē…',ready:'Gatavs',seen:'Pēdējais savienojums',
    limit:'Sasniegts 10 profilu limits. Atsauciet nevajadzīgu profilu.',offline:'Profili īslaicīgi nav pieejami.',error:'Neizdevās ielādēt datus. Mēģiniet vēlreiz.',
    revoked:'Profils atsaukts. Piekļuve serveriem tiks pārtraukta minūtes laikā. Manuāli izdzēsiet atsaukto profilu lietotnē Clash.',creatingAccess:'Izveido piekļuvi…',newHelp:'Katrai ierīcei izmantojiet atsevišķu abonementu.',retry:'Saite tiek atjaunota. Mēģiniet vēlreiz.'
  };
  const language=()=>({ru:'ru',lv:'lv'})[document.documentElement.lang.slice(0,2)]||'en';
  const android=()=>typeof currentPlatform!=='undefined' && currentPlatform==='android';
  const t=k=>words[language()][k];
  // A personal device name is management metadata, not part of a VPN key or URL.
  const profileName=d=>d.name || t('device')+' '+Math.max(1,data.devices.length-data.devices.findIndex(x=>x.id===d.id));
  const selectorName=d=>data.devices.some(x=>x.id!==d.id && profileName(x)===profileName(d))
    ? profileName(d)+' · '+t(d.variant||'obfuscated') : profileName(d);
  const $=q=>panel.querySelector(q);
  const mode=$('.wg-mode'), native=$('[data-w=native]');
  const newNameInput=$('#wgNewDeviceName'), newNameField=$('.wg-new-name');
  const beginAdd=$('[data-w=beginAdd]'), cancelAdd=$('[data-w=cancelAdd]');
  const add=$('[data-w=add]'), selector=$('.wg-device select'), install=$('[data-w=install]'), issue=$('[data-w=create]');
  const copy=$('[data-w=plain]'), hint=$('.wg-hint'), status=$('.wg-status'), list=$('.wg-list');
  const ios=()=>typeof currentPlatform!=='undefined' && currentPlatform==='ios';
  const installed=$('#wgInstalled'), setup=$('.vpn-client-install-row'), subscription=$('#wgSubscription');
  // Use the same dropdown renderer as Cisco Secure Client and the VPN setup pages.
  function sharedSelector(select,key){
    if(typeof window.makeVpnDropdown!=='function')return ()=>{};
    const dropdown=window.makeVpnDropdown(select.id+'Dropdown',t(key),[],value=>{
      if(select.disabled || !Array.from(select.options).some(o=>o.value===value&&!o.disabled))return;
      select.value=value;
      select.dispatchEvent(new Event('change',{bubbles:true}));
    });
    const button=dropdown.field.querySelector('.vpn-dropdown-button');
    button.id=select.id+'DropdownButton';
    select.previousElementSibling.hidden=true;
    select.hidden=true;select.tabIndex=-1;
    select.parentElement.append(dropdown.field);
    let last='';
    return ()=>{
      dropdown.label.textContent=t(key);
      button.setAttribute('aria-label',t(key));
      button.disabled=select.disabled;
      const options=Array.from(select.options,o=>({value:o.value,label:o.textContent,disabled:select.disabled||o.disabled}));
      const signature=JSON.stringify([options,select.value]);
      if(signature!==last){
        dropdown.render(options,select.value);
        if(!select.value) {
          const placeholder=dropdown.field.querySelector('.vpn-dropdown-option[data-value=""]');
          if(placeholder){placeholder.classList.remove('selected');placeholder.setAttribute('aria-selected','false');placeholder.querySelector('.vpn-dropdown-check').textContent='';}
        }
        last=signature;
      }
      if(select.disabled || !panel.open || select.parentElement.closest('[hidden]'))dropdown.close();
    };
  }
  const syncMode=sharedSelector(mode,'variant'), syncDevice=sharedSelector(selector,'device');
  // Confirmation is local to this page and must be an explicit user action.
  // Stored devices do not establish that Clash is installed on this device.
  let confirmed=false;
  const setupAllowed=()=>!ios() || confirmed;
  function showSetup(){
    setup.hidden=!ios() || !mode.value;
    installed.checked=confirmed;
    installed.disabled=busy || setup.hidden;
    subscription.hidden=ios() && (!mode.value || !confirmed);
  }
  installed.onchange=()=>{
    if(installed.disabled || !ios() || !mode.value){controls();return;}
    confirmed=installed.checked;
    if(!confirmed){addingDevice=false;newNameInput.value='';newCountries=[];}
    cancel();
    if(confirmed && open()) refresh();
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
  let pendingNames={}, pendingRoutes={}, newCountries=[];
  let addingDevice=false;
  const randomSlot=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  let signed=false, slot='', explicit=false, link=null, data=null, timer=0, seq=0, busy=false;
  const active=()=>data?.devices.find(d=>slot && d.slot===slot);
  const subscriptions=()=>data?.devices.filter(d=>valid(d.slot))||[];
  const variant=()=>mode.value;
  const variantDevices=()=>subscriptions().filter(d=>(d.variant||'obfuscated')===variant());
  const validName=value=>typeof value==='string' && value.trim().length>0 && Array.from(value.trim()).length<=64;
  const namedDraft=()=>explicit && validName(pendingNames[slot]);
  const ready=()=>!!variant() && (variant()==='standard'?data?.standardReady:data?.ready);
  const eligible=()=>!!(signed && !android() && setupAllowed() && !addingDevice && !subscription.hidden && slot && ready() && (active() || (namedDraft() && data.devices.length<10)));
  const open=()=>signed && !android() && panel.open && !document.hidden;
  function locked(){
    return busy || !eligible() || !link || link.slot!==slot || link.until<=Date.now() || (!active() && !validName(link.name));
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
  const sameCountries=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every(code=>b.includes(code));
  function directView(showNewForm,canCreate,hasAccess){
    const codes=showNewForm?newCountries:hasAccess?active()?.directCountries:null;
    const visible=(showNewForm||hasAccess) && Array.isArray(codes);
    $('.wg-routing').hidden=!visible;
    $('fieldset').hidden=!visible;
    $('fieldset').disabled=showNewForm?busy||!canCreate:locked();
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
    controls();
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
    if(!newNameField.hidden && !subscription.hidden && !$('fieldset').disabled){
      newCountries=boxes.filter(b=>b.checked).map(b=>b.value);
      controls();return;
    }
    if(locked()){controls();refresh();return;}
    saveRules(boxes.filter(b=>b.checked).map(b=>b.value));
  };
  async function saveDeviceName(target,value){
    const name=value.trim();
    if(!validName(name)){hint.textContent=t('nameInvalid');return;}
    if(!signed||busy||!setupAllowed()||!target?.id)return;
    const run=++seq;clearTimeout(timer);busy=true;controls();
    try{
      const res=await request('name/'+target.id,'POST',{name});
      if(run!==seq)return;
      const d=data.devices.find(x=>x.id===target.id);
      if(d)d.name=res.name;
      if(link?.id===target.id){
        link.name=res.name;
        if(!link.active)pendingNames[slot]=res.name;
      }
      showDevices();hint.textContent=t('nameSaved');
    }catch(e){
      if(run!==seq)return;
      if(e===401 || e===403){account(null);return;}
      hint.textContent=t('nameError');
    }finally{
      if(run===seq){busy=false;showDevices();refresh();}
    }
  }
  newNameInput.oninput=controls;
  newNameInput.onkeydown=e=>{
    // The creation button follows the routing choices, so Enter in the name
    // field must not bypass that part of the form.
    if(e.key==='Enter'){e.preventDefault();boxes[0].focus();}
  };
  function controls(){
    showSetup();
    install.hidden=!ios();
    copy.hidden=ios() || typeof navigator.clipboard?.writeText!=='function';
    issue.className=ios()?'secondary':'primary';
    install.textContent=t(active()?'again':'start');
    install.disabled=issue.disabled=copy.disabled=locked();
    const hasDevices=variantDevices().length>0;
    const creating=!!(explicit && slot && !active());
    const canCreate=!!(signed && setupAllowed() && data && ready() && data.devices.length<10 && !creating);
    const showSelector=hasDevices && !addingDevice && !creating;
    const showNewForm=!!(signed && setupAllowed() && data && variant() && !creating && (addingDevice || (!hasDevices && canCreate)));
    const showDraftName=namedDraft();
    selector.disabled=busy || !setupAllowed() || !showSelector;
    $('.wg-device').hidden=!showSelector;
    $('.wg-device-picker').hidden=!data || !variant() || !setupAllowed() || !(showSelector || showNewForm || showDraftName);
    beginAdd.hidden=!showSelector || !canCreate;
    beginAdd.disabled=busy || beginAdd.hidden;
    newNameField.hidden=!showNewForm;
    newNameInput.disabled=busy||!showNewForm||!canCreate;
    $('.wg-create-actions').hidden=!showNewForm;
    add.hidden=!showNewForm;
    add.disabled=busy||!showNewForm||!canCreate||!validName(newNameInput.value);
    cancelAdd.hidden=!showNewForm||!hasDevices;
    cancelAdd.disabled=busy||cancelAdd.hidden;
    const draftName=$('.wg-draft-name');
    draftName.hidden=!showDraftName;
    draftName.textContent=showDraftName?t('deviceName')+': '+pendingNames[slot]:'';
    $('.wg-variant').hidden=!data;
    mode.disabled=busy;
    const hasAccess=!!(signed && setupAllowed() && !addingDevice && data && slot && variant() && active());
    directView(showNewForm,canCreate,hasAccess);
    $('.wg-clash').hidden=!hasAccess;
    $('.wg-native').hidden=!hasAccess || variant()!=='standard';
    syncZip();
    syncMode();syncDevice();
  }
  function translate(){
    panel.querySelectorAll('[data-w]').forEach(el=>{
      if(el!==install) el.textContent=t(el.dataset.w);
    });
    newNameInput.placeholder=t('nameExample');
    controls();
  }
  const revokedNotice=$('.wg-revoked');
  // A slow YAML response may outlive Safari's user gesture. Keep one retry in memory.
  let prepared=null, expiry=0;
  // Safari requires an active user gesture for file sharing. Prepare only the
  // selected, already registered standard access while its panel is visible.
  // Never persist the private configuration or reuse it for another device.
  let zip=null, zipMessage='', zipAttempt=null;
  const zipStatus=$('.wg-native-status'), nativeDirect=$('.wg-native-download');
  const zipKey=()=>active() && variant()==='standard' ? active().id+':'+slot : '';
  function clearZip(keepAttempt=false){
    zip?.controller?.abort();
    zip=null;zipMessage='';
    if(!keepAttempt){
      clearTimeout(zipAttempt?.timer);
      zipAttempt=null;
    }
  }
  function nativeLink(){
    return open() && !locked() && zipKey() && link.variant==='standard' ? link.url+'&format=wireguard' : '';
  }
  function syncZip(){
    // The iOS share sheet can temporarily hide the page. Discard its private
    // file immediately but retain non-secret feedback for the same device.
    if(!setupAllowed() || addingDevice || !zipKey()){
      if(zip || zipAttempt)clearZip();
    }else if((zip && zip.key!==zipKey()) || (zipAttempt && zipAttempt.key!==zipKey()))clearZip();
    else if(!open() && zip)clearZip(true);
    const attempt=zipAttempt?.key===zipKey()?zipAttempt:null;
    const waiting=!!zip?.loading;
    native.disabled=locked() || waiting || !!attempt?.pending;
    native.textContent=t(waiting?'nativePreparing':'native');
    const message=attempt?.message || zipMessage;
    zipStatus.textContent=message?t(message)+(attempt?.error?' ('+attempt.error+')':''):'';
    zipStatus.hidden=!message;
    // A user-activated, normal HTTPS download is independent of Web Share and
    // object URLs. Never start it automatically on iOS or share a ticket URL.
    const url=(attempt || ['nativeUnavailable','nativeDirectStarted'].includes(zipMessage))?nativeLink():'';
    nativeDirect.hidden=!url;
    if(url){nativeDirect.href=url;}else nativeDirect.removeAttribute('href');
  }
  async function prepareZip(retry=false){
    if(!nativeLink())return;
    if(zip && zip.key===zipKey() && (zip.file || zip.loading || !retry))return;
    clearZip(true);
    const state={key:zipKey(),loading:true,controller:new AbortController(),file:null};
    const url=nativeLink();
    zip=state;syncZip();
    const timeout=setTimeout(()=>state.controller.abort(),15000);
    try{
      const response=await fetch(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:state.controller.signal});
      if(!response.ok)throw Error();
      const bytes=await response.arrayBuffer();
      const magic=new Uint8Array(bytes,0,Math.min(4,bytes.byteLength));
      if(magic.length!==4 || magic[0]!==80 || magic[1]!==75 || magic[2]!==3 || magic[3]!==4)throw Error();
      if(zip!==state || !open() || zipKey()!==state.key)return;
      state.file=new File([bytes],'TOLF-WireGuard.zip',{type:'application/zip'});
    }catch{
      if(zip===state)zipMessage='nativeUnavailable';
    }finally{
      clearTimeout(timeout);
      if(zip===state){state.loading=false;state.controller=null;syncZip();}
    }
  }
  async function shareZip(){
    const target=action();
    if(!target || target.variant!=='standard'){
      if(zipKey() && open()){zipMessage='retry';syncZip();}
      return;
    }
    if(!zip?.file || zip.key!==zipKey()){
      prepareZip(true);return;
    }
    const file=zip.file;
    if(zipAttempt?.pending)return;
    clearTimeout(zipAttempt?.timer);
    const attempt={key:zipKey(),pending:true,message:'nativeOpening',error:'',timer:0};
    zipAttempt=attempt;
    const complete=(message,error='')=>{
      if(zipAttempt!==attempt)return;
      clearTimeout(attempt.timer);
      attempt.pending=false;attempt.message=message;attempt.error=error;
      syncZip();
    };
    if(typeof navigator.share==='function'){
      try{
        if(typeof navigator.canShare==='function' && !navigator.canShare({files:[file]})){
          complete('nativeShareError','NotSupported');return;
        }
        // Invoke Web Share directly in the trusted click before DOM mutation,
        // waiting for another response, or any other asynchronous operation.
        const share=navigator.share({files:[file]});
        syncZip();
        // Some Safari versions neither show the sheet nor settle its promise.
        // Leave the actual HTTPS download available even in this situation.
        attempt.timer=setTimeout(()=>complete('nativeShareFallback'),5000);
        await share;
        complete('nativeShareFallback');
      }catch(error){
        const name=['AbortError','NotAllowedError','InvalidStateError','TypeError','DataError','NotSupportedError'].includes(error?.name)?error.name:'';
        complete(name==='AbortError'?'nativeShareFallback':'nativeShareError',name==='AbortError'?'':name);
      }
    }else if(ios()){
      complete('nativeShareError','NotSupported');
    }else{
      downloadFile(file);
      if(zipAttempt===attempt){zipAttempt=null;syncZip();}
    }
  }
  nativeDirect.addEventListener('click',event=>{
    if(!nativeLink() || nativeDirect.hidden){event.preventDefault();return;}
    // Do not change the href during the click or attempt a programmatic download.
    if(zipAttempt){
      clearTimeout(zipAttempt.timer);
      zipAttempt.pending=false;zipAttempt.message='nativeDirectStarted';zipAttempt.error='';
    }else zipMessage='nativeDirectStarted';
    setTimeout(syncZip,0);
  });
  function clearPrepared(){
    clearTimeout(expiry);
    if(prepared) hint.textContent='';
    prepared=null;
  }
  function cancel(keepZipAttempt=false){
    clearPrepared();clearZip(keepZipAttempt);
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
    const subs=variantDevices();
    // An unrecognized browser must not silently reuse a different device's VPN key.
    if (!variant() || (!active() && !explicit)) slot='';
    if (active()) {if(explicit)remember(slot);explicit=false;delete pendingNames[slot];delete pendingRoutes[slot];rememberVariant(active().variant||'obfuscated',slot);}
    const choices=[];
    if (!active()) {
      const placeholder=new Option(namedDraft()?pendingNames[slot]:t(slot?'draft':'choose'),'');
      placeholder.disabled=true;choices.push(placeholder);
    }
    for (const d of subs) choices.push(new Option(selectorName(d),d.slot));
    const next=active()?slot:'';
    const signature=JSON.stringify(choices.map(o=>[o.value,o.text]));
    if (selector.dataset.options!==signature) {
      selector.replaceChildren(...choices);
      selector.dataset.options=signature;
    }
    selector.value=next;
    $('.wg-old').hidden=!data.devices.some(d=>!d.slot);
    status.textContent=!variant()||hint.textContent===t('saved')?'':!ready()?t('offline'):!active()&&data.devices.length>=10?t('limit'):
      !slot || active() || !namedDraft()?'':t('creatingAccess');
    list.replaceChildren();
    for(const d of data.devices){
      const row=document.createElement('div'), label=document.createElement('span');
      label.textContent=profileName(d);
      const state=document.createElement('small');
      state.textContent=t(d.variant||'obfuscated')+' · '+t(d.slot?'active':'old')+' · '+(d.handshake?t('seen')+' '+new Date(d.handshake*1000).toLocaleString():t(d.synced?'ready':'wait'));
      label.append(state);
      const revoke=document.createElement('button');
      revoke.type='button'; revoke.className='danger'; revoke.textContent=t('revoke'); revoke.disabled=busy;
      revoke.onclick=()=>{if(confirm(profileName(d)+'\n'+t('ask'))) revokeDevice(d);};
      const rename=document.createElement('button');rename.type='button';rename.className='secondary';rename.textContent=t('rename');rename.disabled=busy;
      rename.onclick=()=>{const value=window.prompt(t('deviceName'),d.name||'');if(value!==null)saveDeviceName(d,value);};
      const actions=document.createElement('div');actions.className='wg-device-actions';actions.append(rename,revoke);
      row.append(label,actions); list.append(row);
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
        clearPrepared();clearZip();
        link=null; explicit=false; slot=''; remember('');
      }
      panel.hidden=false;
      showDevices();
      if(!open() || !eligible()){
        link=null;controls();return;
      }
      if(link && link.slot===slot && link.until>Date.now()+20000 && link.active===!!active()){prepareZip();return;}
      link=null; controls();
      const start=Date.now();
      const selected=variant();
      const grant=await request('clash-link?slot='+slot+(explicit?'&new=1':'')+'&variant='+encodeURIComponent(selected),'POST');
      if(run!==seq || !open()) return;
      if(grant.slot!==slot || (grant.variant||'obfuscated')!==selected || !/^[A-Za-z0-9_-]{43}$/.test(grant.ticket) ||
         !/^[a-f0-9]{16}$/.test(grant.id) || !Number.isInteger(grant.ttl) || grant.ttl<1 || grant.ttl>300) throw Error();
      const url=API+'/wireguard/TOLF-Riga.yaml?ticket='+grant.ticket;
      let name=grant.name||null;
      // Preserve a saved name if a five-minute unactivated reservation expires.
      if(!grant.subscription && pendingNames[slot] && pendingNames[slot]!==name){
        const res=await request('name/'+grant.id,'POST',{name:pendingNames[slot]});
        if(run!==seq || !open())return;
        name=res.name;
      }
      // A new access must be registered by the explicit Create action, not by
      // the subsequent Install or Download action. The existing API registers
      // the peer on the first configuration GET. Do not retain or show its file.
      if(!grant.subscription){
        if(!namedDraft() || !validName(name) || name!==pendingNames[slot] || !Array.isArray(pendingRoutes[slot]))throw Error();
        // Persist the user's routing choices on the reservation before its
        // first configuration GET registers the access. Reapply on a retry
        // if the five-minute reservation has expired and been recreated.
        const countries=pendingRoutes[slot];
        if(!sameCountries(grant.directCountries,countries)){
          const res=await request('direct/'+grant.id,'POST',{countries});
          if(run!==seq || !open() || !setupAllowed())return;
          if(!sameCountries(res.directCountries,countries))throw Error();
          grant.directCountries=res.directCountries;
        }
        const response=await fetch(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(15000)});
        if(!response.ok)throw response.status;
        try{await response.body?.cancel();}catch{}
        if(run!==seq || !open() || !setupAllowed())return;
      }
      // Confirm creation using the authoritative device list before enabling
      // delivery. A retry resolves the same reservation, not another device.
      if(!active()){
        const result=await request('devices');
        if(run!==seq || !open() || !setupAllowed())return;
        const created=result.devices.find(d=>d.slot===slot && d.id===grant.id && (d.variant||'obfuscated')===selected);
        if(!created || (namedDraft() && (created.name!==pendingNames[slot] || !sameCountries(created.directCountries,pendingRoutes[slot]))))throw Error();
        data=result;
        name=created.name;
        remember(slot);
        showDevices();
      }
      delete pendingNames[slot];delete pendingRoutes[slot];
      link={slot,variant:grant.variant || 'obfuscated',id:grant.id,name,directCountries:active()?.directCountries??grant.directCountries,active:true,url,until:start+grant.ttl*1000,
        uri:'clashmeta://install-config?rules=original&url='+encodeURIComponent(url)};
      pending=null;
      controls();prepareZip();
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
    const saved=rememberedVariant(selected)||remembered();
    const known=variantDevices().find(d=>d.slot===saved);
    // New profiles are never created by changing a variant.
    if(explicit){delete pendingNames[slot];delete pendingRoutes[slot];}
    slot=known?saved:'';
    addingDevice=false;newNameInput.value='';newCountries=[];
    explicit=false;
    pending=null;cancel();
    if(known)remember(slot);
    showDevices();refresh();
  };
  selector.onchange=()=>{
    const selected=selector.value;
    if(busy || addingDevice || !setupAllowed() || !variantDevices().some(d=>d.slot===selected))return;
    if(explicit){delete pendingNames[slot];delete pendingRoutes[slot];}
    cancel();pending=null;explicit=false;slot=selected;newNameInput.value='';newCountries=[];
    remember(slot);
    showDevices();refresh();
  };
  beginAdd.onclick=()=>{
    if(beginAdd.disabled || !setupAllowed())return;
    addingDevice=true;newNameInput.value='';newCountries=[];
    cancel();newNameInput.focus();
  };
  cancelAdd.onclick=()=>{
    if(cancelAdd.disabled)return;
    addingDevice=false;newNameInput.value='';newCountries=[];
    cancel();refresh();
  };
  add.onclick=()=>{
    if(add.disabled || !setupAllowed() || !validName(newNameInput.value))return;
    if(!signed || !variant() || !ready() || data.devices.length>=10 || (explicit && slot && !active()))return;
    const name=newNameInput.value.trim(), countries=newCountries.slice();
    addingDevice=false;cancel();pending=null;explicit=true;
    slot=randomSlot();
    pendingNames[slot]=name;pendingRoutes[slot]=countries;
    newNameInput.value='';newCountries=[];
    showDevices();refresh();
  };
  function action(){
    if(!open() || busy || !setupAllowed() || addingDevice || !active()) return null;
    if(locked()){ hint.textContent=t('retry'); refresh(); return null; }
    revokedNotice.hidden=true;
    remember(slot);rememberVariant(link.variant||'obfuscated',slot);
    return link;
  }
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
  function downloadFile(file){
    const a=document.createElement('a');
    const url=URL.createObjectURL(file);
    a.href=url; a.download=file.name;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function shareConfig(kind){
    const target=action();
    const isZip=kind==='zip';
    if(!target || (isZip && target.variant!=='standard')) return;
    const run=++seq;
    const current=()=>run===seq && open() && link===target && !subscription.hidden;
    const rules=JSON.stringify(active()?.directCountries ?? target.directCountries);
    const retry=prepared?.kind===kind && prepared.id===target.id && prepared.slot===slot && prepared.rules===rules;
    let file=retry ? prepared.file : null;
    clearPrepared();
    clearTimeout(timer);busy=true;controls();
    hint.textContent='';
    try {
      // Access is already registered. Only this action offers a file to the user.
      if(!file){
        const res=await fetch(target.url+(isZip?'&format=wireguard':''),{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(15000)});
        if(!res.ok) throw Error();
        const blob=await res.blob();
        if(!blob.size) throw Error();
        file=new File([blob],isZip?'TOLF-WireGuard.zip':'TOLF.yaml',{type:isZip?'application/zip':'text/plain'});
      }
      if(!current()) return;
      if(typeof navigator.share==='function'){
        try {
          if(!retry && navigator.userActivation?.isActive===false){
            prepared={file,id:target.id,slot,rules,kind};
            expiry=setTimeout(clearPrepared,30000);
            hint.textContent=t(isZip?'nativeShareAgain':'shareAgain');
            return;
          }
          await navigator.share({files:[file]});
          if(current() && !isZip) hint.textContent=t('static');
          return;
        } catch(error){
          if(!current() || error?.name==='AbortError' || error?.name==='InvalidStateError') return;
          if(!retry && error?.name==='NotAllowedError'){
            prepared={file,id:target.id,slot,rules,kind};
            expiry=setTimeout(clearPrepared,30000);
            hint.textContent=t(isZip?'nativeShareAgain':'shareAgain');
            return;
          }
        }
      }
      if((ios() || typeof navigator.share==='function') && !window.confirm(t(isZip?'nativeConfirm':'confirmDownload'))) return;
      downloadFile(file);
      if(!isZip) hint.textContent=t('static');
    } catch { if(current()) hint.textContent=t('error'); }
    finally {if(run===seq){busy=false;controls();refresh();}}
  }
  issue.onclick=()=>shareConfig('yaml');
  native.onclick=shareZip;
  async function revokeDevice(d){
    if(!signed || busy || android() || !setupAllowed()) return;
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
    confirmed=false;pending=null;pendingNames={};pendingRoutes={};newCountries=[];addingDevice=false;newNameInput.value='';mode.value='';recommendation="";++countryRun;
    busy=false;cancel();signed=!!value?.authenticated;data=null;
    explicit=false;slot='';panel.hidden=true;panel.open=false;
    list.replaceChildren();selector.replaceChildren();delete selector.dataset.options;
    status.textContent='';controls();if(signed) refresh();
  }
  function suspend(keepZipAttempt=false){
    cancel(keepZipAttempt);busy=false;
  }
  function resume(){ if(signed && !document.hidden) refresh(); }
  panel.ontoggle=()=>{if(panel.open){suggest();refresh();}else if(!busy && data) cancel();};
  window.addEventListener('tolf:account-state',e=>account(e.detail));
  let lastPlatform=typeof currentPlatform==='undefined'?null:currentPlatform;
  window.addEventListener('vpnplatformchange',()=>{
    if(lastPlatform!==currentPlatform){
      lastPlatform=currentPlatform;
      confirmed=false;addingDevice=false;newNameInput.value='';newCountries=[];cancel();busy=false;
    }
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
  document.addEventListener('visibilitychange',()=>document.hidden?suspend(true):resume());
  window.addEventListener('pagehide',()=>{confirmed=false;addingDevice=false;newNameInput.value='';newCountries=[];suspend();});
  window.addEventListener('pageshow',resume);
  new MutationObserver(()=>{translate();if(data) showDevices();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  translate();
  account(window.tolfAccountState);
})();
