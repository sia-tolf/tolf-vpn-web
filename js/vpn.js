let profileQrUrl = "";
let profileShareFile = null;
let profileShareRequest = null;
let profileShareController = null;


function profileShareFilename(response, platform) {
  if (platform === "android") return "TOLF-VPN.sswan";

  const disposition = response.headers.get("Content-Disposition") || "";
  const encoded = disposition.match(/(?:^|;)\s*filename\*\s*=\s*UTF-8''([^;]+)/i);
  const plain = disposition.match(/(?:^|;)\s*filename\s*=\s*"([^"]*)"/i);
  let name = plain?.[1] || "TOLF-VPN.mobileconfig";

  if (encoded) {
    try {
      name = decodeURIComponent(encoded[1].trim());
    } catch {
      // Keep the plain filename if the encoded value is malformed.
    }
  }

  name = name.replace(/[\\/:*?"<>|\x00-\x1f\x7f-\x9f]/g, "_")
    .replace(/^[ .]+|[ .]+$/g, "");
  if (!name || name === "mobileconfig") return "TOLF-VPN.mobileconfig";
  if (!name.toLowerCase().endsWith(".mobileconfig")) name += ".mobileconfig";
  return name;
}

function prepareProfileShareFile(profileUrl) {
  profileShareController?.abort();
  profileShareFile = null;
  profileShareRequest = null;
  if (!profileUrl) return;

  const downloadUrl = profileDownloadUrl(profileUrl);
  const platform = currentPlatform;
  profileShareController = new AbortController();
  profileShareRequest = fetch(downloadUrl, {
    credentials: "omit",
    cache: "no-store",
    signal: profileShareController.signal
  }).then(async response => {
    if (!response.ok) throw new Error("Profile download failed");
    const blob = await response.blob();
    if (!blob.size || /text\/html/i.test(blob.type)) {
      throw new Error("Profile file was not returned");
    }
    const file = new File([blob], profileShareFilename(response, platform), {
      type: platform === "android" ? "application/vnd.strongswan.profile"
        : "application/x-apple-aspen-config"
    });
    if (shareProfileButton.dataset.profileUrl === downloadUrl) {
      profileShareFile = file;
    }
    return file;
  });
  // A failed preload is reported only when the user presses Share.
  profileShareRequest.catch(() => {});
}

function downloadProfileShareFile(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function profileQrText(key) {
  const language = (typeof currentLanguage === "string" ? currentLanguage : document.documentElement.lang) || "en";
  const copy = {
    en: {
      link: "Profile installation link",
      copy: "Copy link",
      copied: "Link copied",
      copyFailed: "Select and copy the link manually.",
      button: "QR code",
      caption: "Scan this code on another iPhone or iPad to open the profile installation page.",
      error: "Could not create the QR code for this profile."
    },
    ru: {
      link: "Ссылка на установку профиля",
      copy: "Скопировать ссылку",
      copied: "Ссылка скопирована",
      copyFailed: "Выделите и скопируйте ссылку вручную.",
      button: "QR-код",
      caption: "Отсканируйте этот код на другом iPhone или iPad, чтобы открыть страницу установки профиля.",
      error: "Не удалось создать QR-код для этого профиля."
    },
    lv: {
      link: "Profila instalēšanas saite",
      copy: "Kopēt saiti",
      copied: "Saite nokopēta",
      copyFailed: "Atlasiet un kopējiet saiti manuāli.",
      button: "QR kods",
      caption: "Noskenējiet šo kodu citā iPhone vai iPad, lai atvērtu profila instalēšanas lapu.",
      error: "Neizdevās izveidot šī profila QR kodu."
    }
  };
  return (copy[language] || copy.en)[key];
}

function createProfileQrMatrix(text) {
  const version = 6;
  const size = 21 + (version - 1) * 4;
  const dataCodewords = 136;
  const blockCount = 2;
  const dataPerBlock = 68;
  const eccPerBlock = 18;
  const bytes = Array.from(text, character => character.charCodeAt(0));

  if (bytes.some(value => value > 0x7f) || bytes.length > 134) {
    throw new Error("Profile URL cannot be encoded as QR");
  }

  const dataBits = [];
  const pushBits = (target, value, count) => {
    for (let bit = count - 1; bit >= 0; bit -= 1) {
      target.push((value >>> bit) & 1);
    }
  };

  pushBits(dataBits, 0x4, 4);
  pushBits(dataBits, bytes.length, 8);
  for (const value of bytes) pushBits(dataBits, value, 8);

  const capacityBits = dataCodewords * 8;
  for (let index = 0; index < Math.min(4, capacityBits - dataBits.length); index += 1) {
    dataBits.push(0);
  }
  while (dataBits.length % 8) dataBits.push(0);

  const data = [];
  for (let offset = 0; offset < dataBits.length; offset += 8) {
    let value = 0;
    for (let bit = 0; bit < 8; bit += 1) value = (value << 1) | dataBits[offset + bit];
    data.push(value);
  }

  let useEcPad = true;
  while (data.length < dataCodewords) {
    data.push(useEcPad ? 0xec : 0x11);
    useEcPad = !useEcPad;
  }

  const gfExp = new Uint8Array(512);
  const gfLog = new Uint8Array(256);
  let fieldValue = 1;
  for (let index = 0; index < 255; index += 1) {
    gfExp[index] = fieldValue;
    gfLog[fieldValue] = index;
    fieldValue <<= 1;
    if (fieldValue & 0x100) fieldValue ^= 0x11d;
  }
  for (let index = 255; index < 512; index += 1) gfExp[index] = gfExp[index - 255];

  const gfMultiply = (left, right) => (
    left === 0 || right === 0 ? 0 : gfExp[gfLog[left] + gfLog[right]]
  );

  let generator = [1];
  for (let degree = 0; degree < eccPerBlock; degree += 1) {
    const next = new Array(generator.length + 1).fill(0);
    for (let index = 0; index < generator.length; index += 1) {
      next[index] ^= generator[index];
      next[index + 1] ^= gfMultiply(generator[index], gfExp[degree]);
    }
    generator = next;
  }

  const makeEcc = block => {
    const remainder = new Array(eccPerBlock).fill(0);
    for (const value of block) {
      const factor = value ^ remainder[0];
      remainder.shift();
      remainder.push(0);
      for (let index = 0; index < eccPerBlock; index += 1) {
        remainder[index] ^= gfMultiply(generator[index + 1], factor);
      }
    }
    return remainder;
  };

  const dataBlocks = [];
  const eccBlocks = [];
  for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
    const block = data.slice(
      blockIndex * dataPerBlock,
      (blockIndex + 1) * dataPerBlock
    );
    dataBlocks.push(block);
    eccBlocks.push(makeEcc(block));
  }

  const codewords = [];
  for (let index = 0; index < dataPerBlock; index += 1) {
    for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
      codewords.push(dataBlocks[blockIndex][index]);
    }
  }
  for (let index = 0; index < eccPerBlock; index += 1) {
    for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
      codewords.push(eccBlocks[blockIndex][index]);
    }
  }

  const stream = [];
  for (const value of codewords) pushBits(stream, value, 8);
  for (let index = 0; index < 7; index += 1) stream.push(0);

  const modules = Array.from({length: size}, () => Array(size).fill(false));
  const functionModules = Array.from({length: size}, () => Array(size).fill(false));
  const setFunctionModule = (row, column, dark) => {
    if (row < 0 || column < 0 || row >= size || column >= size) return;
    modules[row][column] = Boolean(dark);
    functionModules[row][column] = true;
  };

  const drawFinder = (top, left) => {
    for (let rowOffset = -1; rowOffset <= 7; rowOffset += 1) {
      for (let columnOffset = -1; columnOffset <= 7; columnOffset += 1) {
        const inside = columnOffset >= 0 && columnOffset <= 6 && rowOffset >= 0 && rowOffset <= 6;
        const dark = inside && (
          columnOffset === 0 || columnOffset === 6 ||
          rowOffset === 0 || rowOffset === 6 ||
          (columnOffset >= 2 && columnOffset <= 4 && rowOffset >= 2 && rowOffset <= 4)
        );
        setFunctionModule(top + rowOffset, left + columnOffset, dark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let index = 8; index < size - 8; index += 1) {
    setFunctionModule(6, index, index % 2 === 0);
    setFunctionModule(index, 6, index % 2 === 0);
  }

  for (let rowOffset = -2; rowOffset <= 2; rowOffset += 1) {
    for (let columnOffset = -2; columnOffset <= 2; columnOffset += 1) {
      setFunctionModule(
        34 + rowOffset,
        34 + columnOffset,
        Math.max(Math.abs(columnOffset), Math.abs(rowOffset)) !== 1
      );
    }
  }

  const drawFormatBits = mask => {
    const formatData = (1 << 3) | mask;
    let remainder = formatData;
    for (let index = 0; index < 10; index += 1) {
      remainder = (remainder << 1) ^ (((remainder >>> 9) & 1) ? 0x537 : 0);
    }
    const format = ((formatData << 10) | remainder) ^ 0x5412;
    const formatBit = index => ((format >>> index) & 1) !== 0;

    for (let index = 0; index <= 5; index += 1) setFunctionModule(index, 8, formatBit(index));
    setFunctionModule(7, 8, formatBit(6));
    setFunctionModule(8, 8, formatBit(7));
    setFunctionModule(8, 7, formatBit(8));
    for (let index = 9; index < 15; index += 1) setFunctionModule(8, 14 - index, formatBit(index));
    for (let index = 0; index < 8; index += 1) setFunctionModule(8, size - 1 - index, formatBit(index));
    for (let index = 8; index < 15; index += 1) setFunctionModule(size - 15 + index, 8, formatBit(index));
    setFunctionModule(size - 8, 8, true);
  };

  drawFormatBits(0);

  let streamIndex = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right -= 1;
    for (let index = 0; index < size; index += 1) {
      const row = upward ? size - 1 - index : index;
      for (let pairOffset = 0; pairOffset < 2; pairOffset += 1) {
        const column = right - pairOffset;
        if (functionModules[row][column]) continue;
        modules[row][column] = streamIndex < stream.length
          ? stream[streamIndex] !== 0
          : false;
        streamIndex += 1;
      }
    }
    upward = !upward;
  }

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      if (!functionModules[row][column] && ((row + column) & 1) === 0) {
        modules[row][column] = !modules[row][column];
      }
    }
  }

  drawFormatBits(0);
  return modules;
}

