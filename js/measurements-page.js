// This page owns its selection; it never changes a VPN profile or connection.
const serverInputs = [];
const connectionTestButton = document.getElementById("connectionTestButton");
const connectionTestTitle = document.getElementById("connectionTestTitle");
const connectionTestStatus = document.getElementById("connectionTestStatus");
const connectionTestLatency = document.getElementById("connectionTestLatency");
const connectionTestJitter = document.getElementById("connectionTestJitter");
const connectionTestDownload = document.getElementById("connectionTestDownload");
const connectionTestUpload = document.getElementById("connectionTestUpload");
function t(key, replacements = {}) {
  let value = I18N[currentLanguage]?.[key] ?? I18N.en[key] ?? key;
  for (const [name, replacement] of Object.entries(replacements)) value = value.replaceAll("{" + name + "}", replacement);
  return value;
}
(() => {
  const server = document.getElementById("measurementServer");
  const cancel = document.getElementById("measurementCancel");
  const url = new URL(location.href);
  server.value = "";
  url.searchParams.delete("server"); url.searchParams.delete("mode");
  history.replaceState(null, "", url.pathname + url.search + url.hash);
  let busy = false;
  let recommendationRequest = 0;
  let manuallySelected = false;
  const hasServer = () => Object.hasOwn(MEASUREMENT_TARGETS, server.value);
  window.canStartConnectionMeasurement = () => !busy && hasServer();
  window.updateMeasurementControls = running => {
    busy = running;
    server.disabled = running;
    cancel.hidden = !running;
    connectionTestButton.disabled = !window.canStartConnectionMeasurement();
  };
  function render() {
    document.documentElement.lang = currentLanguage;
    document.title = t("connectionCheckTitle") + " — TOLF";
    for (const element of document.querySelectorAll("[data-i18n]")) element.textContent = t(element.dataset.i18n);
    for (const button of document.querySelectorAll("[data-language]")) {
      const active = button.dataset.language === currentLanguage;
      button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active));
    }
    document.getElementById("measurementBack").href = "../?lang=" + currentLanguage;
    renderConnectionTestTarget();
    window.updateMeasurementControls(busy);
  }
  function contextChanged() {
    resetConnectionTestContext();
    render();
    window.dispatchEvent(new CustomEvent("tolf:measurement-selection-changed"));
  }
  async function selectRecommendedServer() {
    if (manuallySelected) return;
    const request = ++recommendationRequest;
    try {
      const response = await fetch(API + "/entry-point-recommendation", {
        cache: "no-store", credentials: "omit", headers: {Accept: "application/json"}
      });
      if (!response.ok) return;
      const {entryPoint} = await response.json();
      if (request !== recommendationRequest || manuallySelected || busy ||
          !Object.hasOwn(MEASUREMENT_TARGETS, entryPoint) || server.value === entryPoint) return;
      server.value = entryPoint;
      contextChanged();
    } catch {
      // The entry selector remains usable if the recommendation service is unavailable.
    }
  }
  server.addEventListener("change", () => {
    manuallySelected = true;
    contextChanged();
  });
  cancel.addEventListener("click", () => {resetConnectionTestContext(); render();});
  for (const button of document.querySelectorAll("[data-language]")) button.addEventListener("click", () => {
    currentLanguage = button.dataset.language;
    try { localStorage.setItem("tolfLanguage", currentLanguage); } catch {}
    const next = new URL(location.href); next.searchParams.set("lang", currentLanguage);
    history.replaceState(null, "", next.pathname + next.search + next.hash); render();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) selectRecommendedServer();
  });
  document.addEventListener("DOMContentLoaded", () => {
    render();
    selectRecommendedServer();
  }, {once:true});
})();
