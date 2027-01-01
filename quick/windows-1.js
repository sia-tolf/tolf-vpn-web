Object.assign(QUICK_TEXT.ru, {
  windowsPrepTitle: 'Подготовьте Google Chrome',
  windowsPrepIntro: 'Ключ входа должен быть сохранён в менеджере паролей.',
  managerTitle: 'Если установлен 1Password или другой менеджер',
  managerStep1: 'Убедитесь, что его расширение включено в Chrome.',
  managerStep2: 'Разблокируйте менеджер паролей.',
  managerStep3: 'Разрешите ему сохранять и использовать Passkey.',
  googleTitle: 'Если отдельного менеджера паролей нет',
  googleStep1: 'Войдите в свой профиль Google в браузере Chrome.',
  googleStep2: 'Откройте настройки Google Менеджера паролей.',
  googleStep3: 'Включите «Предлагать сохранение паролей и ключей доступа».',
  chromeSettingsLabel: 'Адрес настроек Chrome',
  copyChromeSettings: 'Скопировать адрес',
  managerControls: 'Если Chrome сообщает, что настройкой управляет расширение менеджера паролей, ничего отключать не нужно — сохраните Passkey именно в этом менеджере.',
  createWindows: 'Создать личный кабинет и сохранить ключ входа',
  passkeyWindows: 'После нажатия Chrome или установленный менеджер паролей предложит сохранить ключ входа.',
  passkeyWindowsNotAllowed: 'Ключ входа не создан. Возможно, менеджер паролей заблокирован, окно было закрыто или Chrome не настроен для хранения ключей. Проверьте настройки Chrome и повторите попытку.'
});

Object.assign(QUICK_TEXT.en, {
  windowsPrepTitle: 'Prepare Google Chrome',
  windowsPrepIntro: 'Your sign-in key must be saved in a password manager.',
  managerTitle: 'If 1Password or another password manager is installed',
  managerStep1: 'Make sure its extension is enabled in Chrome.',
  managerStep2: 'Unlock the password manager.',
  managerStep3: 'Allow it to save and use passkeys.',
  googleTitle: 'If you do not have a separate password manager',
  googleStep1: 'Sign in to Google Chrome with your Google Account.',
  googleStep2: 'Open Google Password Manager settings.',
  googleStep3: 'Turn on “Offer to save passwords and passkeys”.',
  chromeSettingsLabel: 'Chrome settings address',
  copyChromeSettings: 'Copy address',
  managerControls: 'If Chrome says that a password-manager extension controls this setting, do not disable it — save the passkey in that password manager.',
  createWindows: 'Create account and save sign-in key',
  passkeyWindows: 'After you continue, Chrome or your installed password manager will offer to save the sign-in key.',
  passkeyWindowsNotAllowed: 'The sign-in key was not created. The password manager may be locked, the prompt may have been closed, or Chrome may not be ready to store passkeys. Check Chrome settings and try again.'
});

Object.assign(QUICK_TEXT.lv, {
  windowsPrepTitle: 'Sagatavojiet Google Chrome',
  windowsPrepIntro: 'Piekļuves atslēga ir jāsaglabā paroļu pārvaldniekā.',
  managerTitle: 'Ja ir instalēts 1Password vai cits paroļu pārvaldnieks',
  managerStep1: 'Pārliecinieties, ka tā paplašinājums pārlūkā Chrome ir ieslēgts.',
  managerStep2: 'Atbloķējiet paroļu pārvaldnieku.',
  managerStep3: 'Atļaujiet tam saglabāt un izmantot Passkey.',
  googleTitle: 'Ja atsevišķs paroļu pārvaldnieks nav instalēts',
  googleStep1: 'Pierakstieties Google Chrome ar savu Google kontu.',
  googleStep2: 'Atveriet Google paroļu pārvaldnieka iestatījumus.',
  googleStep3: 'Ieslēdziet paroļu un piekļuves atslēgu saglabāšanas piedāvājumu.',
  chromeSettingsLabel: 'Chrome iestatījumu adrese',
  copyChromeSettings: 'Kopēt adresi',
  managerControls: 'Ja Chrome norāda, ka šo iestatījumu pārvalda paroļu pārvaldnieka paplašinājums, neatspējojiet to — saglabājiet Passkey šajā paroļu pārvaldniekā.',
  createWindows: 'Izveidot kontu un saglabāt piekļuves atslēgu',
  passkeyWindows: 'Pēc turpināšanas Chrome vai instalētais paroļu pārvaldnieks piedāvās saglabāt piekļuves atslēgu.',
  passkeyWindowsNotAllowed: 'Piekļuves atslēga netika izveidota. Iespējams, paroļu pārvaldnieks ir bloķēts, logs tika aizvērts vai Chrome nav sagatavots atslēgu glabāšanai. Pārbaudiet Chrome iestatījumus un mēģiniet vēlreiz.'
});

// Windows uses a native certificate provisioning package.
Object.assign(QUICK_TEXT.ru, {windowsHelp:'Сохраните PPKG на этом компьютере Windows. Откройте файл и подтвердите установку пакета.',windowsDownload:'Сохранить PPKG',windowsSteps:'После установки: Параметры → Сеть и Интернет → VPN → TOLF → Подключиться. Логин и пароль не требуются.'});
Object.assign(QUICK_TEXT.en, {windowsHelp:'Save the PPKG on this Windows computer. Open the file and confirm package installation.',windowsDownload:'Save PPKG',windowsSteps:'After installation: Settings → Network & Internet → VPN → TOLF → Connect. No username or password is needed.'});
Object.assign(QUICK_TEXT.lv, {windowsHelp:'Saglabājiet PPKG šajā Windows datorā. Atveriet failu un apstipriniet pakotnes instalēšanu.',windowsDownload:'Saglabāt PPKG',windowsSteps:'Pēc instalēšanas: Iestatījumi → Tīkls un internets → VPN → TOLF → Savienot. Lietotājvārds un parole nav vajadzīgi.'});