function drawProfileQr(canvas, text) {
  const matrix = createProfileQrMatrix(text);
  const quietZone = 4;
  const pixelsPerModule = 8;
  const totalModules = matrix.length + quietZone * 2;
  canvas.width = totalModules * pixelsPerModule;
  canvas.height = totalModules * pixelsPerModule;

  const context = canvas.getContext("2d", {alpha: false});
  context.imageSmoothingEnabled = false;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#000000";

  for (let row = 0; row < matrix.length; row += 1) {
    for (let column = 0; column < matrix.length; column += 1) {
      if (!matrix[row][column]) continue;
      context.fillRect(
        (column + quietZone) * pixelsPerModule,
        (row + quietZone) * pixelsPerModule,
        pixelsPerModule,
        pixelsPerModule
      );
    }
  }
}

const profileQrStyle = document.createElement("style");
profileQrStyle.textContent = `
  .profile-delivery-actions {
    flex: 0 0 100%;
    width: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }
  .profile-delivery-actions.hidden { display: none !important; }
  .profile-delivery-actions > .button-link { width: 100%; min-width: 0; }
  .profile-link-row {
    grid-column: 1 / -1;
    order: 1;
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: stretch;
    gap: 8px;
  }
  .profile-link-field {
    position: relative;
    grid-column: 1 / -1;
    min-width: 0;
  }
  .profile-link-row input {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    height: 50px;
    padding: 0 54px 0 10px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--code-background);
    color: var(--text);
    font: inherit;
    font-size: 16px;
  }
  #profileCopyLinkButton {
    position: absolute;
    top: 50%;
    right: 5px;
    transform: translateY(-50%);
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--text);
    cursor: pointer;
  }
  #profileCopyLinkButton:hover { background: rgba(100, 110, 125, .12); }
  #profileCopyLinkButton:focus-visible { outline: 2px solid var(--text); outline-offset: -2px; }
  #profileCopyLinkButton:disabled { opacity: .5; cursor: default; }
  #profileCopyLinkButton svg { display: block; width: 22px; height: 22px; }
  .profile-link-buttons { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .profile-link-buttons > #shareProfileButton { grid-column: 1; }
  .profile-link-buttons > #profileQrButton { grid-column: 2; }
  #profileDeliveryActions .profile-link-buttons > button {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    max-width: none;
    min-height: 50px;
    height: 100%;
    margin: 0;
    padding: 10px 8px;
    white-space: normal;
    overflow-wrap: anywhere;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .profile-link-status {
    position: absolute;
    z-index: 1;
    right: 0;
    bottom: calc(100% + 6px);
    max-width: min(320px, 100%);
    box-sizing: border-box;
    margin: 0;
    padding: 7px 10px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--code-background);
    color: var(--text);
    font-size: 13px;
    line-height: 1.4;
    box-shadow: 0 2px 10px rgba(0, 0, 0, .12);
  }
  .profile-link-status:empty { display: none; }
  .profile-qr-panel {
    order: 3;
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 18px;
    border: 1px solid var(--border);
    border-radius: 14px;
    background: var(--code-background);
  }
  .profile-qr-panel.hidden { display: none !important; }
  .profile-qr-canvas {
    display: block;
    width: min(260px, 100%);
    height: auto;
    border-radius: 10px;
    background: #ffffff;
    image-rendering: pixelated;
  }
  .profile-qr-caption {
    max-width: 380px;
    margin: 0;
    color: var(--secondary);
    font-size: 14px;
    line-height: 1.45;
    text-align: center;
  }
  .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: stretch;
    }
    .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) #profileDeliveryActions {
      display: contents;
    }
    .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) #installProfileButton {
      grid-column: 1;
      grid-row: 1;
    }
    .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) #rotatePasswordButton {
      grid-column: 2;
      grid-row: 1;
      width: 100%;
    }
    .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) .profile-link-row {
      grid-column: 1 / -1;
      grid-row: 2;
    }
    .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) .profile-qr-panel {
      grid-column: 1 / -1;
      grid-row: 3;
    }
    .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) #rotatePasswordNote {
      grid-column: 1 / -1;
    }
  @media (max-width: 620px) {
    .profile-delivery-actions { grid-template-columns: minmax(0, 1fr); }
    .profile-qr-panel { grid-column: 1; }
    .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) #installProfileButton,
    .vpn-profile-actions:has(#profileDeliveryActions:not(.hidden)) #rotatePasswordButton {
      min-height: 56px;
      padding: 8px 6px;
      line-height: 1.2;
    }
  }
`;
document.head.appendChild(profileQrStyle);

