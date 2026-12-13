'use strict';
const sbText = (() => {
  const languages=['en','lv','ru'];
  const requested=new URLSearchParams(location.search).get('lang');
  const lang=languages.includes(requested)?requested:'ru';
  document.documentElement.lang=lang;
  const words={
  "installed": ["sing-box is installed", "sing-box ir instalēts", "sing-box установлен"],
  "title": [
    "sing-box for Android · TOLF VPN",
    "sing-box Android ierīcēm · TOLF VPN"
  ],
  "back": [
    "← My VPN",
    "← Mans VPN"
  ],
  "pilot": [
    "TOLF VPN · Test phase",
    "TOLF VPN · Testa režīms"
  ],
  "heading": [
    "sing-box for Android",
    "sing-box Android ierīcēm"
  ],
  "intro": [
    "One profile for Moscow, Riga, St Petersburg and New York. Auto chooses Moscow or St Petersburg based on latency. You can manually choose any of the four.",
    "Viens profils Maskavai, Rīgai, Sanktpēterburgai un Ņujorkai. Auto režīmā lietotne pēc aiztures izvēlas Maskavu vai Sanktpēterburgu. Manuāli varat izvēlēties jebkuru no četriem serveriem."
  ],
  "sessions": [
    "This profile can use four sessions at once. Create separate access for each phone.",
    "Profils var izmantot četras VPN sesijas vienlaikus. Katram tālrunim izveidojiet atsevišķu piekļuvi."
  ],
  "install": [
    "1. Install the app",
    "1. Instalējiet lietotni"
  ],
  "play": ["Install from Google Play", "Instalēt no Google Play", "Установить из Google Play"],
  "release": ["Download APK", "Lejupielādēt APK", "Скачать APK"],
  "apk": [
    "If Google Play is unavailable, download the universal APK (version 1.14.9) from GitHub.",
    "Ja Google Play nav pieejams, lejupielādējiet universālo APK failu (versija 1.14.9) no GitHub.",
    "Если Google Play недоступен, скачайте универсальный APK версии 1.14.9 с GitHub."
  ],
  "step": [
    "2. Add your profile",
    "2. Pievienojiet profilu",
    "2. Добавьте профиль"
  ],
  "selected": ["Selected access", "Izvēlētā piekļuve", "Выбранный доступ"],
  "another": ["Create access for another device", "Izveidot piekļuvi citai ierīcei", "Создать доступ для другого устройства"],
  "direct": [
    "Open .ru, .рф and .su sites directly",
    "Atvērt .ru, .рф un .su vietnes tieši"
  ],
  "routing": [
    "Local networks and TOLF domains always connect directly. Other traffic uses the selected server.",
    "Vietējais tīkls un TOLF domēni vienmēr ir pieejami tieši. Pārējā datplūsma iet caur izvēlēto serveri."
  ],
  "download": [
    "Download JSON",
    "Lejupielādēt JSON",
    "Скачать JSON"
  ],
  "login": [
    "Sign in to TOLF",
    "Pierakstīties TOLF"
  ],
  "retry": [
    "Retry",
    "Mēģināt vēlreiz"
  ],
  "key": [
    "This file contains your private VPN key.",
    "Fails satur jūsu privāto VPN atslēgu."
  ],
  "privacy": [
    "Keep it private. Delete the file from Downloads after importing it.",
    "Nenododiet to citiem. Pēc importēšanas izdzēsiet failu no lejupielāžu mapes."
  ],
  "connect": [
    "3. Connect",
    "3. Izveidojiet savienojumu"
  ],
  "import": [
    "In sing-box, open Profiles, tap “+” and import TOLF-Android.json. Select the profile, turn on VPN and approve the Android VPN request.",
    "Lietotnē sing-box atveriet sadaļu “Profili”, nospiediet “+” un importējiet TOLF-Android.json. Izvēlieties profilu, ieslēdziet VPN un apstipriniet Android VPN pieprasījumu."
  ],
  "test": [
    "Check connection →",
    "Pārbaudīt savienojumu →"
  ],
  "loading": [
    "Loading devices",
    "Ielādē ierīces",
    "Запрашиваем устройства"
  ],
  "seconds": [
    " s",
    " s",
    " с"
  ],
  "module": [
    "Certificate module unavailable. Reload the page.",
    "Sertifikātu modulis nav pieejams. Pārlādējiet lapu.",
    "Не загрузился модуль сертификатов. Обновите страницу."
  ],
  "creating": [
    "Creating separate access",
    "Izveido atsevišķu piekļuvi",
    "Создаём отдельный доступ"
  ],
  "inactive": [
    "Access is not active yet. Try again later.",
    "Piekļuve vēl nav aktīva. Mēģiniet vēlāk.",
    "Доступ ещё не активен. Повторите попытку позже."
  ],
  "fetching": [
    "Getting certificate",
    "Saņem sertifikātu",
    "Получаем сертификат"
  ],
  "mismatch": [
    "Server response does not match the device.",
    "Servera atbilde neatbilst ierīcei.",
    "Ответ сервера не соответствует устройству."
  ],
  "http": [
    "Certificate download failed (HTTP ",
    "Neizdevās lejupielādēt sertifikātu (HTTP ",
    "Ошибка загрузки сертификата (HTTP "
  ],
  "building": [
    "Building profile",
    "Sagatavo profilu",
    "Собираем профиль"
  ],
  "done": [
    "Profile ready. Check Downloads.",
    "Profils sagatavots. Pārbaudiet lejupielāžu mapi.",
    "Профиль готов. Проверьте папку загрузок."
  ],
  "signin": [
    "Sign in to TOLF in this browser and return here.",
    "Pierakstieties TOLF šajā pārlūkā un atgriezieties šeit.",
    "Войдите в TOLF в этом браузере и вернитесь на страницу."
  ],
  "limit": [
    "AnyConnect device limit reached.",
    "Sasniegts AnyConnect ierīču limits.",
    "Достигнут лимит устройств AnyConnect."
  ],
  "server": [
    " — HTTP error ",
    " — HTTP kļūda ",
    " — сервер вернул ошибку HTTP "
  ],
  "timeout": [
    " — request timed out.",
    " — pieprasījuma laiks beidzies.",
    " — время ожидания истекло."
  ],
  "network": [
    "check your connection and update your browser.",
    "pārbaudiet savienojumu un atjauniniet pārlūku.",
    "проверьте соединение и обновите браузер."
  ],
  "cert": [
    "Invalid certificate for this device.",
    "Šīs ierīces sertifikāts nav derīgs.",
    "Сертификат недействителен или не соответствует устройству."
  ],
  "host": [
    "Unexpected TOLF server address for ",
    "Neparedzēta TOLF servera adrese — ",
    "Проверьте список серверов TOLF. Не удалось подтвердить адрес для "
  ],
  "launch": [
    "Install in sing-box",
    "Instalēt sing-box lietotnē",
    "Установить в sing-box"
  ],
  "linkNote": [
    "Install in sing-box and leave Auto Update on. Your personal link gives access to the VPN key. Do not share it. A downloaded JSON file does not update automatically.",
    "Instalējiet profilu lietotnē sing-box un atstājiet ieslēgtu Auto Update. Personīgā saite ļauj iegūt VPN atslēgu. Nenododiet to citiem. Lejupielādēts JSON fails automātiski neatjaunojas.",
    "При установке в sing-box оставьте включённым автообновление (Auto Update). По личной ссылке можно получить ключ VPN. Никому её не передавайте. Скачанный файл JSON автоматически не обновляется."
  ],
  "prepareLink": [
    "Preparing your link",
    "Sagatavo personīgo saiti",
    "Готовим личную ссылку"
  ],
  "openAgain": [
    "If the app did not open, tap here",
    "Ja lietotne neatvērās, pieskarieties šeit",
    "Если приложение не открылось, нажмите здесь"
  ],
  "manual": [
    "How to import JSON manually",
    "Kā manuāli importēt JSON",
    "Как установить JSON вручную"
  ],
  "activate": [
    "Select the saved TOLF profile, turn on VPN and approve the Android connection request.",
    "Izvēlieties saglabāto TOLF profilu, ieslēdziet VPN un apstipriniet Android pieprasījumu.",
    "Выберите сохранённый профиль TOLF, включите VPN и разрешите подключение в Android."
  ],
  "active": [
    "Update link active",
    "Atjaunināšanas saite ir aktīva",
    "Ссылка для обновлений активна"
  ],
  "save": [
    "Save changes",
    "Saglabāt izmaiņas",
    "Сохранить изменения"
  ],
  "saved": [
    "Saved. The changes will apply the next time sing-box updates the profile.",
    "Saglabāts. Izmaiņas stāsies spēkā nākamajā profila atjaunināšanas reizē.",
    "Сохранено. Изменения вступят в силу при следующем обновлении профиля в sing-box."
  ],
  "revoke": [
    "Revoke link",
    "Atsaukt saiti",
    "Отозвать ссылку"
  ],
  "confirm": [
    "Revoke the link for this device? Updates will stop. The installed VPN will still work.",
    "Vai atsaukt šīs ierīces saiti? Atjauninājumi apstāsies. Instalētais VPN turpinās darboties.",
    "Отозвать ссылку для этого устройства? Обновления прекратятся. Установленный VPN продолжит работать."
  ],
  "revoked": [
    "Link revoked. If it was shared, revoke the device’s AnyConnect access too.",
    "Saite atsaukta. Ja to saņēma kāds cits, atsauciet arī ierīces AnyConnect piekļuvi.",
    "Ссылка отозвана. Если она попала к посторонним, отзовите также доступ AnyConnect для этого устройства."
  ],
  "migration": [
    "Using an old one-time link? Select the same access above and import the profile once more.",
    "Vai izmantojāt vienreizēju saiti? Izvēlieties to pašu piekļuvi un vēlreiz importējiet profilu.",
    "Если раньше вы использовали одноразовую ссылку, выберите тот же доступ и один раз импортируйте профиль заново."
  ]
};
  const text=key=>words[key][languages.indexOf(lang)];
  document.querySelectorAll('[data-copy]').forEach(node=>node.textContent=text(node.dataset.copy) ?? node.textContent);
  document.querySelectorAll('a[href^="/"]').forEach(node=>node.search='?lang='+lang);
  return text;
})();
