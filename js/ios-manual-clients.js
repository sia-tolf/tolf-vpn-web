/* Mobile manual clients share the existing IKEv2/Cisco controls without cloning them. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const parent = $('vpnCard')?.querySelector('.card-content');
  if (!parent || !globalThis.TolfShadowrocketConfig) return;
  const words = {
    ru:{confirmDownload:'Не удалось открыть меню «Поделиться». Загрузить файл конфигурации напрямую?',chooseConnection:'Выберите способ соединения',native:'Встроенный VPN',nativeHelp:'IKEv2 · без отдельного приложения',ciscoHelp:'AnyConnect · Cisco Secure Client',srHelp:'AnyConnect · Гибкая маршрутизация',loading:'Проверяем данные личного кабинета…',accessTitle:'Доступ VPN',accessHelp:'Сначала создайте доступ VPN в разделе встроенного VPN. Затем вернитесь к настройке Shadowrocket.',accessOpen:'Открыть встроенный VPN',accountTitle:'Создайте логин и пароль',accountHelp:'Вы вошли с ключом доступа. Добавьте логин и пароль к этому же личному кабинету для подключения Shadowrocket.',registerTitle:'Зарегистрируйте логин TOLF',registerHelp:'Задайте логин и пароль для входа в этот же личный кабинет. Пароль AnyConnect сайт создаст отдельно.',registerAction:'Зарегистрировать логин',username:'Логин личного кабинета',newUsername:'Логин',password:'Пароль личного кабинета',newPassword:'Пароль',repeat:'Повторите пароль',loginHelp:'8–16 символа: латинские буквы, цифры, точка, дефис или подчёркивание.',passwordHelp:'От 8 до 16 символов. В пароле регистр букв важен.',generate:'Сгенерировать пароль',show:'Показать',hide:'Скрыть',showPassword:'Показать пароль',hidePassword:'Скрыть пароль',set:'Задать логин и пароль',saved:'Логин и пароль добавлены к вашему личному кабинету.',saveCredentials:'Скачать логин и пароль',plain:'Необязательно. В файле будут адрес сайта, логин и пароль. Пароль записан открытым текстом — храните файл в защищённом месте.',configTitle:'Настройки Shadowrocket',installHelp:'Установите Shadowrocket из App Store. Приложение приобретается отдельно.',install:'Установить Shadowrocket',installed:'Shadowrocket установлен',prepare:'Подготовить конфигурацию',ready:'Файл настроек готов',download:'Загрузить',back:'Изменить настройки файла',filePrivate:'Файл настроек содержит пароль. Передавайте его только на свои устройства.',sync:'После первого задания или изменения пароля его применение на серверах занимает до минуты.',manualPassword:'Для этого пароля автоматический перенос в конфигурацию не поддерживается. Можно импортировать файл без пароля и указать его в каждом из четырёх серверов Shadowrocket.',manualAccept:'Подготовить файл без пароля; я введу его в Shadowrocket',manualStep:'Откройте ⓘ у каждого из четырёх серверов и укажите пароль личного кабинета.',steps:['Сохраните {filename} в «Файлы» и откройте через «Поделиться» → Shadowrocket. Также можно импортировать его из Config → «Из облака».','На вкладке Config выберите файл TOLF и нажмите «Использовать конфигурацию».','Установите Global Routing → Config.','Включите VPN. Shadowrocket выберет маршрут автоматически.'],working:'Подготовка…',mismatch:'Пароли не совпадают.',error:'Не удалось выполнить действие. Повторите попытку.',invalid_username:'Проверьте логин: 8–16 латинских символа, первый — буква или цифра.',invalid_password:'Длина пароля — от 8 до 16 символов.',weak_password:'Выберите менее предсказуемый пароль или сгенерируйте его.',username_taken:'Этот логин уже занят.',invalid_credentials:'Неверный пароль личного кабинета.',authentication_required:'Сеанс завершён. Снова войдите в личный кабинет.',account_password_exists:'Логин и пароль уже заданы. Введите действующий пароль — он не был изменён.',account_changed:'В другой вкладке открыт другой личный кабинет. Обновите страницу.',too_many_attempts:'Слишком много попыток. Повторите через 15 минут.',try_later:'Повторите через несколько секунд.',unavailable:'Настройка временно недоступна. Повторите попытку позже.',fileRequested:'Открытие или сохранение файла запрошено.',retry:'Повторить'},
    en:{confirmDownload:'Could not open the share sheet. Download the configuration file directly?',chooseConnection:'Choose a connection method',native:'Built-in VPN',nativeHelp:'IKEv2 · no separate app',ciscoHelp:'AnyConnect · Cisco Secure Client',srHelp:'AnyConnect · Flexible routing',loading:'Checking your account…',accessTitle:'VPN access',accessHelp:'First create VPN access under Built-in VPN, then return to Shadowrocket setup.',accessOpen:'Open built-in VPN',accountTitle:'Create a username and password',accountHelp:'You signed in with a passkey. Add a username and password to this same account to connect with Shadowrocket.',registerTitle:'Register a TOLF username',registerHelp:'Set a website username and password for this account. Your AnyConnect password will be generated separately.',registerAction:'Register username',username:'Account username',newUsername:'Username',password:'Account password',newPassword:'Password',repeat:'Repeat password',loginHelp:'8–16 Latin letters, numbers, dots, hyphens or underscores.',passwordHelp:'8–16 characters. Passwords are case-sensitive.',generate:'Generate password',show:'Show',hide:'Hide',showPassword:'Show password',hidePassword:'Hide password',set:'Set username and password',saved:'Username and password added to your account.',saveCredentials:'Download username and password',plain:'Optional. The file contains the website address, username and password. The password is plain text; keep the file in a secure place.',configTitle:'Shadowrocket settings',installHelp:'Install Shadowrocket from the App Store. The app is purchased separately.',install:'Install Shadowrocket',installed:'Shadowrocket is installed',prepare:'Prepare Configuration',ready:'Configuration file is ready',download:'Download',back:'Edit file settings',filePrivate:'The configuration file contains your password. Transfer it only to your own devices.',sync:'After first setting or changing your password, allow up to one minute for it to apply on the servers.',manualPassword:'Automatic transfer of this password into the configuration is not supported. Import the file without a password and enter it in each of the four Shadowrocket servers.',manualAccept:'Prepare a file without a password; I will enter it in Shadowrocket',manualStep:'Open ⓘ for each of the four servers and enter your account password.',steps:['Save {filename} in Files and open it with Share → Shadowrocket. You can also import it from Config → Import from Cloud.','In Config, select the TOLF file and choose Use Configuration.','Set Global Routing → Config.','Turn on the VPN. Shadowrocket selects the route automatically.'],working:'Preparing…',mismatch:'Passwords do not match.',error:'Could not complete the action. Please try again.',invalid_username:'Use 8–16 Latin letters, numbers, dots, hyphens or underscores; start with a letter or number.',invalid_password:'Use 8–16 characters.',weak_password:'Choose a less predictable password or generate one.',username_taken:'This username is already taken.',invalid_credentials:'Incorrect account password.',authentication_required:'Your session has expired. Sign in again.',account_password_exists:'A username and password already exist. Enter the current password; it has not been changed.',account_changed:'The account changed in another tab. Reload this page.',too_many_attempts:'Too many attempts. Try again in 15 minutes.',try_later:'Try again in a few seconds.',unavailable:'Setup is temporarily unavailable. Please try again later.',fileRequested:'Opening or saving the file was requested.',retry:'Retry'},
    lv:{confirmDownload:'Neizdevās atvērt kopīgošanas izvēlni. Vai lejupielādēt konfigurācijas failu tieši?',chooseConnection:'Izvēlieties savienojuma veidu',native:'Iebūvētais VPN',nativeHelp:'IKEv2 · bez atsevišķas lietotnes',ciscoHelp:'AnyConnect · Cisco Secure Client',srHelp:'AnyConnect · Elastīga maršrutēšana',loading:'Pārbaudām konta datus…',accessTitle:'VPN piekļuve',accessHelp:'Vispirms izveidojiet VPN piekļuvi sadaļā Iebūvētais VPN, pēc tam atgriezieties pie Shadowrocket iestatīšanas.',accessOpen:'Atvērt iebūvēto VPN',accountTitle:'Izveidojiet lietotājvārdu un paroli',accountHelp:'Jūs pieteicāties ar piekļuves atslēgu. Pievienojiet lietotājvārdu un paroli šim pašam kontam, lai savienotos ar Shadowrocket.',registerTitle:'Reģistrējiet TOLF lietotājvārdu',registerHelp:'Izveidojiet šī konta lietotājvārdu un paroli piekļuvei vietnei. AnyConnect parole tiks izveidota atsevišķi.',registerAction:'Reģistrēt lietotājvārdu',username:'Konta lietotājvārds',newUsername:'Lietotājvārds',password:'Konta parole',newPassword:'Parole',repeat:'Atkārtojiet paroli',loginHelp:'8–16 latīņu burti, cipari, punkti, defises vai pasvītrojumi.',passwordHelp:'8–16 rakstzīmes. Parolē lielos un mazos burtus atšķir.',generate:'Ģenerēt paroli',show:'Rādīt',hide:'Slēpt',showPassword:'Rādīt paroli',hidePassword:'Slēpt paroli',set:'Iestatīt lietotājvārdu un paroli',saved:'Lietotājvārds un parole pievienoti jūsu kontam.',saveCredentials:'Lejupielādēt lietotājvārdu un paroli',plain:'Pēc izvēles. Failā būs vietnes adrese, lietotājvārds un parole. Parole ir vienkāršā tekstā; glabājiet failu drošā vietā.',configTitle:'Shadowrocket iestatījumi',installHelp:'Instalējiet Shadowrocket no App Store. Lietotne jāiegādājas atsevišķi.',install:'Instalēt Shadowrocket',installed:'Shadowrocket ir instalēts',prepare:'Sagatavot konfigurāciju',ready:'Iestatījumu fails ir gatavs',download:'Lejupielādēt',back:'Mainīt faila iestatījumus',filePrivate:'Iestatījumu failā ir parole. Pārsūtiet to tikai uz savām ierīcēm.',sync:'Pēc paroles pirmās iestatīšanas vai maiņas tās piemērošana serveros aizņem līdz minūtei.',manualPassword:'Šīs paroles automātiska pārnešana konfigurācijā netiek atbalstīta. Importējiet failu bez paroles un ievadiet to katrā no četriem Shadowrocket serveriem.',manualAccept:'Sagatavot failu bez paroles; ievadīšu to Shadowrocket',manualStep:'Atveriet ⓘ pie katra no četriem serveriem un ievadiet konta paroli.',steps:['Saglabājiet {filename} lietotnē Files un atveriet ar Share → Shadowrocket. To var arī importēt sadaļā Config → Import from Cloud.','Cilnē Config izvēlieties TOLF failu un nospiediet Use Configuration.','Iestatiet Global Routing → Config.','Ieslēdziet VPN. Shadowrocket automātiski izvēlēsies maršrutu.'],working:'Sagatavo…',mismatch:'Paroles nesakrīt.',error:'Darbība neizdevās. Mēģiniet vēlreiz.',invalid_username:'Izmantojiet 8–16 latīņu burtus, ciparus, punktus, defises vai pasvītrojumus; sāciet ar burtu vai ciparu.',invalid_password:'Izmantojiet 8–16 rakstzīmes.',weak_password:'Izvēlieties grūtāk uzminamu paroli vai ģenerējiet to.',username_taken:'Šis lietotājvārds jau ir aizņemts.',invalid_credentials:'Nepareiza konta parole.',authentication_required:'Sesija ir beigusies. Piesakieties vēlreiz.',account_password_exists:'Lietotājvārds un parole jau ir iestatīti. Ievadiet pašreizējo paroli; tā nav mainīta.',account_changed:'Konts mainījās citā cilnē. Pārlādējiet lapu.',too_many_attempts:'Pārāk daudz mēģinājumu. Mēģiniet pēc 15 minūtēm.',try_later:'Mēģiniet pēc dažām sekundēm.',unavailable:'Iestatīšana īslaicīgi nav pieejama. Mēģiniet vēlāk.',fileRequested:'Faila atvēršana vai saglabāšana ir pieprasīta.',retry:'Mēģināt vēlreiz'}
  };
  const directWords = {
    ru:{
      directTitle:'Маршрутизация сайтов',additionalInfo:'Как работает маршрутизация?',
      directRU:'Российские сайты напрямую',directLV:'Латвийские сайты напрямую',
      directUS:'Американские сайты напрямую',directOther:'Все остальные сайты напрямую',
      directHelp:'Отмеченные сайты открываются с вашего обычного IP-адреса и не расходуют трафик TOLF. Если флажок снят, маршрут зависит от категории.',
      routeRU:'Россия (.ru, .su, .рф и списки RU-1, RU-2, RU-3) — через Москву. Если Москва недоступна, через Санкт-Петербург.',
      routeLV:'Латвия (.lv) — через Ригу.',
      routeUS:'США — через Нью-Йорк. Сначала Shadowrocket проверяет список TOLF, включая .gov и .mil, затем российские и латвийские домены. После этого GeoIP определяет, относится ли IP-адрес к США.',
      routeOther:'Все остальные сайты — через Ригу. Этот флажок не влияет на первые три категории.',
      directTravel:'Браузер запоминает выбор для этого личного кабинета. В поездках маршруты не меняются автоматически. Чтобы применить изменения, заново импортируйте конфигурацию в Shadowrocket.',
      devicePrivate:'В файле есть логин и пароль AnyConnect. Храните его в надёжном месте и не передавайте другим людям.',
      directNone:'Все четыре категории сайтов открываются через VPN.',accountInfo:'Как выбрать логин и пароль?'
    },
    en:{
      directTitle:'Site routing',additionalInfo:'How does routing work?',
      directRU:'Access Russian sites directly',directLV:'Access Latvian sites directly',
      directUS:'Access US sites directly',directOther:'Access all other sites directly',
      directHelp:'Checked categories use your regular IP address without using TOLF data. Unchecked categories use the following routes.',
      routeRU:'Russia (.ru, .su, .рф and the RU-1, RU-2 and RU-3 lists) uses Moscow, with Saint Petersburg as a backup.',
      routeLV:'Latvia (.lv) uses Riga.',
      routeUS:'US sites use New York. The TOLF list, including .gov and .mil, is checked first. GeoIP checks for US addresses after the Russian and Latvian domain rules.',
      routeOther:'All other sites use Riga. This checkbox has no effect on the first three categories.',
      directTravel:'This browser remembers your choices for this account. Routes do not change automatically when travelling. Import the configuration again in Shadowrocket to apply changes.',
      devicePrivate:'The file contains your AnyConnect username and password. Store it securely and keep it private.',
      directNone:'All four categories use the VPN.',accountInfo:'How do I choose a username and password?'
    },
    lv:{
      directTitle:'Vietņu maršrutēšana',additionalInfo:'Kā darbojas maršrutēšana?',
      directRU:'Krievijas vietnes tieši',directLV:'Latvijas vietnes tieši',
      directUS:'ASV vietnes tieši',directOther:'Visas pārējās vietnes tieši',
      directHelp:'Atzīmētās vietnes tiek atvērtas ar jūsu parasto IP adresi, netērējot TOLF datu apjomu. Neatzīmētajām kategorijām tiek izmantoti šādi maršruti.',
      routeRU:'Krievijas vietnes (.ru, .su, .рф un saraksti RU-1, RU-2, RU-3) tiek atvērtas caur Maskavu. Ja tā nav pieejama, tiek izmantota Sanktpēterburga.',
      routeLV:'Latvijas vietnes (.lv) tiek atvērtas caur Rīgu.',
      routeUS:'ASV vietnes tiek atvērtas caur Ņujorku. Vispirms pārbauda TOLF sarakstu, tostarp .gov un .mil. Pēc Krievijas un Latvijas domēnu pārbaudes ASV IP adreses nosaka ar GeoIP.',
      routeOther:'Visas pārējās vietnes tiek atvērtas caur Rīgu. Šī izvēles rūtiņa neietekmē pirmās trīs kategorijas.',
      directTravel:'Šī pārlūkprogramma saglabā izvēli šim kontam. Ceļojot maršruti automātiski nemainās. Lai piemērotu izmaiņas, vēlreiz importējiet konfigurāciju lietotnē Shadowrocket.',
      devicePrivate:'Failā ir jūsu AnyConnect lietotājvārds un parole. Glabājiet to drošā vietā un nenododiet citiem.',
      directNone:'Visas četras kategorijas izmanto VPN.',accountInfo:'Kā izvēlēties lietotājvārdu un paroli?'
    }
  };
  const installWords = {
    ru:{installLink:'Установить в Shadowrocket',renewLink:'Создать новую ссылку',manualTitle:'Ручная установка файла',manualIntro:'Эти действия нужны только при ручной загрузке файла через кнопку «Загрузить».',directNext:'В Shadowrocket выберите Global Routing → Config и включите VPN.',resumeHelp:'Для создания новой ссылки повторно введите пароль. Остальные настройки сохранены.',linkHelp:'Одноразовая ссылка действительна 5 минут.',linkStorage:'Конфигурация с паролем временно хранится в памяти сервера.',linkUnavailable:'Ссылка недоступна. Можно скачать файл или подготовить установку заново.'},
    en:{installLink:'Install in Shadowrocket',renewLink:'Create a new link',manualTitle:'Manual file installation',manualIntro:'Follow these steps only when downloading the file manually using Download.',directNext:'In Shadowrocket, select Global Routing → Config and turn on the VPN.',resumeHelp:'Enter your password again to create a new link. Your other settings are saved.',linkHelp:'The one-time link is valid for 5 minutes.',linkStorage:'The configuration with credentials is kept temporarily in server memory.',linkUnavailable:'The link is unavailable. Download the file or prepare the installation again.'},
    lv:{installLink:'Instalēt Shadowrocket',renewLink:'Izveidot jaunu saiti',manualTitle:'Manuāla faila instalēšana',manualIntro:'Šīs darbības veiciet tikai tad, ja manuāli lejupielādējat failu ar pogu Lejupielādēt.',directNext:'Lietotnē Shadowrocket izvēlieties Global Routing → Config un ieslēdziet VPN.',resumeHelp:'Lai izveidotu jaunu saiti, ievadiet paroli vēlreiz. Pārējie iestatījumi ir saglabāti.',linkHelp:'Vienreizējā saite ir derīga 5 minūtes.',linkStorage:'Konfigurācija ar paroli īslaicīgi tiek glabāta servera atmiņā.',linkUnavailable:'Saite nav pieejama. Lejupielādējiet failu vai sagatavojiet instalēšanu vēlreiz.'}
  };
  const tr = key => (installWords[document.documentElement.lang] || installWords.en)[key] || (directWords[document.documentElement.lang] || directWords.en)[key] || (words[document.documentElement.lang] || words.en)[key] || words.en[key] || key;
  const shared = document.createElement('div'); shared.id='iosManualShared';
  for (const item of [...parent.children]) if (!item.classList.contains('card-topline')) shared.append(item);
  const menu=document.createElement('div'); menu.id='iosManualClients'; menu.hidden=true;
  const choiceHelp=document.createElement('p');choiceHelp.id='iosManualChoiceHelp';choiceHelp.hidden=true;
  const panels={};
  const symbols={
    native:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    cisco:'<rect x="8" y="2" width="8" height="6" rx="1"/><rect x="2" y="16" width="7" height="6" rx="1"/><rect x="15" y="16" width="7" height="6" rx="1"/><path d="M12 8v4M5.5 16v-4h13v4"/>',
    shadowrocket:'<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2M12 15l-3-3a22 22 0 0 1 3-6c3-4 9-4 9-4s0 6-4 9a22 22 0 0 1-5 4Z"/><path d="M9 12H4s.5-3 3-4h4M12 15v5s3-.5 4-3v-4"/><circle cx="16" cy="7" r="1.5"/>'
  };
  for (const [id,title,description] of [['native','native','nativeHelp'],['cisco','Cisco Secure Client','ciscoHelp'],['shadowrocket','Shadowrocket','srHelp']]) {
    const section=document.createElement('section');section.className='ios-manual-client';section.dataset.iosClient=id;
    const button=document.createElement('button');button.type='button';button.className='ios-manual-client-head';button.dataset.iosClientSelect=id;
    button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','iosManualBody-'+id);
    const text=document.createElement('span');text.className='ios-manual-client-copy';
    const name=document.createElement('strong');name.dataset.srText=title;const help=document.createElement('small');help.dataset.srText=description;
    const arrow=document.createElement('span');arrow.className='ios-manual-chevron';arrow.setAttribute('aria-hidden','true');
    const symbol=document.createElement('span');symbol.className='ios-manual-client-symbol';symbol.setAttribute('aria-hidden','true');
    symbol.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+symbols[id]+'</svg>';
    text.append(name,help);button.append(symbol,text,arrow);
    const body=document.createElement('div');body.id='iosManualBody-'+id;body.className='ios-manual-client-body';body.hidden=true;
    section.append(button,body);menu.append(section);panels[id]={button,body};
    button.addEventListener('click',()=>selectClient(client===id?null:id));
  }
  const androidMenu=document.createElement('div');
  androidMenu.id='androidManualClients';
  const ciscoCard=panels.cisco.button.parentElement;
  const ikeCard=panels.native.button.parentElement;
  const route=shared.querySelector('#ikeCurrentRoute');
  const install=document.createElement('details');
  install.id='ikeInstallProfile';
  const installTitle=document.createElement('summary');
  install.append(installTitle);
  install.hidden=true;
  panels.native.body.append(install);
  if(route){
    install.before(route);
    window.addEventListener("tolfikepending",placeShared);
    new MutationObserver(placeShared).observe(route,{attributes:true,attributeFilter:['hidden']});
  }
  function placeShared(){
    const pending=document.getElementById("ikePendingInstall");
    const split=active()&&currentPlatform==='ios'&&client==='native'&&route&&(!route.hidden||(pending&&!pending.hidden));
    const target=split?install:active()&&client&&client!=='shadowrocket'?panels[client].body:parent;
    if(split&&(!pending||pending.hidden)&&install.hidden&&shared.contains(document.activeElement))install.open=true;
    if(shared.parentElement!==target)target.append(shared);
    install.hidden=!split;
    installTitle.textContent=({ru:'Установить новый профиль VPN',lv:'Instalēt jaunu VPN profilu'})[document.documentElement.lang]||'Install new VPN profile';
  }
  parent.append(choiceHelp,menu,androidMenu,shared);
  const sr=document.createElement('section');sr.id='shadowrocketSetup';
  const eyeIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="sr-eye-slash" d="m3 3 18 18"/></svg>';
  const categories = [
    ['RU','srDirectRu','directRU'], ['LV','srDirectLv','directLV'],
    ['US','srDirectUs','directUS'], ['OTHER','srDirectOther','directOther']
  ];
  sr.innerHTML=`
    <p id="srLoading" role="status" data-sr-text="loading" hidden></p>
    <div id="srNeedsAccess" hidden><h3 data-sr-text="accessTitle"></h3><p data-sr-text="accessHelp"></p><button id="srOpenNative" class="secondary" type="button" data-sr-text="accessOpen"></button></div>
    <section id="srDevices" hidden></section>
    <details id="srLegacy" open><summary hidden></summary>
    <form id="srAccountForm" class="sr-form" hidden>
      <h3 data-sr-text="accountTitle"></h3><details class="sr-help"><summary data-sr-text="accountInfo"></summary>
        <p data-sr-text="accountHelp"></p><p data-sr-text="loginHelp"></p><p data-sr-text="passwordHelp"></p>
      </details>
      <label class="sr-field"><span data-sr-text="newUsername"></span><input id="srNewUsername" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="8" maxlength="16" pattern="[A-Za-z0-9][A-Za-z0-9_.\\-]{7,15}"></label>
      <label class="sr-field"><span data-sr-text="newPassword"></span><span class="sr-password-row"><input id="srNewPassword" type="password" autocomplete="new-password" required pattern=".{8,16}"><button id="srNewPasswordToggle" type="button" class="sr-password-toggle" data-sr-toggle="srNewPassword" aria-controls="srNewPassword">${eyeIcon}</button></span></label>
      <div class="sr-actions"><button id="srGenerate" type="button" class="secondary" data-sr-text="generate"></button></div>
      <label class="sr-field"><span data-sr-text="repeat"></span><input id="srRepeatPassword" type="password" autocomplete="new-password" required pattern=".{8,16}"></label>
      <div class="sr-actions"><button class="primary" type="submit" data-sr-text="set"></button></div>
    </form>
    <div id="srConfigPanel" hidden>
      <div id="srSavedCredentials" class="sr-saved" hidden><p data-sr-text="saved"></p><div class="sr-actions"><button id="srSaveCredentials" type="button" class="secondary" data-sr-text="saveCredentials"></button></div></div>
      <h3 data-sr-text="configTitle"></h3>
      <div class="vpn-client-install-row">
        <div class="sr-actions"><a class="button-link secondary" href="https://apps.apple.com/app/id932747118" target="_blank" rel="noopener noreferrer" data-sr-text="install"></a></div>
        <label class="sr-check"><input id="srInstalled" type="checkbox"><span data-sr-text="installed"></span></label>
      </div>
      <form id="srConfigForm" class="sr-form">
        <label class="sr-field"><span data-sr-text="username"></span><input id="srUsername" type="text" autocomplete="username" readonly></label>
        <label class="sr-field"><span data-sr-text="password"></span><span class="sr-password-row"><input id="srPassword" type="password" autocomplete="current-password" required minlength="1" maxlength="128"><button id="srPasswordToggle" type="button" class="sr-password-toggle" data-sr-toggle="srPassword" aria-controls="srPassword">${eyeIcon}</button></span></label>
        <div id="srManualPassword" hidden><p class="sr-note" data-sr-text="manualPassword"></p><label class="sr-check"><input id="srManualPasswordAccept" type="checkbox"><span data-sr-text="manualAccept"></span></label></div>
        <fieldset id="srDirectSettings" class="sr-direct-settings">
          <legend data-sr-text="directTitle"></legend>
          <div class="sr-route-options">
            ${categories.map(([,id,key]) =>
              `<label class="sr-check sr-direct-option"><input id="${id}" type="checkbox"><span data-sr-text="${key}"></span></label>`
            ).join('')}
          </div>
          <details id="srAdditionalInfo" class="sr-help">
            <summary data-sr-text="additionalInfo"></summary>
            <p id="srDirectHelp" data-sr-text="directHelp"></p>
            <ul>
              <li data-sr-text="routeRU"></li><li data-sr-text="routeLV"></li>
              <li data-sr-text="routeUS"></li><li data-sr-text="routeOther"></li>
            </ul>
            <p data-sr-text="directTravel"></p>
            <p data-sr-text="installHelp"></p>
            <p data-sr-text="directNext"></p>
            <p data-sr-text="sync"></p>
            <p id="srLinkHelp" data-sr-text="linkHelp" hidden></p>
            <p id="srLinkStorage" data-sr-text="linkStorage" hidden></p>
            <p id="srDevicePrivate" data-sr-text="devicePrivate" hidden></p>
            <p id="srCredentialsHelp" data-sr-text="plain" hidden></p>
          </details>
        </fieldset>
        <p id="srResumeHelp" class="sr-note" data-sr-text="resumeHelp" hidden></p>
        <div class="sr-actions"><button id="srPrepare" class="primary" type="submit" disabled data-sr-text="prepare"></button></div>
      </form>
    </div>
    </details>
    <div id="srReady" hidden><h3 data-sr-text="ready"></h3><p id="srConfigFilename"></p>
      <div class="sr-actions sr-file-actions"><div id="srInstallLinkRow" class="sr-install-action" hidden><a id="srInstallLink" class="button-link primary" rel="noreferrer" data-sr-text="installLink"></a><button id="srRenewInstallLink" class="primary" type="button" data-sr-text="renewLink" hidden></button></div><button id="srShareConfig" class="primary" type="button" data-sr-text="download"></button></div>
      <p id="srManualStep" data-sr-text="manualStep" hidden></p>
      <details id="srManualInstructions" class="sr-help">
        <summary data-sr-text="manualTitle"></summary>
        <p id="srDirectSummary" hidden></p>
        <p id="srDirectNext" data-sr-text="directNext" hidden></p>
        <p id="srFilePrivate" data-sr-text="filePrivate"></p>
        <p data-sr-text="manualIntro"></p><ol id="srInstructions"></ol>
      </details>
      <div class="sr-actions"><button id="srBack" type="button" class="secondary" data-sr-text="back"></button></div>
    </div>
    <p id="srMessage" class="sr-message" role="status" aria-live="polite"></p>
    <button id="srRetry" class="secondary" type="button" data-sr-text="retry" hidden></button>`;
  panels.shadowrocket.body.append(sr);
  const devices=window.tolfShadowDevices?.($('srDevices'),$('srLegacy'),apiRequest,shareConfiguration,selectedRouting);
  let client=null, account=null, login=null, loaded=false, loading=false, busy=false, epoch=0;
  let deviceMode=false;
  let savedCredentials=null, configFile=null, manualFile=false, messageKey='', fileRouting=null;
  let remoteInstallAvailable=false, installLink=null, installExpires=0, linkRequested=false, resumeLinkSetup=false;
  let directStorageKey=null;
  const directMemory=new Map();
  let lastPlatform=currentPlatform;
  const active=()=>['ios','android'].includes(currentPlatform)&&document.body.classList.contains('manual-setup-open');
  function selectedRouting() {
    const directCountries=categories.filter(([,id])=>$(id).checked).map(([code])=>code);
    return {routingVersion:2,directCountries};
  }
  function restoreDirectPreferences() {
    const user=account?.userId!=null?encodeURIComponent(String(account.userId)):null;
    directStorageKey=user?'tolfShadowrocketDirect:v2:'+user:null;
    let countries=[];
    if(directStorageKey) {
      try {
        const saved=directMemory.get(directStorageKey)||JSON.parse(localStorage.getItem(directStorageKey));
        if(saved?.version===2&&Array.isArray(saved.countries)&&saved.countries.every(c=>categories.some(([code])=>code===c))){
          countries=saved.countries;
        }else if(!saved){
          // The old switch could be off even with checked boxes in storage.
          const old=JSON.parse(localStorage.getItem('tolfShadowrocketDirect:v1:'+user));
          if(old?.version===1&&old.keepCountries===true&&Array.isArray(old.countries)&&old.countries.every(c=>['RU','LV'].includes(c))){
            countries=old.countries;
          }
        }
      } catch {}
    }
    for(const [code,id] of categories)$(id).checked=countries.includes(code);
  }
  function saveDirectPreferences() {
    if(!directStorageKey)return;
    const saved={version:2,countries:selectedRouting().directCountries};
    directMemory.set(directStorageKey,saved);
    try {localStorage.setItem(directStorageKey,JSON.stringify(saved));} catch {}
  }
  function renderDirectPreferences() {
    const summary=$('srDirectSummary');
    summary.hidden=!configFile;
    if(!configFile){summary.textContent='';return;}
    const selected=categories.filter(([code])=>fileRouting.directCountries.includes(code));
    summary.textContent=selected.map(([,,key])=>tr(key)).join(' · ')||tr('directNone');
  }
  function restoreClientProtocol(){
    if(active()&&client){const expected=client==='native'?'ikev2':'anyconnect';if(window.getVpnTransport?.()!==expected)$(expected==='ikev2'?'vpnTransportIkev2':'vpnTransportAnyConnect').click();}
  }
  function announce(key,error=false) {messageKey=key;$('srMessage').textContent=key?tr(key):'';$('srMessage').classList.toggle('error',error);}
  const installResumeKey='tolfShadowrocketInstallResume';
  function forgetInstallResume() {
    try {sessionStorage.removeItem(installResumeKey);} catch {}
  }
  function rememberInstallResume() {
    if(!account?.userId)return;
    try {sessionStorage.setItem(installResumeKey,JSON.stringify({accountId:String(account.userId)}));} catch {}
  }
  function restoreInstallResume() {
    if(!account||currentPlatform!=='ios')return false;
    try {
      const saved=JSON.parse(sessionStorage.getItem(installResumeKey));
      if(!saved)return false;
      if(saved.accountId!==String(account.userId)){forgetInstallResume();return false;}
    } catch {return false;}
    resumeLinkSetup=true;
    $('srInstalled').checked=true;
    window.tolfSetupMode?.select('manual');
    if(client!=='shadowrocket')selectClient('shadowrocket');
    return true;
  }
  function selectClient(id) {
    if(id!==null && (!Object.hasOwn(panels,id) || (currentPlatform!=='ios' && id==='shadowrocket')))return;
    if(client==='shadowrocket'&&id!=='shadowrocket')forgetInstallResume();
    client=id;
    if (id) $(id==='native'?'vpnTransportIkev2':'vpnTransportAnyConnect').click();
    render();window.dispatchEvent(new Event('tolf:manual-client-change'));
    if(id==='shadowrocket'&&account&&!loaded&&!loading)loadPasswordAccount();
  }
  window.tolfIosManual={active,client:()=>client,select:selectClient};
  function render() {
    const isActive=active(), android=isActive&&currentPlatform==='android';
    document.body.classList.toggle('ios-manual-setup',isActive&&!android);
    androidMenu.hidden=!android;
    const target=android?androidMenu:menu;
    if(ikeCard.parentElement!==target)target.prepend(ikeCard,ciscoCard);
    panels.native.button.querySelector('strong').dataset.srText=android?'strongSwan VPN Client':'native';
    panels.native.button.querySelector('small').dataset.srText=android?'IKEv2':'nativeHelp';
    document.body.dataset.iosManualClient=isActive?(client||''):'';
    menu.hidden=!isActive||android;
    choiceHelp.hidden=!isActive;choiceHelp.textContent=tr('chooseConnection');
    placeShared();
    shared.hidden=isActive&&(!client||client==='shadowrocket');
    for(const [id,panel] of Object.entries(panels)) {panel.body.hidden=!isActive||id!==client;panel.button.setAttribute('aria-expanded',String(isActive&&id===client));}
    const registration=deviceMode?{accountTitle:'registerTitle',accountHelp:'registerHelp',set:'registerAction'}:{};
    parent.querySelectorAll('[data-sr-text]').forEach(el=>{
      const key=el.dataset.srText;el.textContent=tr(registration[key]||key);
    });
    for(const button of sr.querySelectorAll('[data-sr-toggle]')) {
      const shown=$(button.dataset.srToggle).type==='text';
      button.setAttribute('aria-label',tr(shown?'hidePassword':'showPassword'));
      button.title=tr(shown?'hidePassword':'showPassword');button.setAttribute('aria-pressed',String(shown));
    }
    const filename=configFile?.name||'';
    $('srConfigFilename').textContent=filename;
    $('srInstructions').replaceChildren(...tr('steps').map(text=>{const li=document.createElement('li');li.textContent=text.replace('{filename}',filename);return li;}));
    const configured=account&&typeof lastVpnState!=='undefined'&&lastVpnState?.configured;
    devices?.visible(Boolean(configured&&loaded&&!configFile));
    $('srLoading').hidden=!loading;
    $('srNeedsAccess').hidden=!account||Boolean(configured)||loading;
    $('srAccountForm').hidden=!configured||!loaded||Boolean(login)||Boolean(configFile);
    $('srConfigPanel').hidden=deviceMode||!configured||!loaded||!login||Boolean(configFile);
    $('srSavedCredentials').hidden=!savedCredentials;
    $('srReady').hidden=!configured||!configFile;
    const needsManual=$('srPassword').value.length>0&&!TolfShadowrocketConfig.supportsPassword($('srPassword').value);
    $('srManualPassword').hidden=!needsManual;
    $('srPrepare').disabled=busy||!$('srInstalled').checked||$('srPassword').value.length<1||(needsManual&&!$('srManualPasswordAccept').checked);
    $('srDevicePrivate').hidden=!deviceMode;
    $('srCredentialsHelp').hidden=!savedCredentials||deviceMode;
    $('srLinkHelp').hidden=$('srLinkStorage').hidden=!remoteInstallAvailable&&!deviceMode;
    $('srResumeHelp').hidden=!resumeLinkSetup;
    $('srPrepare').textContent=tr(resumeLinkSetup&&remoteInstallAvailable?'renewLink':'prepare');
    const readyToInstall=Boolean(configFile&&installLink&&Date.now()<installExpires);
    const canRenew=Boolean(configFile&&linkRequested&&!readyToInstall);
    $('srInstallLinkRow').hidden=!readyToInstall&&!canRenew;
    $('srInstallLink').hidden=!readyToInstall;
    $('srRenewInstallLink').hidden=!canRenew;
    $('srRenewInstallLink').disabled=busy;
    if(readyToInstall)$('srInstallLink').setAttribute('href','shadowrocket://config/add/'+installLink);
    else $('srInstallLink').removeAttribute('href');
    $('srShareConfig').classList.toggle('primary',!readyToInstall&&!canRenew);
    $('srShareConfig').classList.toggle('secondary',readyToInstall||canRenew);
    $('srInstalled').disabled=busy;
    $('srDirectNext').hidden=!linkRequested;
    $('srFilePrivate').hidden=manualFile;
    $('srManualStep').hidden=!manualFile;
    if(messageKey)$('srMessage').textContent=tr(messageKey);
    renderDirectPreferences();
    for(const form of [$('srAccountForm'),$('srConfigForm')])for(const item of form.querySelectorAll('input,button'))if(item.id!=='srPrepare')item.disabled=busy;
  }
  async function loadPasswordAccount() {
    if(!account||loading)return;const token=epoch;loading=true;announce('');$('srRetry').hidden=true;render();
    try {
      const [caps,data]=await Promise.all([apiRequest('/password/capabilities',{cache:'no-store'}),apiRequest('/password/account',{cache:'no-store'})]);
      if(token!==epoch)return;
      if(!caps.verifyAccountPassword||!caps.createOnly)throw new Error('unavailable');
      if(typeof data.enabled!=='boolean'||data.enabled&&!/^[a-z0-9][a-z0-9_.-]{2,31}$/.test(data.username))throw new Error('unavailable');
      remoteInstallAvailable=caps.shadowrocketInstall===true;
      deviceMode=data.shadowDevices===true;
      if(deviceMode&&!devices)throw new Error('unavailable');
      login=data.enabled?data.username:null;loaded=true;
      $('srUsername').value=deviceMode?'':login||'';
      if(deviceMode&&login)devices.start(login);else devices?.reset();
    }catch(error){if(token===epoch){announce(words.en[error.message]?error.message:'error',true);$('srRetry').hidden=false;}}
    finally{if(token===epoch){loading=false;render();}}
  }
  function clearSecrets() {
    deviceMode=false;devices?.reset();
    for(const panel of sr.querySelectorAll('.sr-help'))panel.open=false;
    savedCredentials=null;configFile=null;manualFile=false;fileRouting=null;
    remoteInstallAvailable=false;installLink=null;installExpires=0;linkRequested=false;resumeLinkSetup=false;
    for(const id of ['srNewUsername','srNewPassword','srRepeatPassword','srPassword','srUsername']){$(id).value='';if($(id).type==='text'&&id.includes('Password'))$(id).type='password';}
    $('srInstalled').checked=false;$('srManualPasswordAccept').checked=false;
  }
  function setAccount(data) {
    if(account?.userId===data?.userId&&account){account=data;render();return;}
    if(account)forgetInstallResume();
    epoch++;clearSecrets();account=data?.authenticated?data:null;restoreDirectPreferences();login=null;loaded=false;loading=false;busy=false;announce('');$('srRetry').hidden=true;render();
    if(account){restoreInstallResume();if(active()&&client==='shadowrocket')loadPasswordAccount();}
  }
  function download(file) {
    const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download=file.name;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  $('srAccountForm').addEventListener('submit',async event=>{
    event.preventDefault();if(busy||!account||!loaded||login||!event.currentTarget.reportValidity())return;
    const password=$('srNewPassword').value;if(password!==$('srRepeatPassword').value){announce('mismatch',true);return;}
    const token=epoch;busy=true;announce('working');render();
    try{
      const data=await apiRequest('/password/set',{method:'POST',body:JSON.stringify({username:$('srNewUsername').value.toLowerCase(),password,createOnly:true})});
      if(token!==epoch)return;
      if(deviceMode){
        $('srNewUsername').value='';$('srNewPassword').value='';$('srRepeatPassword').value='';
        $('srNewPassword').type='password';announce('');
        login=data.username;devices.start(login);
        window.setAccountIdentityUsername?.(login);
        return;
      }
      login=data.username;savedCredentials={username:login,password};
      $('srUsername').value=login;$('srPassword').value=password;$('srNewPassword').value='';$('srRepeatPassword').value='';announce('');
    }catch(error){if(token===epoch){if(error.message==='account_password_exists'){
        $('srNewPassword').value='';$('srRepeatPassword').value='';
        loaded=false;await loadPasswordAccount();if(deviceMode)return;
      }announce(words.en[error.message]?error.message:'error',true);}}
    finally{if(token===epoch){busy=false;render();}}
  });
  function acceptInstallLink(result) {
    installLink=null;installExpires=0;
    const path=result.shadowrocketInstallUrl;
    const ttl=result.shadowrocketInstallExpiresIn;
    const prefix='https://config.tolf.is/shadowrocket-install/';
    const suffix='/'+encodeURIComponent(configFile.name);
    if(typeof path==='string'&&path.startsWith(prefix)&&path.endsWith(suffix)&&
       /^[A-Za-z0-9_-]{43}$/.test(path.slice(prefix.length,-suffix.length))&&
       Number.isInteger(ttl)&&ttl>0&&ttl<=300) {
      installLink=path;installExpires=Date.now()+ttl*1000;
      setTimeout(()=>{if(Date.now()>=installExpires)render();},ttl*1000+100);
    }
    announce(!installLink?'linkUnavailable':'');
  }
  $('srConfigForm').addEventListener('submit',async event=>{
    event.preventDefault();if(busy||$('srPrepare').disabled||!event.currentTarget.reportValidity())return;
    const token=epoch,password=$('srPassword').value,username=login,routing=selectedRouting();
    busy=true;announce('working');render();
    const finish=window.tolfProgress?.('file');
    try{
      const current=await apiRequest('/password/account',{timeoutMs:30000,cache:'no-store'});
      if(token!==epoch)return;if(!current.enabled||current.username!==username)throw new Error('account_changed');
      const useLink=remoteInstallAvailable;
      const manualPassword=!TolfShadowrocketConfig.supportsPassword(password);
      const verification={password};
      if(useLink)verification.shadowrocketInstall={...routing,manualPassword};
      const result=await apiRequest('/password/verify',{timeoutMs:60000,method:'POST',body:JSON.stringify(verification)});
      if(token!==epoch||currentPlatform!=='ios'||!$('srInstalled').checked)return;
      if(result.username!==username)throw new Error('account_changed');
      manualFile=manualPassword;
      const content=TolfShadowrocketConfig.build(username,password,manualFile,routing.directCountries);
      fileRouting=routing;saveDirectPreferences();
      configFile=new File([content],TolfShadowrocketConfig.fileName,{type:'text/plain'});
      $('srManualInstructions').open=false;
      installLink=null;installExpires=0;linkRequested=useLink;resumeLinkSetup=false;
      if(useLink)acceptInstallLink(result);
      else announce('');
    }catch(error){if(token===epoch)announce(words.en[error.message]?error.message:'error',true);}
    finally{finish?.();if(token===epoch){busy=false;render();}}
  });
  $('srInstallLink').addEventListener('click',event=>{
    if(!installLink||Date.now()>=installExpires){event.preventDefault();render();return;}
    // Let Safari follow the original anchor before removing its href.
    rememberInstallResume();
    installLink=null;installExpires=0;
    setTimeout(render,0);
  });
  $('srRenewInstallLink').addEventListener('click',async()=>{
    if(busy||!configFile||!login||!linkRequested)return;
    const token=epoch,file=configFile,username=login,password=$('srPassword').value;
    if(!password){configFile=null;resumeLinkSetup=true;render();return;}
    busy=true;announce('working');render();
    const finish=window.tolfProgress?.('link');
    try{
      const result=await apiRequest('/password/verify',{timeoutMs:60000,method:'POST',body:JSON.stringify({
        password,shadowrocketInstall:{...fileRouting,manualPassword:manualFile}
      })});
      if(token!==epoch||configFile!==file)return;
      if(result.username!==username)throw new Error('account_changed');
      acceptInstallLink(result);
    }catch(error){if(token===epoch&&configFile===file)announce(words.en[error.message]?error.message:'error',true);}
    finally{finish?.();if(token===epoch){busy=false;render();}}
  });
  $('srSaveCredentials').addEventListener('click',()=>{if(savedCredentials)download(new File(['\uFEFF',TolfShadowrocketConfig.credentialsText(savedCredentials.username,savedCredentials.password)],savedCredentials.username+'_TOLF_credentials.txt',{type:'text/plain;charset=utf-8'}));});
  // Start native sharing on the original tap, even if canShare is unavailable.
  async function shareConfiguration(file) {
    if(!file)return;
    const token=epoch;
    if(typeof navigator.share==='function'){
      try {
        await navigator.share({files:[file]});
        return;
      } catch(error) {
        if(error?.name==='AbortError'||error?.name==='InvalidStateError')return;
      }
    }
    if(token!==epoch||client!=='shadowrocket'||!active())return;
    if(window.confirm(tr('confirmDownload'))){
      download(file);announce('fileRequested');
    }
  }
  $('srShareConfig').addEventListener('click',()=>shareConfiguration(configFile));
  $('srBack').addEventListener('click',()=>{$('srAdditionalInfo').open=false;forgetInstallResume();configFile=null;installLink=null;installExpires=0;linkRequested=false;resumeLinkSetup=false;announce('');render();});
  $('srRetry').addEventListener('click',loadPasswordAccount);
  $('srOpenNative').addEventListener('click',()=>selectClient('native'));
  for(const [,id] of categories)$(id).addEventListener('change',saveDirectPreferences);
  $('srInstalled').addEventListener('change',render);$('srManualPasswordAccept').addEventListener('change',render);
  $('srPassword').addEventListener('input',()=>{$('srManualPasswordAccept').checked=false;render();});
  $('srGenerate').addEventListener('click',()=>{const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';const value=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>chars[n&63]).join('');$('srNewPassword').value=value;$('srRepeatPassword').value=value;$('srNewPassword').type='text';render();});
  for(const button of sr.querySelectorAll('[data-sr-toggle]'))button.addEventListener('click',()=>{const field=$(button.dataset.srToggle);field.type=field.type==='password'?'text':'password';render();});
  window.addEventListener('tolf:account-state',event=>setAccount(event.detail));
  window.addEventListener('tolf:vpn-state',render);
  window.addEventListener('vpnplatformchange',()=>{
    if(lastPlatform!==currentPlatform){client=null;lastPlatform=currentPlatform;}
    if(currentPlatform!=='ios'){forgetInstallResume();$('srInstalled').checked=false;configFile=null;installLink=null;installExpires=0;linkRequested=false;resumeLinkSetup=false;}restoreClientProtocol();render();window.dispatchEvent(new Event('tolf:manual-client-change'));});
  window.addEventListener('vpntransportchange',render);
  window.addEventListener('tolf:setup-mode-change',()=>{if(!active()&&client==='shadowrocket')forgetInstallResume();restoreClientProtocol();render();window.dispatchEvent(new Event('tolf:manual-client-change'));});
  window.addEventListener('pagehide',()=>{
    const retry=Boolean(account&&active()&&client==='shadowrocket'&&(linkRequested||resumeLinkSetup));
    epoch++;clearSecrets();resumeLinkSetup=retry;loaded=false;login=null;loading=false;busy=false;render();
  });
  window.addEventListener('pageshow',event=>{
    if((event.persisted||resumeLinkSetup)&&account&&active()&&client==='shadowrocket'){
      if(resumeLinkSetup)$('srInstalled').checked=true;
      loadPasswordAccount();
    }
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
  new MutationObserver(render).observe(document.body,{attributes:true,attributeFilter:['class']});
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  setAccount(window.tolfAccountState||null);render();
  // A direct link only opens the existing panel. Account checks and creation stay unchanged.
  if(new URLSearchParams(location.search).get('client')==='shadowrocket'){
    const openShadowrocket=()=>{
      if(currentPlatform!=='ios')$('platformIos')?.click();
      if(currentPlatform!=='ios')return;
      window.tolfSetupMode?.select('manual');
      if(client!=='shadowrocket')selectClient('shadowrocket');
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',openShadowrocket,{once:true});
    else openShadowrocket();
  }
})();