const profileQrButton = document.createElement("button");
profileQrButton.id = "profileQrButton";
profileQrButton.className = "button-link secondary";
profileQrButton.type = "button";
profileQrButton.setAttribute("aria-expanded", "false");
profileQrButton.textContent = profileQrText("button");

const profileQrPanel = document.createElement("div");
profileQrPanel.id = "profileQrPanel";
profileQrPanel.className = "profile-qr-panel hidden";

const profileQrCanvas = document.createElement("canvas");
profileQrCanvas.className = "profile-qr-canvas";
profileQrCanvas.setAttribute("role", "img");
profileQrCanvas.setAttribute("aria-label", "QR code");

const profileQrCaption = document.createElement("p");
profileQrCaption.className = "profile-qr-caption";
profileQrCaption.textContent = profileQrText("caption");

profileQrPanel.append(profileQrCanvas, profileQrCaption);
profileDeliveryActions.append(profileQrButton, profileQrPanel);

const profileLinkRow = document.createElement("div");
profileLinkRow.className = "profile-link-row";
const profileLinkInput = document.createElement("input");
profileLinkInput.id = "profileInstallLink";
profileLinkInput.type = "text";
profileLinkInput.readOnly = true;
profileLinkInput.setAttribute("aria-label", profileQrText("link"));
profileLinkInput.autocomplete = "off";
profileLinkInput.spellcheck = false;
const profileCopyLinkButton = document.createElement("button");
profileCopyLinkButton.id = "profileCopyLinkButton";
profileCopyLinkButton.type = "button";
profileCopyLinkButton.setAttribute("aria-label", profileQrText("copy"));
profileCopyLinkButton.title = profileQrText("copy");
profileCopyLinkButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
const profileLinkStatus = document.createElement("p");
profileLinkStatus.className = "profile-link-status";
profileLinkStatus.setAttribute("role", "status");
profileLinkStatus.setAttribute("aria-live", "polite");
const profileLinkButtons = document.createElement("div");
profileLinkButtons.className = "profile-link-buttons";
profileLinkButtons.append(shareProfileButton, profileQrButton);
const profileLinkField = document.createElement("div");
profileLinkField.className = "profile-link-field";
profileLinkField.append(profileLinkInput, profileCopyLinkButton, profileLinkStatus);
profileLinkRow.append(profileLinkField, profileLinkButtons);
profileDeliveryActions.append(profileLinkRow);

