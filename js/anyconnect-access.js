// Personal access. Import passwords and bearer links live only in page memory.
(() => {
  const root = document.getElementById("anyConnectAccess");
  if (!root) return;
  // Keep the existing controls and their policy handlers when rebuilding the steps.
  const routingControls = document.getElementById("anyConnectModeRow");
  if (routingControls) {
    routingControls.classList.add("oc-device-routing");
    root.append(routingControls);
  }
  const GUIDE = "https://www.cisco.com/c/en/us/td/docs/security/vpn_client/anyconnect/Cisco-Secure-Client-5/admin/guide/cisco-secure-client-admin-guide-new/ac-on-mobile-devices-intro/t_automate_anyconnect_actions_using_the_uri_handler.html";
  const COPY = {
    ru: {
      title: "Доступ AnyConnect", device: "Устройство", newDevice: "Название нового устройства",
      create: "Создать доступ", additional: "Создать дополнительный доступ", cancel: "Отмена", resume: "Завершить выдачу", refresh: "Повторить попытку", choose: "Выберите устройство",
      install: "Установите Cisco Secure Client (AnyConnect).", app: "Установить Cisco Secure Client",
      control: "Перед импортом сертификата откройте настройки приложения Cisco Secure Client и выберите External Control → Prompt. Затем вернитесь сюда и нажмите «Импортировать в AnyConnect».",
      controlReminder: "Перед нажатием «Добавить в AnyConnect» проверьте, что в приложении Cisco Secure Client выбрано External Control → Prompt.",
      enableTitle: "Включите VPN",
      certificate: "Получите сертификат для импорта в AnyConnect", prepare: "Получить сертификат",
      passwordHelp: "Этот пароль понадобится при импорте данного сертификата в приложение Cisco Secure Client (AnyConnect).",
      connectionLinkHelp: "После добавления соединения получите сертификат и импортируйте его в AnyConnect.",
      import: "Импортировать в AnyConnect", download: "Скачать сертификат .p12", password: "Пароль импорта",
      copy: "Скопировать пароль", copied: "Пароль скопирован",
      expires: "Ссылка одноразовая и действует 2 часа. Пароль понадобится при импорте. После обновления страницы получите новую ссылку.",
      expired: "Ссылка истекла. Получите новый сертификат и ссылки.",
      manual: "Для ручного импорта сохраните файл .p12. На iPhone и iPad откройте его в «Файлах» и через «Поделиться» передайте в Cisco Secure Client. Используйте указанный пароль импорта.",
      windows: "Скачайте файл .p12. Откройте его и импортируйте с указанным паролем в хранилище сертификатов текущего пользователя → Личное.",
      connect: "Добавьте соединение", add: "Добавить в AnyConnect",
      return: "Сначала добавьте соединение в AnyConnect. Затем вернитесь сюда и импортируйте сертификат в шаге 4. VPN включайте после импорта сертификата.",
      host: "Для ручного добавления: адрес oc.tolf.is:4443. После импорта сертификата в шаге 4 выберите его в настройках этого соединения.",
      enable: "Включите VPN в приложении. Если предлагается группа, оставьте группу по умолчанию. Вернитесь на сайт: зелёная точка появится после подтверждения сессии выбранного устройства. Маршрутизацию меняйте здесь.",
      ready: "Доступ готов", pending: "Выдача не завершена", revoking: "Отзыв выполняется",
      unavailable: "Выдача пока недоступна. Обновите после активации сервера.", loading: "Загрузка…",
      failed: "Не удалось выполнить действие.",
      revoke: "Отозвать доступ", confirm: "Отозвать доступ этого устройства? Его VPN-соединение будет отключено.",
      revoked: "Доступ отозван.", revokePending: "Отзыв принят. Сервер завершит отключение после восстановления связи.",
      separate: "Создавайте отдельный доступ для каждого устройства. Сертификат и пароль предназначены только для вас.",
      docs: "Инструкция Cisco", name: "Мой iPad"
    },
    en: {
      title: "AnyConnect access", device: "Device", newDevice: "New device name",
      create: "Create access", additional: "Create additional access", cancel: "Cancel", resume: "Complete issuance", refresh: "Try again", choose: "Choose a device",
      install: "Install Cisco Secure Client (AnyConnect).", app: "Install Cisco Secure Client",
      control: "Before importing the certificate, open Cisco Secure Client settings and select External Control → Prompt. Then return here and select “Import into AnyConnect”.",
      controlReminder: "Before selecting “Add to AnyConnect”, check that Cisco Secure Client has External Control → Prompt selected.",
      enableTitle: "Enable VPN",
      certificate: "Get the certificate for import into AnyConnect", prepare: "Get certificate",
      passwordHelp: "Use this password when importing this certificate into Cisco Secure Client (AnyConnect).",
      connectionLinkHelp: "After adding the connection, get the certificate and import it into AnyConnect.",
      import: "Import into AnyConnect", download: "Download .p12 certificate", password: "Import password",
      copy: "Copy password", copied: "Password copied",
      expires: "The link works once and expires in 2 hours. Use this password during import. After reloading the page, get a new link.",
      expired: "The link expired. Get a new certificate and links.",
      manual: "For manual import, save the .p12 file. On iPhone and iPad, open it in Files and use Share to send it to Cisco Secure Client. Use the displayed import password.",
      windows: "Download the .p12 file. Open it and import it with this password into Current User → Personal certificate store.",
      connect: "Add the connection", add: "Add to AnyConnect",
      return: "First add the connection in AnyConnect. Then return here and import the certificate in step 4. Enable VPN after importing the certificate.",
      host: "For manual setup: server oc.tolf.is:4443. After importing the certificate in step 4, select it in this connection’s settings.",
      enable: "Enable VPN in the app. Keep the default group if asked. Return here: the green dot appears after this device’s session is confirmed. Change routing here.",
      ready: "Access ready", pending: "Issuance incomplete", revoking: "Revocation in progress",
      unavailable: "Issuance is unavailable. Refresh after server activation.", loading: "Loading…",
      failed: "The action failed.",
      revoke: "Revoke access", confirm: "Revoke this device’s access? Its VPN connection will be disconnected.",
      revoked: "Access revoked.", revokePending: "Revocation accepted. Disconnection will complete when server connectivity returns.",
      separate: "Create separate access for each device. Keep the certificate and password private.",
      docs: "Cisco instructions", name: "My device"
    },
    lv: {
      title: "AnyConnect piekļuve", device: "Ierīce", newDevice: "Jaunās ierīces nosaukums",
      create: "Izveidot piekļuvi", additional: "Izveidot papildu piekļuvi", cancel: "Atcelt", resume: "Pabeigt izsniegšanu", refresh: "Mēģināt vēlreiz", choose: "Izvēlieties ierīci",
      install: "Instalējiet Cisco Secure Client (AnyConnect).", app: "Instalēt Cisco Secure Client",
      control: "Pirms sertifikāta importēšanas atveriet Cisco Secure Client iestatījumus un izvēlieties External Control → Prompt. Pēc tam atgriezieties šeit un nospiediet “Importēt AnyConnect”.",
      controlReminder: "Pirms nospiežat “Pievienot AnyConnect”, pārbaudiet, vai Cisco Secure Client ir izvēlēts External Control → Prompt.",
      enableTitle: "Ieslēdziet VPN",
      certificate: "Saņemiet sertifikātu importēšanai AnyConnect", prepare: "Saņemt sertifikātu",
      passwordHelp: "Šī parole būs vajadzīga, importējot šo sertifikātu lietotnē Cisco Secure Client (AnyConnect).",
      connectionLinkHelp: "Pēc savienojuma pievienošanas saņemiet sertifikātu un importējiet to AnyConnect.",
      import: "Importēt AnyConnect", download: "Lejupielādēt .p12 sertifikātu", password: "Importēšanas parole",
      copy: "Kopēt paroli", copied: "Parole nokopēta",
      expires: "Saite ir vienreizēja un derīga 2 stundas. Importēšanai izmantojiet šo paroli. Pēc lapas pārlādes saņemiet jaunu saiti.",
      expired: "Saites derīgums beidzies. Saņemiet jaunu sertifikātu un saites.",
      manual: "Manuālai importēšanai saglabājiet .p12 failu. iPhone un iPad atveriet to lietotnē Files un ar Share nosūtiet uz Cisco Secure Client. Izmantojiet norādīto importēšanas paroli.",
      windows: "Lejupielādējiet .p12 failu. Atveriet to un importējiet ar norādīto paroli pašreizējā lietotāja personīgajā sertifikātu krātuvē.",
      connect: "Pievienojiet savienojumu", add: "Pievienot AnyConnect",
      return: "Vispirms pievienojiet savienojumu AnyConnect. Pēc tam atgriezieties šeit un importējiet sertifikātu 4. solī. Ieslēdziet VPN pēc sertifikāta importēšanas.",
      host: "Manuālai pievienošanai: serveris oc.tolf.is:4443. Pēc sertifikāta importēšanas 4. solī izvēlieties to šī savienojuma iestatījumos.",
      enable: "Ieslēdziet VPN lietotnē. Ja tiek prasīta grupa, atstājiet noklusējuma grupu. Atgriezieties vietnē: zaļais punkts parādīsies pēc šīs ierīces sesijas apstiprināšanas. Maršrutēšanu mainiet šeit.",
      ready: "Piekļuve gatava", pending: "Izsniegšana nav pabeigta", revoking: "Notiek atsaukšana",
      unavailable: "Izsniegšana nav pieejama. Atjauniniet pēc servera aktivizēšanas.", loading: "Ielāde…",
      failed: "Darbība neizdevās.",
      revoke: "Atsaukt piekļuvi", confirm: "Atsaukt šīs ierīces piekļuvi? VPN savienojums tiks pārtraukts.",
      revoked: "Piekļuve atsaukta.", revokePending: "Atsaukšana pieņemta. Savienojums tiks pārtraukts pēc saziņas ar serveri atjaunošanas.",
      separate: "Izveidojiet atsevišķu piekļuvi katrai ierīcei. Sertifikāts un parole paredzēti tikai jums.",
      docs: "Cisco instrukcija", name: "Mana ierīce"
    }
  };
  Object.assign(COPY.ru, {iosInstall: "Установить профиль AnyConnect", iosInstallHelp: "Один MobileConfig устанавливает четыре подключения и один сертификат. Подтвердите установку в настройках iPhone или iPad и выберите сервер в Cisco Secure Client.", iosSave: "Скачать MobileConfig"});
  Object.assign(COPY.en, {iosInstall: "Install AnyConnect profile", iosInstallHelp: "One MobileConfig installs four connections and one certificate. Confirm installation in iPhone or iPad Settings and choose a server in Cisco Secure Client.", iosSave: "Download MobileConfig"});
  Object.assign(COPY.lv, {iosInstall: "Instalēt AnyConnect profilu", iosInstallHelp: "Viens MobileConfig instalē četrus savienojumus un vienu sertifikātu. Apstipriniet instalēšanu iPhone vai iPad iestatījumos un izvēlieties serveri Cisco Secure Client.", iosSave: "Lejupielādēt MobileConfig"});
  let account = null, devices = [], selectedId = null, capabilities = null;
  let grant = null, busy = false, loading = false, epoch = 0, message = "", error = false;
  let deviceName = "", creationRequest = null, addingDevice = false;
  let copyNotice = null, copyNoticeTimer = null;
  let downloadedPackage = null;
  let pendingIosFile = null, iosFileTimer = null, iosFileRevision = 0, iosFileBusy = false;
  function resetIosFile() {
    pendingIosFile = null; clearTimeout(iosFileTimer);
    iosFileRevision++;
  }
  window.addEventListener("pagehide", resetIosFile);
  window.addEventListener("vpntransportchange", resetIosFile);
  const iosShareReady = () => ({
    ru: 'Файл готов. Нажмите «Скачать MobileConfig» ещё раз, чтобы открыть меню «Поделиться».',
    en: 'File ready. Tap “Download MobileConfig” again to open the share sheet.',
    lv: 'Fails ir gatavs. Lai atvērtu kopīgošanas izvēlni, vēlreiz nospiediet “Lejupielādēt MobileConfig”.'
  })[document.documentElement.lang] || 'File ready. Tap again to share.';
  async function downloadIosProfile(save, d, base, demand) {
    if (iosFileBusy || busy || loading || !account || selectedId !== d.id || currentPlatform !== "ios") return;
    const token = epoch, revision = iosFileRevision, href = demand.profileUrl(base);
    const matches = () => token === epoch && revision === iosFileRevision && selectedId === d.id &&
      currentPlatform === "ios" && href === demand.profileUrl(base);
    iosFileBusy = true; save.setAttribute("aria-busy","true");
    const progress = window.tolfProgress?.("file");
    try {
      let file;
      if (pendingIosFile?.href === href && pendingIosFile.until > Date.now()) {
        file = pendingIosFile.file;
      } else {
        const response = await fetch(href, {credentials:"include", cache:"no-store", signal:AbortSignal.timeout(60000)});
        if (!response.ok) throw Error("Profile download failed");
        file = new File([await response.arrayBuffer()], "TOLF-AnyConnect.mobileconfig", {type:"application/octet-stream"});
      }
      if (!matches()) return;
      pendingIosFile = null; clearTimeout(iosFileTimer);
      const data = {files:[file]};
      if (typeof navigator !== "undefined" && navigator.share && navigator.canShare) {
        try {
          if (navigator.canShare(data)) {
            if (navigator.userActivation?.isActive === false) {
              // A slow download may outlast Safari's transient user activation.
              // Keep the private file in memory only, briefly, for the next tap.
              pendingIosFile = {file, href, until:Date.now()+60000};
              iosFileTimer = setTimeout(() => { pendingIosFile = null; }, 60000);
              message = iosShareReady(); error = false; render(); return;
            }
            await navigator.share(data);
            if (matches()) { message = ""; error = false; render(); }
            return;
          }
        } catch (cause) {
          if (cause?.name === "AbortError" || !matches()) return;
          // If the browser rejects file sharing, retain normal downloading.
        }
      }
      if (!matches()) return;
      const url = URL.createObjectURL(file);
      const a = element("a"); a.href = url; a.download = file.name;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      message = ""; error = false; render();
    } catch {
      if (matches()) { message = copy().failed; error = true; render(); }
    } finally { progress?.(); iosFileBusy = false; save.removeAttribute("aria-busy"); }
  }
  let statusBadge = null, revokingId=null, revokeNotice=null;
  window.isAnyConnectRevoking=()=>Boolean(revokingId);
  const incomingDevice = new URLSearchParams(window.location?.search || "").get("ocDevice");
  let setupDestination = null, transferNotice = "", transferShareNotice = "";
  let setupSteps = null;
  let confirmedDeviceId = null;
  let importedDeviceId = null;
  let ingressId = 'moscow';
  const demandByDevice = new Map();
  const INGRESS_COPY = {
    ru:{label:'Точка входа',moscow:'Москва',riga:'Рига',us:'Нью-Йорк',spb:'Санкт-Петербург',help:'Для точек входа используются разные соединения и один сертификат этого доступа. Чтобы сменить точку входа, выключите VPN в Cisco Secure Client, выберите другое соединение и включите VPN.'},
    en:{label:'Entry point',moscow:'Moscow',riga:'Riga',us:'New York',spb:'Saint Petersburg',help:'Entry points use separate connections and the same access certificate. To switch entry points, disconnect VPN in Cisco Secure Client, select the other connection and reconnect.'},
    lv:{label:'Ieejas punkts',moscow:'Maskava',riga:'Rīga',us:'Ņujorka',spb:'Sanktpēterburga',help:'Ieejas punktiem ir atsevišķi savienojumi ar vienu šīs piekļuves sertifikātu. Lai mainītu ieejas punktu, Cisco Secure Client atvienojiet VPN, izvēlieties otru savienojumu un pievienojieties vēlreiz.'}
  };
  const ingressCopy = () => INGRESS_COPY[document.documentElement.lang] || INGRESS_COPY.en;
  const ingresses = () => (capabilities?.ingresses || [{id:'moscow',host:'oc.tolf.is:4443'}])
    .filter(item => item.id === 'spb' && item.host === 'oc-spb.tolf.is:4443' || item.id === 'moscow' && item.host === 'oc.tolf.is:4443' || item.id === 'riga' && item.host === 'oc-riga.tolf.is:443' || item.id === 'us' && ['oc-us.tolf.is:4443','oc-us-moscow.tolf.is:4443'].includes(item.host));
  const windowsChoices=new Map();
  function windowsPoints(id){
    const checked=windowsChoices.get(id);
    return ['moscow','riga','spb','us'].map(key=>ingresses().find(p=>p.id===key)).filter(p=>p&&(!checked||checked.has(p.id)));
  }
  const ingress = () => (currentPlatform==='windows'&&windowsPoints(selectedId)[0]) || ingresses().find(item => item.id === ingressId) || ingresses()[0] || {id:'moscow',host:'oc.tolf.is:4443'};
  function selectIngress(id) {
    if (busy || loading || !ingresses().some(item => item.id === id) || ingressId === id) return;
    ingressId = id; confirmedDeviceId = null; saveSetup();
    render(); window.refreshAnyConnectIngress?.();
  }
  const CERTIFICATE_COPY = {
    ru:{already:"Сертификат уже импортирован", done:"✓ Сертификат уже импортирован", help:"Если сертификат этого доступа уже установлен в Cisco Secure Client, повторный импорт не нужен. Выберите его в настройках нового соединения."},
    en:{already:"Certificate already imported", done:"✓ Certificate already imported", help:"If this access certificate is already installed in Cisco Secure Client, no new import is needed. Select it in the new connection settings."},
    lv:{already:"Sertifikāts jau importēts", done:"✓ Sertifikāts jau importēts", help:"Ja šīs piekļuves sertifikāts jau ir instalēts Cisco Secure Client, atkārtota importēšana nav vajadzīga. Izvēlieties to jaunā savienojuma iestatījumos."}
  };
  const certificateCopy = () => CERTIFICATE_COPY[document.documentElement.lang] || CERTIFICATE_COPY.en;
  const STEP_COPY = {
    ru: {confirm:"Соединение добавлено", blocked:"Сначала добавьте соединение в AnyConnect и подтвердите завершение предыдущего шага."},
    en: {confirm:"Connection added", blocked:"First add the connection in AnyConnect and confirm completion of the previous step."},
    lv: {confirm:"Savienojums pievienots", blocked:"Vispirms pievienojiet savienojumu AnyConnect un apstipriniet iepriekšējā soļa pabeigšanu."}
  };
  const stepCopy = () => STEP_COPY[document.documentElement.lang] || STEP_COPY.en;
  const completedCopy = () => ({ru:{done:"✓ Соединение добавлено",again:"Добавить заново"},en:{done:"✓ Connection added",again:"Add again"},lv:{done:"✓ Savienojums pievienots",again:"Pievienot vēlreiz"}}[document.documentElement.lang] || {done:"✓ Connection added",again:"Add again"});
  let transferGrant = null, transferTimer = null;
  const TRANSFER_COPY = {
    ru: {create:"Создать ссылку для установки", title:"Ссылка для установки", help:"Отправьте ссылку получателю. Для установки не требуется вход в личный кабинет.", expires:"Ссылка действует 24 часа и используется один раз для получения сертификата.", update:"Передача без входа станет доступна после обновления API на UK."},
    en: {create:"Create installation link", title:"Installation link", help:"Send this link to the recipient. No account sign-in is needed for installation.", expires:"The link lasts 24 hours and can be used once to obtain the certificate.", update:"Guest transfer requires the UK API update."},
    lv: {create:"Izveidot instalēšanas saiti", title:"Instalēšanas saite", help:"Nosūtiet saiti saņēmējam. Instalēšanai nav jāpiesakās kontā.", expires:"Saite derīga 24 stundas un izmantojama vienu reizi sertifikāta saņemšanai.", update:"Pārsūtīšanai bez pieteikšanās nepieciešams UK API atjauninājums."}
  };
  const transferCopy = () => TRANSFER_COPY[document.documentElement.lang] || TRANSFER_COPY.en;
  const DELIVERY_COPY = {
    ru: {local:"Настроить на этом устройстве", remote:"Создать ссылку для другого устройства", help:"Откройте эту ссылку на нужном устройстве и войдите в тот же личный кабинет TOLF. Будет выбран этот доступ. Затем добавьте соединение и импортируйте сертификат.", copy:"Скопировать ссылку", share:"Поделиться ссылкой", copied:"Ссылка скопирована", shareCopied:"Меню «Поделиться» недоступно. Ссылка скопирована.", shareManual:"Не удалось открыть меню «Поделиться». Скопируйте выделенную ссылку.", shareCancelled:"Если меню не открылось, воспользуйтесь значком копирования.", missing:"В текущем личном кабинете нет этого доступа. Войдите в личный кабинет, в котором он создан."},
    en: {local:"Set up on this device", remote:"Create link for another device", help:"Open this link on the target device and sign in to the same TOLF account. This access will be selected. Then add the connection and import the certificate.", copy:"Copy link", share:"Share link", copied:"Link copied", shareCopied:"Sharing unavailable. Link copied.", shareManual:"Unable to open the share sheet. Copy the selected link.", shareCancelled:"If the share sheet did not open, use the copy icon.", missing:"This access is unavailable in this account. Sign in to the account that created it."},
    lv: {local:"Iestatīt šajā ierīcē", remote:"Izveidot saiti citai ierīcei", help:"Atveriet saiti vajadzīgajā ierīcē un piesakieties tajā pašā TOLF kontā. Tiks izvēlēta šī piekļuve. Pēc tam pievienojiet savienojumu un importējiet sertifikātu.", copy:"Kopēt saiti", share:"Kopīgot saiti", copied:"Saite nokopēta", shareCopied:"Kopīgošanas izvēlne nav pieejama. Saite nokopēta.", shareManual:"Neizdevās atvērt kopīgošanas izvēlni. Kopējiet atlasīto saiti.", shareCancelled:"Ja kopīgošanas izvēlne neatvērās, izmantojiet kopēšanas ikonu.", missing:"Šī piekļuve šajā kontā nav pieejama. Piesakieties kontā, kurā tā izveidota."}
  };
  const deliveryCopy = () => DELIVERY_COPY[document.documentElement.lang] || DELIVERY_COPY.en;
  const SESSION_COPY = {
    ru: {connected:"Подключено", disconnected:"Не подключено", checking:"Проверяем подключение…", failed:"Не удалось проверить", forDevice:"для"},
    en: {connected:"Connected", disconnected:"Not connected", checking:"Checking connection…", failed:"Unable to check", forDevice:"for"},
    lv: {connected:"Savienots", disconnected:"Nav savienots", checking:"Pārbauda savienojumu…", failed:"Neizdevās pārbaudīt", forDevice:"ierīcei"}
  };
  const sessionCopy = () => SESSION_COPY[document.documentElement.lang] || SESSION_COPY.en;
  window.updateAnyConnectSessionStatus = () => {
    if (!statusBadge || revokingId) return;
    const d = devices.find(d => d.id === selectedId);
    if (!d) return;
    const snapshot = window.getAnyConnectSessionStatus?.();
    const state = d.state !== "active" ? d.state : snapshot?.id === d.id ? snapshot.status : "checking";
    const points = state === 'connected' ? Object.entries(snapshot?.nodes || {}).filter(([,value]) => value.connected === true).map(([name]) => ingressCopy()[name]).filter(Boolean) : [];
    statusBadge.textContent = d.state !== "active" ? (d.state === "pending" ? copy().pending : copy().revoking) : sessionCopy()[state] + (points.length ? ' · ' + points.join(', ') : '');
    statusBadge.className = "oc-device-status oc-session-" + state;
  };
  const copy = () => {
    const base=COPY[document.documentElement.lang] || COPY.en;
    if(currentPlatform!=="windows")return base;
    const extra={
      ru:{return:"Создайте профиль подключения в OpenConnect GUI с адресом выбранной точки входа. Затем получите сертификат в шаге 4.",windows:"Скачайте файл .p12. В настройках профиля OpenConnect GUI укажите этот файл как клиентский сертификат и используйте указанный пароль.",passwordHelp:"Этот пароль понадобится для открытия файла сертификата .p12 в OpenConnect GUI."},
      en:{return:"Create a connection profile in OpenConnect GUI using the selected entry point address. Then get the certificate in step 4.",windows:"Download the .p12 file. Select this file as the client certificate in the OpenConnect GUI profile and use the displayed password.",passwordHelp:"Use this password to open the .p12 certificate file in OpenConnect GUI."},
      lv:{return:"Izveidojiet savienojuma profilu OpenConnect GUI ar atlasītā ieejas punkta adresi. Pēc tam saņemiet sertifikātu 4. solī.",windows:"Lejupielādējiet .p12 failu. OpenConnect GUI profilā atlasiet šo failu kā klienta sertifikātu un izmantojiet norādīto paroli.",passwordHelp:"Izmantojiet šo paroli, lai OpenConnect GUI atvērtu .p12 sertifikāta failu."}
    }[document.documentElement.lang] || {
      return:"Create a connection profile in OpenConnect GUI, then get the certificate in step 4.",
      windows:"Select the downloaded .p12 file as the client certificate in OpenConnect GUI.",
      passwordHelp:"Use this password with the .p12 certificate in OpenConnect GUI."
    };
    return {...base,...extra};
  };
  const DEVICE_LIMIT = 8;
  const ERROR_COPY = {
    ru: {limit:"Максимальное количество устройств — 8.", auth:"Сеанс входа завершён. Войдите в личный кабинет.", forbidden:"Нет разрешения на это действие.", unavailable:"Сервер временно недоступен.", timeout:"Сервер не ответил вовремя.", network:"Не удалось связаться с сервером."},
    en: {limit:"Maximum number of devices — 8.", auth:"Your sign-in session expired. Sign in to your account.", forbidden:"You do not have permission for this action.", unavailable:"The server is temporarily unavailable.", timeout:"The server did not respond in time.", network:"Unable to reach the server."},
    lv: {limit:"Maksimālais ierīču skaits — 8.", auth:"Pieteikšanās sesija ir beigusies. Piesakieties savā kontā.", forbidden:"Šai darbībai nav atļaujas.", unavailable:"Serveris īslaicīgi nav pieejams.", timeout:"Serveris neatbildēja laikā.", network:"Neizdevās sazināties ar serveri."}
  };
  const errorCopy = () => ERROR_COPY[document.documentElement.lang] || ERROR_COPY.en;
  const deviceLimitReached = () => devices.filter(d =>
    ["pending", "active", "revoking"].includes(d.state) && Date.parse(d.expires_at) > Date.now()
  ).length >= DEVICE_LIMIT;
  function actionError(cause) {
    const text = errorCopy();
    if (cause?.message === "Device limit reached") return text.limit;
    if (cause?.status === 401) return text.auth;
    if (cause?.status === 403) return text.forbidden;
    if (cause?.status >= 500) return text.unavailable;
    if (cause?.message === "Request timed out" || cause?.name === "AbortError") return text.timeout;
    if (cause instanceof TypeError) return text.network;
    return copy().failed;
  }
  function beginAdditionalDevice() {
    message = ""; error = false;
    if (deviceLimitReached()) {
      addingDevice = false; message = errorCopy().limit; error = true;
    } else {
      addingDevice = true;
    }
    render();
  }
  const matching=()=>devices.filter(d=>d.platform===currentPlatform);
  const selected = () => window.isCiscoClientConfirmed?.(currentPlatform) ? matching().find(d => d.id === selectedId && d.state === "active") || null : null;
  window.ocAccess = { selected, accountUsername: () => account?.vpn?.username || "", ingress, ingresses, selectIngress };
  const path = id => "/oc/access/devices/" + encodeURIComponent(id);
  function connectionUri(d) {
    const point = ingress();
    const prefix = 'TOLF ' + ({moscow:'Moscow',riga:'Riga',spb:'Saint Petersburg',us:'New York'}[point.id]) + ' ';
    const name = d.connectionNames?.[point.id] || Array.from(prefix + d.label).slice(0,24).join("").trimEnd();
    const params = {name, host:point.host, usecert:"true", certcommonname:d.username, netroam:"true"};
    return "anyconnect://create/?" + Object.entries(params).map(([key,value]) =>
      encodeURIComponent(key) + "=" + encodeURIComponent(value)).join("&");
  }
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(text, action, primary = false) {
    const node = element("button", text, "oc-action " + (primary ? "primary" : "secondary"));
    node.type = "button"; node.disabled = busy || loading;
    node.addEventListener("click", action); return node;
  }
  function link(text, url, primary = false) {
    const node = element("a", text, "button-link oc-action " + (primary ? "primary" : "secondary"));
    node.href = url; node.referrerPolicy = "no-referrer";
    if (url.startsWith("https://") && !url.startsWith(API)) { node.target = "_blank"; node.rel = "noopener noreferrer"; }
    return node;
  }
  const setupKey = () => "tolfOcSetup:" + account?.userId;
  function savedSetup() {
    try { return JSON.parse(sessionStorage.getItem(setupKey())) || {}; } catch { return {}; }
  }
  function saveSetup() {
    if (!account || loading) return;
    try { sessionStorage.setItem(setupKey(), JSON.stringify({selectedId, ingressId})); } catch {}
  }
  function choose(id) {
    resetIosFile();
    resetWindowsFile();
    revokeNotice=null;
    confirmedDeviceId = null;
    importedDeviceId = null;
    transferGrant = null; clearTimeout(transferTimer);
    setupDestination = null; transferNotice = ""; transferShareNotice = "";
    selectedId = id; saveSetup(); grant = null; clearCopyNotice(); clearDownloadedPackage();
    window.refreshAnyConnectTransport?.(); render();
  }
  function clearDownloadedPackage() {
    if (downloadedPackage) URL.revokeObjectURL(downloadedPackage.url);
    downloadedPackage = null;
  }
  async function downloadCertificate() {
    const currentGrant = grant;
    if (!currentGrant) return;
    await perform(async token => {
      if (!downloadedPackage || downloadedPackage.grant !== currentGrant) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        let bytes;
        try {
          const response = await fetch(currentGrant.certificateUrl, {cache:"no-store", credentials:"omit", signal:controller.signal});
          if (!response.ok) throw new Error("Certificate download failed");
          bytes = await response.arrayBuffer();
        } finally { clearTimeout(timer); }
        if (token !== epoch || currentGrant !== grant) return;
        clearDownloadedPackage();
        downloadedPackage = {grant:currentGrant, url:URL.createObjectURL(new Blob([bytes], {type:"application/octet-stream"}))};
      }
      if (token !== epoch || currentGrant !== grant) return;
      const anchor = document.createElement("a");
      anchor.href = downloadedPackage.url;
      anchor.download = "TOLF-AnyConnect.p12";
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    });
  }

  const windowsCopy=()=>({
    ru:{title:"3. Настройте OpenConnect GUI",download:"Скачать файл настройки",help:"1. Закройте OpenConnect: Disconnect → File → Quit.\n2. Скачайте TOLF VPN Setup.cmd и запустите двойным щелчком.\n3. Выберите нужную точку входа в Server и нажмите Connect.\nНа рабочем столе появятся TOLF VPN Restore - … и TOLF VPN Remove - … . Restore восстанавливает весь комплект профилей без сайта в той же учётной записи Windows. Для удаления комплекта закройте OpenConnect, запустите Remove и введите REMOVE.",done:"Файл скачан. Запустите TOLF VPN Setup.cmd на компьютере Windows. Не передавайте файл другим."},
    en:{title:"3. Set up OpenConnect GUI",download:"Download setup file",help:"1. Exit OpenConnect: Disconnect → File → Quit.\n2. Download TOLF VPN Setup.cmd and double-click it.\n3. Select an entry point under Server and click Connect.\nTOLF VPN Restore - … and TOLF VPN Remove - … appear on your Desktop. Restore recovers the set without the website under the same Windows account. To remove the set, exit OpenConnect, run Remove and type REMOVE.",done:"Downloaded. Run TOLF VPN Setup.cmd on Windows. Keep the file private."},
    lv:{title:"3. Iestatiet OpenConnect GUI",download:"Lejupielādēt iestatīšanas failu",help:"1. Aizveriet OpenConnect: Disconnect → File → Quit.\n2. Lejupielādējiet TOLF VPN Setup.cmd un atveriet ar dubultklikšķi.\n3. Laukā Server izvēlieties ieejas punktu un nospiediet Connect.\nDarbvirsmā parādīsies TOLF VPN Restore - … un TOLF VPN Remove - … . Restore atjauno visu komplektu bez vietnes tajā pašā Windows kontā. Lai dzēstu komplektu, aizveriet OpenConnect, palaidiet Remove un ievadiet REMOVE.",done:"Fails lejupielādēts. Palaidiet TOLF VPN Setup.cmd Windows datorā. Neizplatiet failu."}
  }[document.documentElement.lang] || windowsCopyEnglish);
  const windowsCopyEnglish={title:"3. Set up OpenConnect GUI",download:"Download setup file",help:"Run the downloaded setup file. Restore and Remove files will appear on your Desktop.",done:"Run TOLF VPN Setup.cmd on Windows."};
  const windowsExclusions=new Map();
  let pendingWindowsFile=null,windowsRevision=0;
  function resetWindowsFile(){
    pendingWindowsFile=null;
    windowsRevision++;
  }
  window.addEventListener('tolf:windows-policy-change',resetWindowsFile);
  window.addEventListener('pagehide',resetWindowsFile);
  window.addEventListener('vpntransportchange',resetWindowsFile);

  async function deliverWindowsFile(file){
    const nativeWindows=window.tolfClientPlatform==='windows'||/Windows NT/i.test(navigator.userAgent);
    if(!nativeWindows && navigator.share && navigator.canShare){
      try{
        if(navigator.canShare({files:[file]})){
          if(navigator.userActivation?.isActive===false){
            // A long import can outlast the browser's user gesture. Reuse it once.
            pendingWindowsFile={file,until:Date.now()+60000};
            message=({ru:'Файл готов. Нажмите «Скачать файл настройки» ещё раз, чтобы поделиться им.',lv:'Fails ir gatavs. Lai to kopīgotu, vēlreiz nospiediet “Lejupielādēt iestatīšanas failu”.',en:'File ready. Tap “Download setup file” again to share it.'})[document.documentElement.lang]||'File ready. Tap again to share.';
            render();
            return;
          }
          document.getElementById('ocWinDownload')?.focus({preventScroll:true});
          await navigator.share({files:[file]});
          return;
        }
      }catch(e){if(e.name==='AbortError')return;}
    }
    const url=URL.createObjectURL(file);
    const anchor=document.createElement('a');
    anchor.href=url;anchor.download=file.name;
    document.body.appendChild(anchor);anchor.click();anchor.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    message=windowsCopy().done;
    render();
  }

  async function downloadWindowsSetup(d){
    const points=windowsPoints(d.id);
    if(!points.length||busy||loading)return;
    if(pendingWindowsFile && pendingWindowsFile.until>Date.now()){
      const {file}=pendingWindowsFile;
      pendingWindowsFile=null;message='';render();
      return deliverWindowsFile(file);
    }
    pendingWindowsFile=null;
    const point=points[0],revision=windowsRevision;
    const exclusions=windowsExclusions.get(d.id)||"";
    const current=()=>revision===windowsRevision&&selectedId===d.id&&currentPlatform==='windows';
    let file;
    await perform(async token=>{
      const policy=await apiRequest(path(d.id)+"/policy?ingress="+encodeURIComponent(point.id),{cache:"no-store",timeoutMs:30000});
      if(!["auto","ru","lv","us","yt"].includes(policy.mode)||policy.applied!==true)throw Error("Route not applied");
      if(token!==epoch||!current())return;
      const result=await apiRequest(path(d.id)+"/import",{method:"POST",timeoutMs:30000});
      if(token!==epoch||!current()||ingress().id!==point.id)return;
      if(result.deviceId!==d.id||result.username!==d.username)throw Error("Certificate identity mismatch");
      const command=window.TolfWindowsSetup.command(result,points,policy.mode,exclusions);
      file=new File([window.TolfWindowsSetup.file(command)],'TOLF VPN Setup.cmd',{type:'application/octet-stream'});
    },'file');
    if(file&&current())await deliverWindowsFile(file);
  }

  function revokeDevice(d) {
    if (busy||loading||d.state==='revoking'||!window.confirm(copy().confirm+'\n'+d.label)) return;
    return perform(async (token,progress) => {
      resetWindowsFile();
      revokingId=d.id;
      window.pauseAnyConnectChecks?.();
      let state;
      try{
        const result=await apiRequest(path(d.id)+'/revoke',{method:'POST',timeoutMs:70000});
        if(result.device?.id===d.id)state=result.device.state;
      }catch(cause){
        if(token!==epoch)return;
        if(cause.status===401||cause.status===403)throw cause;
      }
      if(token!==epoch)return;
      if(!['revoking','revoked'].includes(state)){
        progress?.stage?.('check');
        try{
          const result=await apiRequest('/oc/access/devices',{cache:'no-store',timeoutMs:12000});
          state=result.devices.find(item=>item.id===d.id)?.state;
        }catch{}
      }
      if(token!==epoch)return;
      if(!['revoking','revoked'].includes(state)){
        error=true;
        const text={ru:'Сервер не подтвердил отзыв. Проверьте статус доступа позже.',en:'Revocation was not confirmed. Check access again later.',lv:'Atsaukšana nav apstiprināta. Vēlāk pārbaudiet piekļuves statusu.'};
        revokeNotice=d.label+' — '+(text[document.documentElement.lang]||text.en);
        return;
      }
      windowsChoices.delete(d.id);windowsExclusions.delete(d.id);demandByDevice.delete(d.id);
      if(state==='revoked')devices=devices.filter(item=>item.id!==d.id);
      else d.state=state;
      selectedId=state==='revoked'?null:d.id;
      grant=null;transferGrant=null;setupDestination=null;transferNotice=''; transferShareNotice = "";
      confirmedDeviceId=null;importedDeviceId=null;
      clearTimeout(transferTimer);clearCopyNotice();clearDownloadedPackage();saveSetup();
      revokeNotice=d.label+' — '+(state==='revoked'?copy().revoked:copy().revokePending);
    },'revoke');
  }
  function clearCopyNotice() {
    clearTimeout(copyNoticeTimer);
    copyNotice = null;
  }
  async function copyPassword() {
    const token = epoch, currentGrant = grant;
    if (!currentGrant) return;
    clearCopyNotice();
    try {
      await copyText(currentGrant.password);
      if (token !== epoch || currentGrant !== grant) return;
      copyNotice = "copied"; render();
      copyNoticeTimer = setTimeout(() => { copyNotice = null; render(); }, 2000);
    } catch {
      if (token === epoch && currentGrant === grant) { copyNotice = "failed"; render(); }
    }
  }
  async function refresh() {
    if (!account) return;
    const token = epoch;
    loading = true; render();
    const finishWait=window.tolfSetupWait?.('anyconnect');
    const results = await Promise.allSettled([
      apiRequest("/oc/access/capabilities", { cache: "no-store", timeoutMs: 30000 }),
      apiRequest("/oc/access/devices", { cache: "no-store", timeoutMs: 30000 })
    ]).finally(()=>finishWait?.());
    if (token !== epoch) return;
    capabilities = results[0].status === "fulfilled" ? results[0].value : null;
    if (!ingresses().some(item => item.id === ingressId)) { ingressId = ingress().id; confirmedDeviceId = null; }
    if (results[1].status === "fulfilled") {
      devices = results[1].value.devices.filter(d => d.state !== "revoked");
      if (!matching().some(d => d.id === selectedId)) {
        selectedId = incomingDevice ? matching().find(d => d.id === incomingDevice)?.id || null : null;
        if (incomingDevice && !selectedId) { message = deliveryCopy().missing; error = true; }
        grant = null;
        clearDownloadedPackage();
      }
    } else { message = actionError(results[1].reason); error = true; }
    loading = false;
    saveSetup();
    window.refreshAnyConnectTransport?.(); render();
  }
  async function perform(action,kind='cert') {
    if (window.tolfManualEntry && !window.tolfManualEntry.ensure()) return;
    if (busy || loading || !account || !window.isCiscoClientConfirmed?.(currentPlatform)) return;
    const token = epoch;
    const progress=window.tolfProgress?.(kind);
    busy=true;message="";error=false;revokeNotice=null;
    try {
      if(kind!=='revoke')render();
      await action(token,progress);
    }
    catch (cause) {
      if(token!==epoch)return;
      if(kind==='access')await refresh();
      if(token!==epoch)return;
      message=actionError(cause);error=true;
      if(kind==='revoke'){revokeNotice=message;message='';}
      if(cause?.message==='Device limit reached')addingDevice=false;
    }finally{
      progress?.();
      if(token===epoch){
        busy=false;
        if(kind==='revoke'){
          revokingId=null;
          window.refreshAnyConnectTransport?.();
        }
        render();
        if(revokeNotice)document.getElementById('ocRevokeResult')?.focus?.();
      }
    }
  }
  async function create(requestId, label, token) {
    const platform=currentPlatform;
    const result = await apiRequest("/oc/access/devices", {
      method: "POST", body: JSON.stringify({ requestId, label, platform }), timeoutMs: 30000
    });
    if (token !== epoch) return;
    creationRequest = null; deviceName = ""; addingDevice = false;
    devices = devices.filter(d => d.id !== result.device.id).concat(result.device);
    if(currentPlatform!==platform)return;
    choose(result.device.id);
    message = copy().ready;
  }
  let dropdowns = [];
  function compactSelect(select, labelText) {
    if (!window.makeVpnDropdown) return select;
    const dropdown = window.makeVpnDropdown(select.id + "Dropdown", labelText, [], value => {
      if (select.disabled) return;
      select.value = value;
      select.dispatchEvent(new Event("change", {bubbles:true}));
    });
    const options = Array.from(select.options).map(option => ({
      value:option.value,label:option.textContent,disabled:select.disabled || option.disabled
    }));
    dropdown.render(options, select.value);
    dropdown.label.hidden = true;
    dropdown.field.classList.add("oc-compact-select");
    const control = dropdown.field.querySelector(".vpn-dropdown-button");
    control.disabled = select.disabled;
    control.id = select.id + "DropdownButton";
    control.setAttribute("aria-label", labelText);
    select.hidden = true;
    select.tabIndex = -1;
    dropdowns.push(dropdown);
    const wrapper = element("div", null, "oc-select-wrapper");
    wrapper.append(select, dropdown.field);
    return wrapper;
  }
  function platformOptions(list){
    const os={ios:'iOS',windows:'Windows',android:'Android'}[currentPlatform];
    const strings={
      ru:['Доступы без указанной системы','Закрепить за '+os,'Скачать файл настройки','Откройте скачанный файл на компьютере Windows с установленным OpenConnect GUI.'],
      en:['Access without a platform','Assign to '+os,'Download setup file','Open the downloaded file on a Windows PC with OpenConnect GUI installed.'],
      lv:['Piekļuves bez norādītas sistēmas','Piesaistīt sistēmai '+os,'Lejupielādēt iestatīšanas failu','Atveriet lejupielādēto failu Windows datorā ar instalētu OpenConnect GUI.']
    };
    const text=strings[document.documentElement.lang]||strings.en;
    if(list.length){
      const details=element('details',null,'oc-step');
      details.append(element('summary',text[0]));
      for(const d of list){
        const row=element('div',null,'oc-actions');
        const target=currentPlatform;
        row.append(element('span',d.label),button(text[1],()=>perform(async token=>{
          await apiRequest(path(d.id)+'/platform',{method:'POST',body:JSON.stringify({platform:target})});
          if(token!==epoch)return;
          d.platform=target;
          if(currentPlatform===target){addingDevice=false;choose(d.id);}
        })));
        details.append(row);
      }
      root.append(details);
    }
    return text;
  }
  function render() {
    if(revokingId)return;
    for (const dropdown of dropdowns) dropdown.destroy?.();
    dropdowns = [];
    statusBadge = null;
    setupSteps = null;
    root.replaceChildren();
    if (!account) return;
    const c = copy(), mobile = currentPlatform !== "windows";
    if (!window.isCiscoClientConfirmed?.(currentPlatform)) return;
    const visible=matching();
    const otherWindows=currentPlatform==='windows'&&window.tolfClientPlatform!=='windows';
    const header = element("div", null, "oc-access-header");
    header.append(element("h3", c.title));
    if (visible.length && !addingDevice) header.append(button(c.additional, beginAdditionalDevice));
    root.append(header, element("p", c.separate, "oc-note"));
    root.append(element("h4", "2. " + c.device));
    if(revokeNotice){
      const result=element('p',revokeNotice,'oc-message'+(error?' oc-error':''));
      result.id='ocRevokeResult';result.tabIndex=-1;result.setAttribute('role',error?'alert':'status');
      root.append(result);
    }
    if (message === errorCopy().limit) {
      const notice = element("p", message, "oc-message oc-error");
      notice.setAttribute("role", "alert"); root.append(notice);
    }
    const platformText=platformOptions(devices.filter(d=>!d.platform&&['active','pending'].includes(d.state)));
    if (visible.length) {
      const label = element("label", c.device); label.setAttribute("for", "ocDeviceSelectDropdownButton"); root.append(label);
      const row = element("div", null, "oc-device-row");
      const select = element("select"); select.id = "ocDeviceSelect"; select.setAttribute("aria-label", c.device);
      select.disabled = busy || loading;
      if (!selectedId) { const placeholder = element("option", c.choose); placeholder.value = ""; placeholder.selected = true; select.append(placeholder); }
      for (const d of visible) {
        const opt = element("option", d.label);
        opt.value = d.id; opt.selected = d.id === selectedId; select.append(opt);
      }
      select.value = selectedId || "";
      select.addEventListener("change", () => choose(select.value)); row.append(compactSelect(select, c.device));
      statusBadge = element("span", null, "oc-device-status");
      statusBadge.setAttribute("role", "status"); statusBadge.setAttribute("aria-live", "polite");
      row.append(statusBadge); window.updateAnyConnectSessionStatus();
      const current = visible.find(d => d.id === selectedId);
      if (current && current.state!=="revoking") {
        const revoke = button(c.revoke, () => revokeDevice(current));
        revoke.className = "oc-action danger";
        row.append(revoke);
      }
      root.append(row);
    }
    const pending = visible.find(d => d.id === selectedId && d.state === "pending");
    if (pending) root.append(button(c.resume, () => perform(token => create(pending.request_id, pending.label, token),'access'), true));
    if ((!visible.length && !loading && capabilities) || addingDevice) {
    root.append(element("label", c.newDevice));
    const name = element("input"); name.type = "text"; name.maxLength = 80; name.value = deviceName;
    name.placeholder = c.name; name.setAttribute("aria-label", c.newDevice); name.disabled = busy || loading;
    name.addEventListener("input", () => {
      deviceName = name.value; creationRequest = null;
      createButton.disabled = busy || loading || !deviceName.trim() || capabilities?.issuance !== true;
    }); root.append(name);
    const createButton = button(c.create, () => perform(token => {
      if (!deviceName.trim()) { name.focus(); return; }
      creationRequest ||= crypto.randomUUID();
      return create(creationRequest, deviceName.trim(), token);
    },'access'), true);
    createButton.disabled ||= capabilities?.issuance !== true || !deviceName.trim();
    const createActions = element("div", null, "oc-actions oc-create-actions");
    createActions.append(createButton);
    if (visible.length) createActions.append(button(c.cancel, () => {
      addingDevice = false; deviceName = ""; creationRequest = null; render();
    }));
    root.append(createActions);
    }
    if (!capabilities?.issuance) root.append(element("p", loading ? c.loading : c.unavailable, "oc-note"));
    const d = selected();
    if (d) {
      const delivery = {...deliveryCopy()};
      const connectionSettings = element('div', null, 'oc-connection-settings');
      if(currentPlatform==='windows'){
        const group=element('fieldset',null,'oc-win-points');
        const lang=document.documentElement.lang;
        const labels=({
          ru:['Точки входа','Выберите хотя бы одну точку входа.'],
          en:['Entry points','Select at least one entry point.'],
          lv:['Ieejas punkti','Izvēlieties vismaz vienu ieejas punktu.']
        })[lang]||['Entry points','Select at least one entry point.'];
        group.append(element('legend',labels[0]));
        const checked=new Set(windowsPoints(d.id).map(p=>p.id));
        for(const id of ['moscow','riga','spb','us']){
          const label=element('label');
          const box=element('input');box.type='checkbox';box.value=id;
          box.checked=checked.has(id);
          box.disabled=busy||loading||!ingresses().some(p=>p.id===id);
          box.addEventListener('change',()=>{
            const before=ingress().id;
            if(box.checked)checked.add(id);else checked.delete(id);
            resetWindowsFile();windowsChoices.set(d.id,checked);
            message='';render();
            if(before!==ingress().id)window.refreshAnyConnectIngress?.();
            root.querySelector('.oc-win-points input[value="'+id+'"]')?.focus({preventScroll:true});
          });
          label.append(box,element('span',ingressCopy()[id]));group.append(label);
        }
        if(!checked.size)group.append(element('p',labels[1],'oc-error'));
        connectionSettings.append(group);
      }else if (currentPlatform !== 'ios' && ingresses().length > 1) {
        const field = element('div', null, 'oc-ingress-field');
        const label = element('label', ingressCopy().label); label.htmlFor = 'ocIngressDropdownButton';
        const select = element('select'); select.id = 'ocIngress'; select.disabled = busy || loading;
        for (const point of ingresses()) { const option = element('option', ingressCopy()[point.id]); option.value = point.id; select.append(option); }
        select.value = ingress().id; select.addEventListener('change', () => selectIngress(select.value));
        field.append(label, compactSelect(select, ingressCopy().label)); connectionSettings.append(field);
      }
      const destinations = element("div", null, "oc-actions oc-import-actions oc-destinations");
      if (currentPlatform === 'ios'||currentPlatform==='windows') connectionSettings.classList.add('oc-four-server');
      if (routingControls) connectionSettings.append(routingControls);
      root.append(connectionSettings);
      if (currentPlatform === "ios") {
        // Direct authenticated GET: Safari receives an installable CMS-signed
        // MobileConfig with both the certificate and the Cisco VPN.
        const base = API + path(d.id) + "/ios-all.mobileconfig";
        if (!demandByDevice.has(d.id)) {
          const token = epoch;
          const persist = d.iosDemandPilot ? async selection => {
            if (token !== epoch) throw Error('Account changed');
            const result = await apiRequest(path(d.id) + '/ios-on-demand', {
              method: 'POST', body: JSON.stringify(selection), keepalive: true, timeoutMs: 10000
            });
            if (!result?.saved) throw Error('Selection not saved');
          } : null;
          demandByDevice.set(d.id, window.createAnyConnectOnDemand(d.iosDemandPilot, persist));
        }
        const demand = demandByDevice.get(d.id);
        const install = link(c.iosInstall, demand.profileUrl(base), true);
        const save = link(c.iosSave, demand.profileUrl(base));
        root.append(demand.render(document.documentElement.lang, () => {
          resetIosFile();
          install.href = save.href = demand.profileUrl(base);
        }));
        const actions = element("div", null, "oc-actions oc-ios-install");
        actions.append(install);
        root.append(actions, element("p", c.iosInstallHelp, "oc-note"));
        save.addEventListener("click", event => {
          event.preventDefault();
          return downloadIosProfile(save, d, base, demand);
        });
        destinations.append(save);
      }
      if(currentPlatform==='windows'){
        const section=element("section",null,"oc-step");
        const text=windowsCopy();
        section.append(element("h4",text.title));
        if(otherWindows)section.append(element('p',platformText[3],'oc-note'));
        const help=element("p",text.help,"oc-note");help.style.whiteSpace="pre-line";
        const download=button(text.download,()=>downloadWindowsSetup(d));
        download.id='ocWinDownload';
        download.className='oc-action constructive';
        destinations.classList.remove('oc-import-actions');
        download.style.width='100%';
        destinations.append(download);
        download.disabled ||= capabilities?.issuance !== true||!windowsPoints(d.id).length;
        const language=document.documentElement.lang;
        const labels={
          ru:["Исключить из VPN (IPv4)","По одной сети или IP-адресу в строке. Например: 192.168.200.0/24 или 10.0.21.10. Трафик к ним пойдёт по текущему маршруту вне VPN. Для виртуальной машины укажите адрес клиента удалённого управления."],
          en:["Exclude from VPN (IPv4)","One network or IP address per line. Example: 192.168.200.0/24 or 10.0.21.10. These destinations keep their current route outside the VPN. For a virtual machine, include the remote management client address."],
          lv:["Izslēgt no VPN (IPv4)","Viena tīkla vai IP adrese rindā. Piemēram: 192.168.200.0/24 vai 10.0.21.10. Šīm adresēm saglabāsies pašreizējais maršruts ārpus VPN. Virtuālajai mašīnai norādiet attālās pārvaldības klienta adresi."]
        }[language]||["Exclude from VPN (IPv4)","One IPv4 network or address per line."];
        const field=element("textarea");field.id="ocWindowsExcludedNetworks";field.rows=3;
        field.placeholder="192.168.200.0/24\n10.0.21.10/32";field.spellcheck=false;
        field.value=windowsExclusions.get(d.id)||"";
        field.disabled=busy||loading;
        const label=element("label",labels[0]);label.htmlFor=field.id;
        const validation=element("p","","oc-note");
        field.addEventListener("input",()=>{
          resetWindowsFile();windowsExclusions.set(d.id,field.value);
          try{window.TolfWindowsSetup.parseExclusions(field.value);validation.textContent="";download.disabled=busy||loading||capabilities?.issuance!==true||!windowsPoints(d.id).length;}
          catch(error){validation.textContent=error.message;download.disabled=true;}
        });
        try{window.TolfWindowsSetup.parseExclusions(field.value);}catch{download.disabled=true;}
        const instructions=element('details');
        instructions.append(element('summary',({ru:'Как установить на Windows',en:'How to install on Windows',lv:'Kā instalēt Windows datorā'})[language]||'Windows'),help);
        section.append(label,field,element("p",labels[1],"oc-note"),validation,destinations,instructions);
        root.append(section);
      }else for (const [destination, text] of [["local",delivery.local],["remote",delivery.remote]]) {
        if (destination==='local'&&(currentPlatform==='ios'||(currentPlatform==='android'&&window.tolfClientPlatform!=='android')))continue;
        const action = button(text, () => {
          setupDestination = destination; transferNotice = ""; transferShareNotice = "";
          if (destination === "remote") {
            grant = null; clearCopyNotice(); clearDownloadedPackage();
            if (!(transferGrant?.deviceId === d.id && Date.parse(transferGrant.expiresAt) > Date.now()) &&
                capabilities?.guestSetup === true) {
              transferGrant = null;
              return perform(async token => {
                const result = await apiRequest(path(d.id) + "/setup-link", {method:"POST", timeoutMs:30000});
                if (token === epoch && selectedId === d.id) { transferGrant = result; transferNotice = ""; transferShareNotice = ""; }
              },'link');
            }
          }
          render();
          if (destination === "local") {
            setupSteps?.focus?.({preventScroll:true});
            setupSteps?.scrollIntoView?.({behavior:"smooth", block:"start"});
          }
        }, setupDestination === destination);
        action.setAttribute("aria-pressed", String(setupDestination === destination)); destinations.append(action);
      }
      if(currentPlatform!=='windows')root.append(destinations);
      if (setupDestination === "remote" && currentPlatform!=='windows') {
        const transfer = element("section", null, "oc-transfer");
        const t = transferCopy();
        transfer.append(element("h4", t.title + " — «" + d.label + "»"), element("p", t.help, "oc-note"));
        if (transferGrant?.deviceId === d.id && Date.parse(transferGrant.expiresAt) > Date.now()) {
          const setupLink = transferGrant.setupUrl;
          const actions = element("div", null, "oc-actions oc-import-actions oc-transfer-actions");
          const fieldRow = element("div", null, "oc-transfer-field");
          const field = element("input"); field.type = "text"; field.readOnly = true; field.className = "oc-transfer-input"; field.value = setupLink; field.setAttribute("aria-label", delivery.copy); fieldRow.append(field);
          const control = element("span", null, "oc-copy-control");
          const icon = button("", async () => {
            const token = epoch, current = transferGrant;
            transferShareNotice = "";
            try { await copyText(setupLink); if (token !== epoch || transferGrant !== current || selectedId !== d.id) return; transferNotice = delivery.copied; }
            catch { if (token !== epoch || transferGrant !== current) return; transferNotice = c.failed; }
            clearTimeout(transferTimer); render(); transferTimer = setTimeout(() => { transferNotice = ""; render(); }, 2000);
          });
          icon.className = "oc-copy"; icon.setAttribute("aria-label", delivery.copy); icon.title = delivery.copy;
          const glyph = element("span", null, "oc-copy-glyph"); glyph.setAttribute("aria-hidden", "true"); icon.append(glyph); control.append(icon);
          if (transferNotice) { const notice = element("span", transferNotice, "oc-copy-feedback"); notice.setAttribute("role", "status"); control.append(notice); }
          fieldRow.append(control); actions.append(fieldRow);
          actions.append(button(delivery.share, async () => {
            const token = epoch, current = transferGrant;
            const valid = () => token === epoch && transferGrant === current &&
              selectedId === d.id && setupDestination === "remote" && Date.parse(current.expiresAt) > Date.now();
            if (!valid()) return;
            clearTimeout(transferTimer); transferNotice = ""; transferShareNotice = "";
            try {
              // Share the complete invitation as text on Apple devices: its
              // fragment is the installation token and must stay intact.
              const data = currentPlatform === "ios" || window.tolfClientPlatform === "ios"
                ? {text:setupLink} : {url:setupLink};
              if (typeof navigator !== "undefined" && typeof navigator.share === "function" &&
                  (typeof navigator.canShare !== "function" || navigator.canShare(data))) {
                await navigator.share(data);
                if (valid()) render();
                return;
              }
            } catch (cause) {
              if (!valid()) return;
              if (cause?.name === "AbortError") {
                transferShareNotice = delivery.shareCancelled; render(); return;
              }
            }
            if (!valid()) return;
            try {
              // A native share rejection can consume the user gesture.
              // Only say copied after a confirmed clipboard operation.
              if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(setupLink);
              } else {
                field.focus?.(); field.select?.(); field.setSelectionRange?.(0, setupLink.length);
                if (typeof document.execCommand !== "function" || !document.execCommand("copy")) throw Error("Clipboard unavailable");
              }
              if (!valid()) return;
              transferShareNotice = delivery.shareCopied; render();
            } catch {
              if (!valid()) return;
              transferShareNotice = delivery.shareManual; render();
              const input = root.querySelector(".oc-transfer-input");
              input?.focus?.(); input?.select?.(); input?.setSelectionRange?.(0, setupLink.length);
            }
          }));
          transfer.append(actions);
          if (transferShareNotice) {
            const feedback = element("p", transferShareNotice, "oc-note");
            feedback.setAttribute("role","status"); feedback.setAttribute("aria-live","polite"); transfer.append(feedback);
          }
          transfer.append(element("p", t.expires + " " + new Date(transferGrant.expiresAt).toLocaleString(), "oc-note"));
        } else {
          if (capabilities?.guestSetup !== true) transfer.append(element("p", t.update, "oc-note"));
        }
        root.append(transfer);
      } else if (setupDestination === "local" && currentPlatform === "android") {
      const steps = element("div", null, "oc-steps");
      setupSteps = steps; steps.setAttribute('tabindex', '-1');
      const suffix = " " + sessionCopy().forDevice + " «" + d.label + "»";
      const connect = element("section", null, "oc-step"); connect.append(element("h4", "3. " + c.connect + suffix + " — " + ingressCopy()[ingress().id]), element("p", c.return));
      if (confirmedDeviceId === d.id) {
        const completed = element("div", null, "oc-connection-completed");
        const status = element("div", completedCopy().done, "oc-connection-done"); status.setAttribute("role", "status");
        const again = button(completedCopy().again, () => { confirmedDeviceId = null; importedDeviceId = null; render(); }); again.className = "oc-action oc-retry-link";
        completed.append(status, again); connect.append(completed);
      } else {
        const actions = element("div", null, "oc-actions oc-connection-actions");
        if (mobile) { connect.append(element("p", c.controlReminder)); actions.append(link(c.add, connectionUri(d), true)); }
        actions.append(button(stepCopy().confirm, () => { confirmedDeviceId = d.id; render(); }));
        connect.append(actions);
      }
      connect.append(element("p", c.host.replace('oc.tolf.is:4443', ingress().host)));
      steps.append(connect);
      const cert = element("section", null, "oc-step"); cert.append(element("h4", "4. " + c.certificate + " — «" + d.label + "»"));
      const prepare = button(c.prepare, () => perform(async token => {
        if (confirmedDeviceId !== d.id) return;
        importedDeviceId = null;
        const id = d.id;
        const result = await apiRequest(path(id) + "/import", { method: "POST", timeoutMs: 30000 });
        if (token === epoch && selectedId === id) { grant = result; clearCopyNotice(); clearDownloadedPackage(); }
      }), true);
      prepare.className += " oc-prepare";
      prepare.disabled ||= capabilities?.issuance !== true || confirmedDeviceId !== d.id;
      if (importedDeviceId === d.id) {
        cert.append(element("p", certificateCopy().done, "oc-certificate-done"), element("p", certificateCopy().help), prepare);
      } else {
        const actions = element("div", null, "oc-actions oc-certificate-actions");
        const already = button(certificateCopy().already, () => {
          if (confirmedDeviceId !== d.id) return;
          importedDeviceId = d.id; grant = null; clearCopyNotice(); clearDownloadedPackage(); render();
        });
        already.disabled ||= confirmedDeviceId !== d.id;
        actions.append(prepare, already);
        cert.append(actions, element("p", confirmedDeviceId === d.id ? certificateCopy().help : stepCopy().blocked, "oc-note"));
      }
      if (grant?.deviceId === d.id && confirmedDeviceId === d.id && importedDeviceId !== d.id) {
        cert.append(element("p", c.password), element("p", c.passwordHelp));
        const passwordRow = element("div", null, "oc-password-row");
        passwordRow.append(element("span", grant.password, "oc-secret"));
        const copyButton = button("", copyPassword);
        copyButton.className = "oc-copy";
        copyButton.setAttribute("aria-label", c.copy);
        copyButton.title = c.copy;
        const glyph = element("span", null, "oc-copy-glyph");
        glyph.setAttribute("aria-hidden", "true"); copyButton.append(glyph);
        const copyControl = element("span", null, "oc-copy-control");
        copyControl.append(copyButton);
        if (copyNotice) {
          const feedback = element("span", copyNotice === "copied" ? c.copied : c.failed, "oc-copy-feedback");
          feedback.setAttribute("role", "status");
          feedback.setAttribute("aria-live", "polite");
          copyControl.append(feedback);
        }
        passwordRow.append(copyControl);
        cert.append(passwordRow);
        if (mobile) cert.append(element("p", c.control));
        const importActions = element("div", null, "oc-actions oc-import-actions");
        if (mobile) importActions.append(link(c.import, grant.importUri, true));
        importActions.append(button(c.download, downloadCertificate));
        cert.append(importActions, element("p", c.expires, "oc-note"));
      }
      if (importedDeviceId !== d.id) cert.append(element("p", mobile ? c.manual : c.windows, "oc-note")); steps.append(cert);
      const enable = element("section", null, "oc-step");
      enable.append(element("h4", "5. " + c.enableTitle), element("p", c.enable));
      steps.append(enable); root.append(steps);
      }
    }
    const status = element("p", message === errorCopy().limit ? "" : message, "oc-message" + (error ? " oc-error" : ""));
    status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite"); root.append(status);
    if (currentPlatform !== "windows") {
      const docs = link(c.docs, GUIDE);
      docs.classList.add("oc-docs");
      root.append(docs);
    }
  }
  window.setAnyConnectAccount = data => {
    if (account?.userId === data?.userId && account) {
      account = data;
      window.renderVpnProtocol?.();
      return;
    }
    revokingId=null;revokeNotice=null;
    resetIosFile();
    resetWindowsFile();
    demandByDevice.clear();
    epoch++; account = data?.authenticated ? data : null;
    clearCopyNotice();
    clearDownloadedPackage();
    devices = []; selectedId = null; grant = null; capabilities = null; ingressId = 'moscow';
    const saved = account ? savedSetup() : {};
    selectedId = incomingDevice || null;
    ingressId = ['moscow','riga','us'].includes(saved.ingressId) ? saved.ingressId : 'moscow';
    setupDestination = incomingDevice ? "local" : null; transferNotice = ""; transferShareNotice = "";
    confirmedDeviceId = null;
    importedDeviceId = null;
    transferGrant = null; clearTimeout(transferTimer);
    deviceName = ""; creationRequest = null; addingDevice = false; busy = false; loading = false; message = ""; error = false;
    window.refreshAnyConnectTransport?.(); render();
    if (account) refresh();
  };
  window.addEventListener("tolf:cisco-install-confirmed",()=>{window.refreshAnyConnectTransport?.();render();});
  let lastPlatform=typeof currentPlatform==='undefined'?null:currentPlatform;
  window.addEventListener('vpnplatformchange',()=>{
    if(lastPlatform===currentPlatform){render();return;}
    lastPlatform=currentPlatform;
    addingDevice=false;creationRequest=null;deviceName='';message='';error=false;
    choose(null);
  });
  window.addEventListener('vpntransportchange',render);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  setInterval(() => {
    if (!busy && grant && Date.parse(grant.expiresAt) <= Date.now()) { grant = null; clearCopyNotice(); clearDownloadedPackage(); message = copy().expired; render(); }
  }, 1000);
  window.addEventListener("pagehide", () => { grant = null; confirmedDeviceId = null; importedDeviceId = null; transferGrant = null; transferNotice = ""; clearTimeout(transferTimer); transferShareNotice = ""; clearCopyNotice(); clearDownloadedPackage(); });
  window.addEventListener("pageshow", render);
  window.setAnyConnectAccount(window.tolfAccountState || null);
  if (incomingDevice) document.getElementById("vpnTransportAnyConnect")?.click();
})();
