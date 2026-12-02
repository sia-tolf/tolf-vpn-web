function getSelectedServerKey() {
  if (window.getVpnTransport?.() === 'anyconnect') {
    return window.ocAccess?.ingress?.().id || 'moscow';
  }
  const selected =
    document.querySelector('input[name="vpnServer"]:checked');

  return allowedServers.includes(selected?.value)
    ? selected.value
    : "riga";
}

function updateSelectedServerAddress() {
  const server = SERVERS[getSelectedServerKey()];
  selectedServerAddress.textContent = server?.host || "";
  renderLocalIdSettings();

  if (typeof renderConnectionTestTarget === "function") {
    renderConnectionTestTarget();
  }
}

function getSelectedLocalId() {
  const server = getSelectedServerKey();

  return (
    (localIdValues[server] || "")
      .trim()
      .toLowerCase() ||
    LOCAL_ID_DEFAULTS[server]
  );
}

function renderLocalIdSettings() {
  if (typeof updateProfileNameDefault === "function") updateProfileNameDefault();
  if (!localIdInput) {
    return;
  }

  const server = getSelectedServerKey();
  const options = LOCAL_ID_OPTIONS[server];
  const localId = getSelectedLocalId();

  const values = Object.keys(options)
    .map(value => value || t("localIdEmpty"))
    .join(", ");

  const known = Object.hasOwn(options, localId);

  localIdInput.value =
    localIdValues[server] || "";

  localIdInput.placeholder = ["us", "spb"].includes(server) ? "auto" : t(
    server === "riga"
      ? "localIdDefaultRiga"
      : "localIdDefaultMoscow"
  );

  localIdInput.disabled = vpnBusy;

  localIdChoices.textContent =
    t("localIdChoices", { values });

  localIdRoutingHint.textContent = known
    ? t(options[localId])
    : t("localIdUnsupported", { values });

  localIdRoutingHint.className = known
    ? "local-id-routing"
    : "local-id-routing error";

  localIdInput.setAttribute(
    "aria-invalid",
    String(!known)
  );
}

function getProfileSelection() {
  if (window.tolfManualEntry && !window.tolfManualEntry.ensure()) return null;
  if (currentPlatform === "windows") return null;
  const bundle = window.tolfIkeBundle?.selected();
  const server = bundle ? "riga" : getSelectedServerKey();
  const localId = bundle ? window.tolfIkeBundle.modes().riga : getSelectedLocalId();

  if (!Object.hasOwn(LOCAL_ID_OPTIONS[server], localId)) {
    renderLocalIdSettings();
    profileSettings.open = true;
    localIdInput.focus();
    return null;
  }

  const settings = typeof getProfileSettingsSelection === "function"
    ? getProfileSettingsSelection()
    : {};

  if (!settings) {
    return null;
  }

  return {
    server,
    localId,
    platform: currentPlatform,
    language: currentLanguage,
    ...settings,
    ...(bundle ? {localIds:window.tolfIkeBundle.modes(), profileName:"", onDemandEnabled:false, onDemandRules:[]} : {})
  };
}

localIdInput?.addEventListener("input", () => {
  localIdValues[getSelectedServerKey()] =
    localIdInput.value;

  setInstallLink(null);
  vpnMessage.textContent = "";
  vpnMessage.className = "message";

  renderLocalIdSettings();
});

function showConfiguredServer(vpn) {
  const serverKey = getSelectedServerKey();
  const server = SERVERS[serverKey];

  vpnServerName.textContent = t(server.nameKey);
  vpnServerHost.textContent = server.host;
  serverRow.classList.remove("hidden");
}

for (const input of serverInputs) {
  input.addEventListener("change", () => {
    setInstallLink(null);
    vpnMessage.textContent = "";
    vpnMessage.className = "message";

    updateSelectedServerAddress();

    if (lastVpnState) {
      renderVpnState(lastVpnState);
    }
  });
}

let signedOutRecoveryDetails = null;

function showSignedOutRecoveryCode(recoveryCode, details = {}) {
  closeRegistrationPanel();
  signedOutRecoveryDetails = details;
  signedOutRecoveryCode.textContent = recoveryCode;
  signedOutRecoveryBox.classList.remove("hidden");
  signedOutMainActions.classList.add("hidden");
  recoverPanel.classList.add("hidden");
}

function hideSignedOutRecoveryCode() {
  signedOutRecoveryDetails = null;
  signedOutRecoveryCode.textContent = "";
  signedOutRecoveryBox.classList.add("hidden");
  signedOutMainActions.classList.remove("hidden");
}