let profileLinkStatusTimer;
profileCopyLinkButton.addEventListener("click", async () => {
  const url = profileLinkInput.value;
  if (!url) return;
  let copied = false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      copied = true;
    }
  } catch {}
  if (profileLinkInput.value !== url) return;
  if (!copied) {
    profileLinkInput.focus();
    profileLinkInput.select();
    profileLinkInput.setSelectionRange(0, url.length);
    try { copied = document.execCommand("copy"); } catch {}
  }
  profileLinkStatus.textContent = profileQrText(copied ? "copied" : "copyFailed");
  clearTimeout(profileLinkStatusTimer);
  if (copied) profileLinkStatusTimer = setTimeout(() => { profileLinkStatus.textContent = ""; }, 2500);
});

const setInstallLinkWithoutQr = setInstallLink;
setInstallLink = function setInstallLinkWithQr(profileUrl) {
  setInstallLinkWithoutQr(profileUrl);
  prepareProfileShareFile(profileUrl);
  profileQrUrl = profileUrl ? String(profileUrl) : "";
  profileLinkInput.value = profileQrUrl;
  profileCopyLinkButton.disabled = !profileQrUrl;
  clearTimeout(profileLinkStatusTimer);
  profileLinkStatus.textContent = "";
  profileQrPanel.classList.add("hidden");
  profileQrButton.setAttribute("aria-expanded", "false");
  profileQrCanvas.width = 0;
  profileQrCanvas.height = 0;
};

