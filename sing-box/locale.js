'use strict';
const sbText = (() => {
  const languages=['en','lv','ru'];
  const requested=new URLSearchParams(location.search).get('lang');
  const lang=languages.includes(requested)?requested:'ru';
  document.documentElement.lang=lang;
  const words={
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
  "release": [
    "sing-box for Android 1.14.9 ↗",
    "sing-box Android ierīcēm 1.14.9 ↗"
  ],
  "apk": [
    "Most recent phones use SFA-1.14.9-arm64-v8a.apk.",
    "Vairumam mūsdienu tālruņu der SFA-1.14.9-arm64-v8a.apk."
  ],
  "step": [
    "2. Download the profile to your phone",
    "2. Lejupielādējiet profilu tālrunī"
  ],
  "access": [
    "AnyConnect access",
    "AnyConnect piekļuve"
  ],
  "create": [
    "Create “sing-box Android” access",
    "Izveidot “sing-box Android” piekļuvi"
  ],
  "direct": [
    "Open .ru, .рф and .su sites directly",
    "Atvērt .ru, .рф un .su vietnes tieši"
  ],
  "routing": [
    "Local networks and TOLF domains always connect directly. Other traffic uses the selected server.",
    "Vietējais tīkls un TOLF domēni vienmēr ir pieejami tieši. Pārējā datplūsma iet caur izvēlēto serveri."
  ],
  "download": [
    "Download JSON profile",
    "Lejupielādēt JSON profilu"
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
  ]
};
  const text=key=>words[key][languages.indexOf(lang)];
  if(lang!=='ru')document.querySelectorAll('[data-copy]').forEach(node=>node.textContent=text(node.dataset.copy));
  document.querySelectorAll('a[href^="/"]').forEach(node=>node.search='?lang='+lang);
  return text;
})();