function showAccountRecoveryCode(recoveryCode) {
  accountRecoveryCode.textContent = recoveryCode;
  accountRecoveryBox.classList.remove("hidden");
}

function hideAccountRecoveryCode() {
  accountRecoveryCode.textContent = "";
  accountRecoveryBox.classList.add("hidden");
}

function profileDownloadUrl(profileUrl) {
  try {
    const url = new URL(profileUrl, window.location.href);
    const directFile = /\.(?:mobileconfig|sswan)$/i.test(url.pathname);

    if (url.hostname === "install-ru.tolf.is" &&
        ["/cgi-bin/profile", "/cgi-bin/mobileconfig"].includes(url.pathname)) {
      url.pathname = "/cgi-bin/mobileconfig";
    } else if (!directFile && !url.pathname.endsWith("/download")) {
      url.pathname = `${url.pathname.replace(/\/$/, "")}/download`;
    }

    return url.toString();
  } catch {
    return profileUrl;
  }
}

function setInstallLink(profileUrl) {
  if (profileUrl) {
    installProfileButton.href = profileUrl;
    shareProfileButton.dataset.profileUrl = profileDownloadUrl(profileUrl);
    profileDeliveryActions.classList.remove("hidden");
    generateProfileButton.classList.add("hidden");
  } else {
    installProfileButton.href = "#";
    delete shareProfileButton.dataset.profileUrl;
    profileDeliveryActions.classList.add("hidden");

    if (lastVpnState?.configured) {
      generateProfileButton.classList.remove("hidden");
    }
  }
}

function showSignedOut() {
  window.tolfAccountState = null;
  if (typeof CustomEvent === 'function') window.dispatchEvent?.(new CustomEvent('tolf:account-state', {detail:null}));
  window.setAnyConnectAccount?.(null);
  if (typeof setRoutingAccount === "function") setRoutingAccount(null);
  closeRegistrationPanel();
  if (typeof updateInvitationAccount === "function") updateInvitationAccount(null);
  if (typeof clearWindowsDevices === "function") clearWindowsDevices();
  loadingCard.classList.add("hidden");
  vpnCard.classList.add("hidden");
  signedOutCard.classList.remove("hidden");

  setInstallLink(null);

  lastVpnState = null;

  promoInput.value = "";
  promoMessage.textContent = "";
  promoMessage.className = "promo-message";

  applyServerAccess({
    allowedServers: ["riga", "moscow"],
    promoRedeemed: false,
    promoPending: false
  });

  localIdValues = {
    us: "",
    riga: "",
    moscow: ""
  };

  if (profileSettings) {
    profileSettings.open = false;
  }

  if (typeof resetProfileSettings === "function") {
    resetProfileSettings();
  }

  renderLocalIdSettings();
}

function renderVpnState(vpn) {
  lastVpnState = vpn;
  updateSelectedServerAddress();

  if (vpn.configured) {

    serverSection.classList.remove("hidden");
    showConfiguredServer(vpn);

    const username = vpn.username || "";

    vpnUsername.textContent = username;

    vpnUsername.title = username;

    usernameRow.classList.remove("hidden");
    createVpnButton.classList.add("hidden");
    generateProfileButton.classList.remove("hidden");
    rotatePasswordButton.classList.remove("hidden");
    rotatePasswordNote.classList.remove("hidden");
    deleteSection.classList.remove("hidden");
  } else {

    serverRow.classList.add("hidden");
    vpnServerName.textContent = "";
    vpnServerHost.textContent = "";

    serverSection.classList.remove("hidden");

    vpnUsername.textContent = "";
    vpnUsername.title = "";
    usernameRow.classList.add("hidden");

    generateProfileButton.classList.add("hidden");
    rotatePasswordButton.classList.add("hidden");
    rotatePasswordNote.classList.add("hidden");
    deleteSection.classList.add("hidden");
    createVpnButton.classList.remove("hidden");
  }
  if (typeof window.renderVpnProtocol === "function") window.renderVpnProtocol();
}

function showVpn(vpn) {
  closeRegistrationPanel();
  loadingCard.classList.add("hidden");
  signedOutCard.classList.add("hidden");
  vpnCard.classList.remove("hidden");

  setInstallLink(null);

  vpnMessage.textContent = "";
  vpnMessage.className = "message";

  renderVpnState(vpn);
  if (typeof setRoutingAccount === "function") {
    setRoutingAccount(vpn.configured ? vpn.username : null);
  }
  renderPlatform();
  if (currentPlatform === "windows" && typeof loadWindowsDevices === "function") loadWindowsDevices();
  if (typeof CustomEvent === 'function') window.dispatchEvent?.(new CustomEvent('tolf:vpn-state', {detail:vpn}));
}