profileQrButton.addEventListener("click", () => {
  if (!profileQrUrl) return;

  const willOpen = profileQrPanel.classList.contains("hidden");
  if (!willOpen) {
    profileQrPanel.classList.add("hidden");
    profileQrButton.setAttribute("aria-expanded", "false");
    return;
  }

  try {
    drawProfileQr(profileQrCanvas, profileQrUrl);
    profileQrCaption.textContent = profileQrText("caption");
    profileQrPanel.classList.remove("hidden");
    profileQrButton.setAttribute("aria-expanded", "true");
  } catch {
    vpnMessage.textContent = profileQrText("error");
    vpnMessage.className = "message error";
  }
});

// Keep installation instructions beside the controls that create and share the profile.
(() => {
  const copy = {"en":{"title":"How to install on iPhone / iPad","intro":"IKEv2 uses the built-in iPhone / iPad VPN. No additional app is required.","steps":["Open this link in Safari on the iPhone or iPad that will use VPN. From a messenger, choose Open in Safari.","Tap Install profile on this page, then Allow when Safari asks to download the configuration profile.","Open Settings → Profile Downloaded. If it is not shown, open General → VPN & Device Management and select the downloaded TOLF profile.","Tap Install, enter your device unlock passcode, confirm installation and tap Done. This is the iPhone or iPad passcode, not a VPN password.","Open Settings → General → VPN & Device Management → VPN. Select the installed TOLF connection and switch it on.","Wait for Connected, then open Safari and check that websites load."],"note":"Install the downloaded profile within 8 minutes, otherwise download it again. The server settings and VPN password are already included in this profile.","mac":"On a Mac, download the profile, then open System Settings → General → Device Management, select the downloaded profile and follow the installation prompts."},"ru":{"title":"Как установить на iPhone / iPad","intro":"Для IKEv2 используется встроенный VPN iPhone / iPad. Отдельное приложение не требуется.","steps":["Откройте эту ссылку в Safari на iPhone или iPad, где нужен VPN. Если ссылка открылась в мессенджере, выберите «Открыть в Safari».","Нажмите «Установить профиль» на этой странице, затем «Разрешить», когда Safari предложит загрузить профиль конфигурации.","Откройте «Настройки» → «Профиль загружен». Если такого пункта нет, откройте «Основные» → «VPN и управление устройством» и выберите загруженный профиль TOLF.","Нажмите «Установить», введите код разблокировки устройства, подтвердите установку и нажмите «Готово». Это код iPhone или iPad, а не пароль VPN.","Откройте «Настройки» → «Основные» → «VPN и управление устройством» → «VPN». Выберите установленное подключение TOLF и включите его.","Дождитесь состояния «Подключено», затем откройте Safari и проверьте загрузку сайтов."],"note":"Установите загруженный профиль в течение 8 минут, иначе скачайте его повторно. Настройки сервера и пароль VPN уже включены в этот профиль.","mac":"На Mac скачайте профиль, затем откройте «Системные настройки» → «Основные» → «Управление устройством», выберите загруженный профиль и следуйте указаниям установки."},"lv":{"title":"Kā instalēt iPhone / iPad","intro":"IKEv2 izmanto iPhone / iPad iebūvēto VPN. Atsevišķa lietotne nav vajadzīga.","steps":["Atveriet šo saiti pārlūkprogrammā Safari tajā iPhone vai iPad, kurā vajadzīgs VPN. Ja saite atvērta ziņapmaiņas lietotnē, izvēlieties atvēršanu Safari.","Šajā lapā nospiediet «Instalēt profilu», pēc tam atļaujiet konfigurācijas profila lejupielādi.","Atveriet Iestatījumi → Profils lejupielādēts. Ja šī punkta nav, atveriet Vispārīgi → VPN un ierīču pārvaldība un izvēlieties lejupielādēto TOLF profilu.","Nospiediet «Instalēt», ievadiet ierīces atbloķēšanas kodu, apstipriniet instalēšanu un nospiediet «Gatavs». Tas ir iPhone vai iPad kods, nevis VPN parole.","Atveriet Iestatījumi → Vispārīgi → VPN un ierīču pārvaldība → VPN. Izvēlieties instalēto TOLF savienojumu un ieslēdziet to.","Sagaidiet savienojuma izveidi, pēc tam atveriet Safari un pārbaudiet, vai vietnes ielādējas."],"note":"Instalējiet lejupielādēto profilu 8 minūšu laikā; pretējā gadījumā lejupielādējiet to vēlreiz. Servera iestatījumi un VPN parole jau ir iekļauti šajā profilā.","mac":"Mac datorā lejupielādējiet profilu, pēc tam atveriet sistēmas iestatījumus → Vispārīgi → Ierīču pārvaldība, izvēlieties lejupielādēto profilu un izpildiet instalēšanas norādījumus."}};
  const host = document.getElementById("profileDeliveryActions");
  if (!host) return;
  const help = document.createElement("details");
  help.id = "ikev2InstallHelp";
  help.className = "profile-settings";
  const summary = document.createElement("summary");
  const body = document.createElement("div");
  body.className = "ikev2-install-help-body";
  help.append(summary, body);
  host.insertBefore(help, host.querySelector(".profile-link-row"));
  const style = document.createElement("style");
  style.textContent = `
    #ikev2InstallHelp{grid-column:1 / -1;grid-row:2;order:0;box-sizing:border-box;min-width:0;width:100%;margin:0;border:0;border-radius:0;background:transparent;color:var(--text,#1d1d1f);overflow-wrap:anywhere}
    #ikev2InstallHelp[hidden]{display:none!important}
    #ikev2InstallHelp summary:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:2px}
    .ikev2-install-help-body{padding:10px 0 0;font-size:14px;line-height:1.55}
    .ikev2-install-help-body p{margin:0 0 14px}.ikev2-install-help-body ol{padding-left:24px;margin:0 0 14px}.ikev2-install-help-body li{margin:10px 0}
    .vpn-profile-actions:has(#ikev2InstallHelp:not([hidden])) .profile-link-row{grid-row:3}
    .vpn-profile-actions:has(#ikev2InstallHelp:not([hidden])) .profile-qr-panel{grid-row:4}
  `;
  document.head.append(style);
  function renderHelp() {
    help.hidden = typeof currentPlatform !== "undefined" && currentPlatform !== "ios";
    const language = document.documentElement.lang || "en";
    if (help.dataset.language === language) return;
    help.dataset.language = language;
    const c = copy[language] || copy.en;
    summary.textContent = c.title;
    body.replaceChildren();
    const intro = document.createElement("p");intro.textContent=c.intro;
    const list = document.createElement("ol");
    for (const text of c.steps) {const li=document.createElement("li");li.textContent=text;list.append(li);}
    const note = document.createElement("p");note.textContent=c.note;
    const fullGuide=document.createElement("p");
    const guideLink=document.createElement("a");
    guideLink.href="/"+(["ru","en","lv"].includes(language)?language:"en")+"/guides/iphone-ikev2.html";
    guideLink.textContent={ru:"Открыть публичную инструкцию",en:"Open the public guide",lv:"Atvērt publisko instrukciju"}[language]||"Open the public guide";
    fullGuide.append(guideLink);
    body.append(intro,list,note,fullGuide);
  }
  window.addEventListener("vpnplatformchange",renderHelp);
  new MutationObserver(renderHelp).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  renderHelp();
})();

