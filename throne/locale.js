'use strict';
const throneText = (() => {
  const languages=['en','lv','ru'];
  const requested=new URLSearchParams(location.search).get('lang');
  const lang=languages.includes(requested)?requested:'ru';
  document.documentElement.lang=lang;
  const words={
  "installed": [
    "Throne is installed",
    "Throne ir instalēts",
    "Throne установлен"
  ],
  "title": [
    "Throne for Android · TOLF VPN",
    "Throne Android ierīcēm · TOLF VPN",
    "Throne для Android · TOLF VPN"
  ],
  "back": [
    "← My VPN",
    "← Mans VPN",
    "← Мой VPN"
  ],
  "pilot": [
    "TOLF VPN · Test phase",
    "TOLF VPN · Testa režīms",
    "TOLF VPN · Тестовая эксплуатация"
  ],
  "heading": [
    "Throne for Android",
    "Throne Android ierīcēm",
    "Throne для Android"
  ],
  "intro": [
    "Install four profiles at once. Choose Riga, Moscow, Saint Petersburg or New York in Throne.",
    "Pievienojiet četrus profilus vienlaikus. Lietotnē Throne izvēlieties Rīgu, Maskavu, Sanktpēterburgu vai Ņujorku.",
    "За один раз установите четыре профиля. Выберите в Throne нужный город — Ригу, Москву, Санкт-Петербург или Нью-Йорк."
  ],
  "sessions": [
    "Create separate access for each phone.",
    "Katram tālrunim izveidojiet atsevišķu piekļuvi.",
    "Для каждого телефона создайте отдельный доступ."
  ],
  "install": [
    "1. Install the app",
    "1. Instalējiet lietotni",
    "1. Установите приложение"
  ],
  "apk": [
    "Throne 2.1.1 from GitHub. ARM64 works on most modern Android phones.",
    "Throne 2.1.1 no GitHub. ARM64 der lielākajai daļai mūsdienu Android tālruņu.",
    "Throne 2.1.1 с GitHub. Для большинства современных телефонов Android подходит ARM64."
  ],
  "step": [
    "2. Add connections",
    "2. Pievienojiet savienojumus",
    "2. Добавьте подключения"
  ],
  "access": [
    "AnyConnect access",
    "AnyConnect piekļuve",
    "Доступ AnyConnect"
  ],
  "create": [
    "Create “Throne Android” access",
    "Izveidot “Throne Android” piekļuvi",
    "Создать доступ «Throne Android»"
  ],
  "direct": [
    "Open .ru, .рф and .su sites directly",
    "Atvērt .ru, .рф un .su vietnes tieši",
    "Открывать сайты .ru, .рф и .su напрямую"
  ],
  "routing": [
    "Local networks and TOLF domains always connect directly. Other traffic uses the selected server.",
    "Vietējais tīkls un TOLF domēni vienmēr ir pieejami tieši. Pārējā datplūsma iet caur izvēlēto serveri.",
    "Локальная сеть и домены TOLF всегда доступны напрямую. Остальной трафик идёт через выбранный сервер."
  ],
  "login": [
    "Sign in to TOLF",
    "Pierakstīties TOLF",
    "Войти в TOLF"
  ],
  "retry": [
    "Retry",
    "Mēģināt vēlreiz",
    "Повторить запрос"
  ],
  "connect": [
    "3. Connect",
    "3. Izveidojiet savienojumu",
    "3. Подключитесь"
  ],
  "test": [
    "Check connection →",
    "Pārbaudīt savienojumu →",
    "Проверить соединение →"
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
  "mismatch": [
    "Server response does not match the device.",
    "Servera atbilde neatbilst ierīcei.",
    "Ответ сервера не соответствует устройству."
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
  "launch": [
    "Install in Throne",
    "Instalēt Throne lietotnē",
    "Установить в Throne"
  ],
  "linkNote": [
    "Confirm the TOLF subscription in Throne and keep automatic updates enabled. The personal link provides access to your VPN key. Do not share it.",
    "Apstipriniet TOLF abonementu lietotnē Throne un atstājiet ieslēgtus automātiskos atjauninājumus. Personīgā saite ļauj iegūt VPN atslēgu. Nedodiet to citiem.",
    "В Throne подтвердите добавление подписки TOLF и оставьте автообновление включённым. По личной ссылке можно получить ключ VPN. Никому её не передавайте."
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
  "activate": [
    "Tap a city in the TOLF list, start VPN and approve the Android prompt. To switch, tap another city. The city is your entry point. The public IP may differ depending on routing.",
    "TOLF sarakstā izvēlieties pilsētu, ieslēdziet VPN un apstipriniet Android pieprasījumu. Lai pārslēgtos, pieskarieties citai pilsētai. Pilsēta ir ieejas punkts. Ārējā IP adrese ir atkarīga no maršruta.",
    "В списке TOLF нажмите на город, включите VPN и разрешите подключение в Android. Для переключения нажмите на другой город. Город обозначает точку входа. Внешний IP зависит от маршрута."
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
    "Saved. The changes will apply the next time Throne updates the profile.",
    "Saglabāts. Izmaiņas stāsies spēkā nākamajā profila atjaunināšanas reizē.",
    "Сохранено. Изменения вступят в силу при следующем обновлении профиля в Throne."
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
  "arm": [
    "Download APK · ARM64",
    "Lejupielādēt APK · ARM64",
    "Скачать APK · ARM64"
  ],
  "other": [
    "Other APKs",
    "Citas APK versijas",
    "Другие версии APK"
  ]
};
  const text=key=>words[key][languages.indexOf(lang)];
  document.querySelectorAll('[data-copy]').forEach(node=>node.textContent=text(node.dataset.copy) ?? node.textContent);
  document.querySelectorAll('a[href^="/"]').forEach(node=>node.search='?lang='+lang);
  return text;
})();