new MutationObserver(() => {
  profileLinkInput.setAttribute("aria-label", profileQrText("link"));
  profileCopyLinkButton.setAttribute("aria-label", profileQrText("copy"));
  profileCopyLinkButton.title = profileQrText("copy");
  clearTimeout(profileLinkStatusTimer);
  profileLinkStatus.textContent = "";
  profileQrButton.textContent = profileQrText("button");
  profileQrCaption.textContent = profileQrText("caption");
}).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});

let finishVpnOperation;
function setVpnBusy(value,kind) {
  if(!value){finishVpnOperation?.();finishVpnOperation=null;}
  else if(kind&&!finishVpnOperation)finishVpnOperation=window.tolfProgress?.(kind);
  vpnBusy = value;
  for (const id of ["platformIos", "platformAndroid", "platformWindows"]) document.getElementById(id).disabled = value;
  for (const button of [createVpnButton, generateProfileButton, rotatePasswordButton,
    deleteVpnButton, signOutButton, redeemPromoButton]) {
    button.disabled = value;
  }
  updateServerAvailability();
  if (localIdInput) localIdInput.disabled = value;
  if (typeof setProfileSettingsBusy === "function") {
    setProfileSettingsBusy(value);
  }
}

async function issueIkeProfile(action, selection) {
  const {localIds, ...single} = selection;
  if (!localIds) {
    if (single.platform==="android" && action==="profile") {
      const params=await window.tolfIkeDevice?.prepare()||{};
      if(params.deviceRequest){
        try{
          const issued=await apiRequest("/vpn/ikev2-all",{method:"POST",timeoutMs:120000,body:JSON.stringify({...single,...params})});
          if(issued.deviceId)window.tolfIkeDevice.refresh(issued);
          return issued;
        }catch(err){
          if(err.status===409)throw Error(window.tolfIkeDevice.conflict());
          throw err;
        }
      }
    }
    return apiRequest("/vpn/"+action,{method:"POST",timeoutMs:70000,body:JSON.stringify(single)});
  }
  if(single.platform==="android"&&action==="rotate")throw Error(({ru:"Для замены управляемого комплекта отзовите его и создайте новый.",lv:"Lai nomainītu pārvaldīto komplektu, atsauciet to un izveidojiet jaunu."})[document.documentElement.lang]||"Revoke the managed bundle and issue a new one to replace it.");
  const params=action==="rotate"?{}:await window.tolfIkeDevice?.prepare()||{};
  let result = {};
  if (action !== "profile") {
    result = await apiRequest("/vpn/"+action,{method:"POST",timeoutMs:70000,body:JSON.stringify(single)});
    if (result.vpn) showVpn(result.vpn);
  }
  let combined;
  try{
    combined=await apiRequest("/vpn/ikev2-all",{method:"POST",timeoutMs:120000,body:JSON.stringify({...selection,...params})});
  }catch(err){
    if(params.deviceRequest && err.status===409)throw Error(window.tolfIkeDevice.conflict());
    throw err;
  }
  if(combined.deviceId)window.tolfIkeDevice.refresh(combined);
  return {...result, ...combined};
}

createVpnButton.addEventListener("click", async () => {
  if (vpnBusy) return;
  try {

    const selection = getProfileSelection();

    if (!selection) {
      throw new Error("Profile selection is invalid");
    }

    const { server } = selection;

    setVpnBusy(true,'access');
    vpnMessage.textContent = t("creatingVpn");
    vpnMessage.className = "message";

    const data = await issueIkeProfile("create", selection);

    showVpn({ ...data.vpn, server: data.vpn?.server || server });
    setInstallLink(data.profileUrls?null:data.profileUrl);

    vpnMessage.textContent = t("vpnAccessCreated");
    vpnMessage.className = "message success";
  } catch (error) {
    vpnMessage.textContent = error?.message || "Request failed";
    vpnMessage.className = "message error";
  } finally {
    setVpnBusy(false);
  }
});

generateProfileButton.addEventListener("click", async () => {
  if (vpnBusy) return;
  const selection = getProfileSelection();
  if (!selection) return;
  setVpnBusy(true,'file');
  setInstallLink(null);
  vpnMessage.textContent = t("generatingInstall");
  vpnMessage.className = "message";
  try {
    const data = await issueIkeProfile("profile", selection);
    if (!data.profileUrl&&!data.profileUrls) throw new Error(t("installLinkNotReturned"));
    setInstallLink(data.profileUrls?null:data.profileUrl);
    vpnMessage.textContent = t("installLinkReady");
    vpnMessage.className = "message success";
  } catch (error) {
    vpnMessage.textContent = error.message;
    vpnMessage.className = "message error";
  } finally {
    setVpnBusy(false);
  }
});

shareProfileButton.addEventListener("click", async () => {
  const profileUrl = shareProfileButton.dataset.profileUrl;
  if (!profileUrl) return;

  try {
    let file = profileShareFile;
    if (!file) {
      shareProfileButton.disabled = true;
      if (!profileShareRequest) prepareProfileShareFile(profileUrl);
      file = await profileShareRequest;
      if (shareProfileButton.dataset.profileUrl !== profileUrl) return;
      // Safari requires a fresh tap if downloading used up user activation.
      if (navigator.userActivation && !navigator.userActivation.isActive &&
          typeof navigator.share === "function" &&
          navigator.canShare?.({ files: [file] })) {
        const copy = {
          ru: "Файл готов. Нажмите «Поделиться» ещё раз и выберите «Сохранить в Файлы».",
          lv: "Fails ir gatavs. Vēlreiz nospiediet Kopīgot un izvēlieties Saglabāt failos.",
          en: "File ready. Tap Share again, then choose Save to Files."
        };
        vpnMessage.textContent = copy[currentLanguage] || copy.en;
        vpnMessage.className = "message success";
        return;
      }
    }

    if (typeof navigator.share === "function" &&
        navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return;
    }

    downloadProfileShareFile(file);
  } catch (error) {
    if (error?.name === "AbortError") return;
    profileShareRequest = null;
    vpnMessage.textContent = t("profileShareFailed");
    vpnMessage.className = "message error";
  } finally {
    shareProfileButton.disabled = false;
  }
});

rotatePasswordButton.addEventListener("click", async () => {
  if (vpnBusy) return;
  const selection = getProfileSelection();
  if (!selection) return;
  if (!confirmLocalized("changeVpnConfirmTitle", "changeVpnConfirmBody")) return;
  setVpnBusy(true,'settings');
  setInstallLink(null);
  vpnMessage.textContent = t("changingVpnPassword");
  vpnMessage.className = "message";
  try {
    const data = await issueIkeProfile("rotate", selection);
    if (!data.profileUrl) throw new Error(t("newProfileNotReturned"));
    setInstallLink(data.profileUrls?null:data.profileUrl);
    vpnMessage.textContent = t("vpnPasswordChanged");
    vpnMessage.className = "message success";
  } catch (error) {
    vpnMessage.textContent = error.message;
    vpnMessage.className = "message error";
  } finally {
    setVpnBusy(false);
  }
});

function confirmVpnDeletion() {
  return new Promise(resolve => {
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-labelledby", "vpnDeleteTitle");
    dialog.setAttribute("aria-describedby", "vpnDeleteDescription");
    dialog.style.cssText = "box-sizing:border-box;width:calc(100% - 32px);max-width:420px;padding:24px;border:1px solid var(--border);border-radius:16px;background:var(--card);color:var(--text)";
    const title = document.createElement("h2");
    title.id = "vpnDeleteTitle";
    title.textContent = t("deleteVpnConfirmTitle");
    title.style.cssText = "margin:0 0 12px;font-size:20px";
    const description = document.createElement("p");
    description.id = "vpnDeleteDescription";
    description.textContent = t("deleteVpnConfirmBody");
    description.style.cssText = "line-height:1.5;margin:0 0 20px";
    const actions = document.createElement("div");
    actions.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:12px";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "secondary";
    cancel.textContent = t("cancelButton");
    cancel.autofocus = true;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger";
    remove.textContent = {en:"Delete",ru:"Удалить",lv:"Dzēst"}[currentLanguage] || "Delete";
    cancel.addEventListener("click", () => dialog.close("cancel"));
    remove.addEventListener("click", () => dialog.close("delete"));
    dialog.addEventListener("close", () => {
      const confirmed = dialog.returnValue === "delete";
      dialog.remove();
      resolve(confirmed);
    }, {once:true});
    actions.append(cancel, remove);
    dialog.append(title, description, actions);
    document.body.appendChild(dialog);
    dialog.showModal();
  });
}

deleteVpnButton.addEventListener("click", async () => {
  if (vpnBusy) return;
  if (!await confirmVpnDeletion()) return;
  if (vpnBusy) return;
  setVpnBusy(true,'revoke');
  setInstallLink(null);
  vpnMessage.textContent = t("deletingVpn");
  vpnMessage.className = "message";
  try {
    const data = await apiRequest("/vpn/delete", {
      timeoutMs:70000,method: "POST", body: "{}"
    });
    showVpn(data.vpn);
    vpnMessage.textContent = t("vpnDeleted");
    vpnMessage.className = "message success";
  } catch (error) {
    vpnMessage.textContent = error.message;
    vpnMessage.className = "message error";
  } finally {
    setVpnBusy(false);
  }
});
