// VPN protocol and entry-point dropdowns.
(() => {
  const oldTransport=document.getElementById("vpnTransportSelector");
  const ike=document.getElementById("vpnTransportIkev2");
  const any=document.getElementById("vpnTransportAnyConnect");
  const heading=document.getElementById("entryPointHeading");
  if(!oldTransport||!ike||!any||!heading)return;

  const lang=()=>((document.documentElement.lang||"en").toLowerCase());
  const COPY={
    en:{protocol:"Protocol",chooseProtocol:"Choose a protocol",chooseEntry:"Choose an entry point",entry:"VPN Entry Point",riga:"Riga",moscow:"Moscow",us:"New York",spb:"Saint Petersburg",recommended:"Recommended",measuring:"Measuring…",unavailable:"—",unsupported:"Available with AnyConnect or Windows",notReady:"Not available"},
    ru:{protocol:"Протокол",chooseProtocol:"Выберите протокол",chooseEntry:"Выберите точку входа",entry:"Точка входа VPN",riga:"Рига",moscow:"Москва",us:"Нью-Йорк",spb:"Санкт-Петербург",recommended:"Рекомендуется",measuring:"Измерение…",unavailable:"—",unsupported:"Доступен в AnyConnect или Windows",notReady:"Недоступен"},
    lv:{protocol:"Protokols",chooseProtocol:"Izvēlieties protokolu",chooseEntry:"Izvēlieties ieejas punktu",entry:"VPN ieejas punkts",riga:"Rīga",moscow:"Maskava",us:"Ņujorka",spb:"Sanktpēterburga",recommended:"Ieteicams",measuring:"Mērīšana…",unavailable:"—",unsupported:"Pieejams ar AnyConnect vai Windows",notReady:"Nav pieejams"}
  };
  const tr=()=>COPY[lang()]||COPY.en;

  function makeDropdown(id,labelText,items,onChange){
    const field=document.createElement("div"); field.className="vpn-compact-field";
    const label=document.createElement("div"); label.className="vpn-compact-label"; label.textContent=labelText;
    const dd=document.createElement("div"); dd.className="vpn-dropdown"; dd.id=id;
    const button=document.createElement("button"); button.type="button"; button.className="vpn-dropdown-button"; button.setAttribute("aria-haspopup","listbox"); button.setAttribute("aria-expanded","false");
    const value=document.createElement("span"); value.className="vpn-dropdown-value";
    const arrow=document.createElement("span"); arrow.className="vpn-dropdown-arrow"; arrow.setAttribute("aria-hidden","true");
    const menu=document.createElement("div"); menu.className="vpn-dropdown-menu"; menu.setAttribute("role","listbox"); menu.hidden=true;
    button.append(value,arrow); dd.append(button,menu); field.append(label,dd);
    let options=[],selected="";
    function close(){menu.hidden=true;dd.classList.remove("open");button.setAttribute("aria-expanded","false");}
    function open(){document.querySelectorAll(".vpn-dropdown.open").forEach(x=>{if(x!==dd)x.querySelector(".vpn-dropdown-button")?.click();});menu.hidden=false;dd.classList.add("open");button.setAttribute("aria-expanded","true");}
    button.addEventListener("click",e=>{e.stopPropagation();menu.hidden?open():close();});
    function render(nextItems,nextSelected){
      options=nextItems; selected=nextSelected;
      menu.replaceChildren();
      for(const item of options){
        const opt=document.createElement("button"); opt.type="button"; opt.className="vpn-dropdown-option"; opt.setAttribute("role","option"); opt.dataset.value=item.value;
        const active=item.value===selected;
        const mark=document.createElement("span"); mark.className="vpn-dropdown-check"; mark.textContent=active?"✓":"";
        const txt=document.createElement("span"); txt.className="vpn-dropdown-option-label"; txt.textContent=item.label;
        opt.append(mark,txt);
        if(item.meta){const meta=document.createElement("span");meta.className="vpn-dropdown-option-meta";meta.textContent=item.meta;opt.append(meta);}
        if(item.badge){const badge=document.createElement("span");badge.className="vpn-dropdown-option-badge";badge.textContent=item.badge;opt.append(badge);} opt.classList.toggle("selected",active); opt.setAttribute("aria-selected",String(active)); opt.disabled=!!item.disabled;
        opt.addEventListener("click",()=>{if(opt.disabled)return;selected=item.value;value.textContent=item.label;close();onChange(item.value);});
        menu.append(opt);
      }
      const current=options.find(x=>x.value===selected)||options.find(x=>!x.disabled);
      value.textContent=current?.label||"";
      if(current?.meta){const m=document.createElement("span");m.className="vpn-dropdown-value-meta";m.textContent=current.meta;value.append(" ",m);}
    }
    const outside=e=>{if(!dd.contains(e.target))close();};
    const escape=e=>{if(e.key==="Escape")close();};
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    return {field,label,render,close,destroy(){
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("keydown",escape);
    }};
  }

  // Expose the existing dropdown renderer for Windows manual fields.
  window.makeVpnDropdown=makeDropdown;

  const protocolDD=makeDropdown("vpnProtocolDropdown",tr().protocol,[],value=>{
    (value==="anyconnect"?any:ike).click(); setTimeout(sync,0);
  });
  protocolDD.field.classList.add("vpn-protocol-field");
  document.getElementById("myVpnProtocolField").append(protocolDD.field);
  const protocolSummary=document.querySelector('.vpn-protocol-explanation');

  // Explicit choice belongs to this platform/protocol, never to a default.
  const entryChoices=new Map();
  const contextKey=()=> (typeof currentPlatform!=="undefined"?currentPlatform:"ios")+":"+(window.getVpnTransport?.()||"");
  const allCopy = {
    en: ["All four servers", "Local ID by server"],
    ru: ["Все четыре сервера", "Local ID по серверам"],
    lv: ["Visi četri serveri", "Katra servera Local ID"]
  };
  const fourCities = ["riga","moscow","us","spb"];
  const bundleValues = {};
  let bundleModes=null;
  let bundleOptionsLoading=false;
  let nextOptionsAttempt=0;
  async function loadBundleOptions() {
    if (bundleModes || bundleOptionsLoading || Date.now()<nextOptionsAttempt) return;
    bundleOptionsLoading=true;
    try {
      const result=await apiRequest("/vpn/ikev2-all/options",{cache:"no-store"});
      if (fourCities.every(city=>result.localIds?.[city]?.includes(LOCAL_ID_DEFAULTS[city]))) {
        bundleModes=result.localIds;
      }
    } catch { nextOptionsAttempt=Date.now()+30000; }
    finally { bundleOptionsLoading=false; }
  }
  const supportsBundle = () => window.tolfIosManual?.active() &&
    window.tolfIosManual.client() === "native" && window.getVpnTransport?.() === "ikev2" &&
    window.tolfMobileIkev2Ready && window.tolfMobileSpbReady && bundleModes;
  function bundleSelected() {
    return Boolean(supportsBundle() && entryChoices.get(contextKey()) === "all");
  }
  window.tolfIkeBundle = {
    selected: bundleSelected,
    modes: () => Object.fromEntries(fourCities.map(city => [city, bundleValues[city] ?? LOCAL_ID_DEFAULTS[city]]))
  };
  function actualEntry(){
    if(window.getVpnTransport?.()==="anyconnect")return window.ocAccess?.ingress?.().id||"";
    if(typeof currentPlatform!=="undefined"&&currentPlatform==="windows")return document.getElementById("windowsDeviceServer")?.value||"";
    return document.querySelector('input[name="vpnServer"]:checked')?.value||"";
  }
  function chosenEntry(){
    const value=entryChoices.get(contextKey())||"";
    return bundleSelected() ? "all" : value&&value===actualEntry()?value:"";
  }
  function acceptEntry(value){
    if(actualEntry()!==value)return;
    entryChoices.set(contextKey(),value);
    if(typeof setInstallLink==="function")setInstallLink(null);
    sync();
  }
  function windowsPointsEnabled(){
    return typeof currentPlatform!=="undefined" && currentPlatform==="windows" &&
      window.getVpnTransport?.()==="ikev2" && (window.tolfWindowsPoints===true || window.tolfWindowsPending===true);
  }
  window.tolfManualEntry={
    selected:chosenEntry,
    ensure(){
      if(windowsPointsEnabled())return true;
      if((window.tolfIosManual?.active()&&window.tolfIosManual.client()==='shadowrocket')||(typeof currentPlatform!=='undefined'&&['ios','windows'].includes(currentPlatform)&&window.getVpnTransport?.()==='anyconnect'))return true;
      if(!document.body.classList.contains("manual-setup-open")||chosenEntry())return true;
      entryDD.field.querySelector(".vpn-dropdown-button").focus();
      return false;
    }
  };

  const entryDD=makeDropdown("vpnEntryDropdown",tr().entry,[],value=>{
    if (value === "all" && supportsBundle()) {
      entryChoices.set(contextKey(), "all");
      setInstallLink(null);
      sync();
      return;
    }
    if(window.getVpnTransport?.()==="anyconnect"){window.ocAccess?.selectIngress?.(value);acceptEntry(value);setTimeout(sync,0);return;}
    if(typeof currentPlatform!=="undefined" && currentPlatform==="windows"){
      const select=document.getElementById("windowsDeviceServer");
      const option=[...select.options].find(item=>item.value===value);
      if(!option||option.disabled||select.disabled)return;
      select.value=value;select.dispatchEvent(new Event("change",{bubbles:true}));acceptEntry(value);setTimeout(sync,0);return;
    }
    const input=document.querySelector('input[name="vpnServer"][value="'+value+'"]');
    if(!input||input.disabled)return;
    input.checked=true; if(typeof entryPointChangedManually!=="undefined")entryPointChangedManually=true; input.dispatchEvent(new Event("change",{bubbles:true})); acceptEntry(value); setTimeout(sync,0);
  });
  entryDD.field.classList.add("vpn-entry-field");
  document.getElementById("ciscoClientInstall").before(entryDD.field);
  const bundlePanel=document.createElement("details");
  const bundleSummary=document.createElement("summary");
  bundlePanel.className="ike-bundle-options"; bundlePanel.hidden=true;
  bundlePanel.append(bundleSummary);
  entryDD.field.append(bundlePanel);
  // Account-wide IKEv2 policy. Profile generation stays independent.
  const routePanel=document.createElement("details");
  routePanel.id="ikeCurrentRoute";
  routePanel.className="ike-bundle-options";
  routePanel.hidden=true;
  entryDD.field.append(routePanel);
  const routePath="/vpn/ikev2-all/moscow-route";
  const routeLabels={
    ru:["Изменить маршрутизацию действующего VPN","Изменения применяются на сервере для всех устройств этого аккаунта с IKEv2. Переустанавливать профиль VPN не нужно. Чтобы вернуть исходные настройки, выберите «Как в профиле».","Как в профиле","Авто · Россия через Москву, остальное через Ригу","Всё через Москву","Всё через Ригу","YouTube и Россия через Москву, остальное через Ригу","Применить изменения","Ожидаем подтверждения Москвы…","Сервер подтвердил выбор. Переподключите VPN для проверки.","Нет подтверждения. Обновите страницу и проверьте выбор.","Москва","Через Москву Telegram может быть недоступен."],
    en:["Change routing for your existing VPN","Changes apply on the server to all devices using IKEv2 on this account. No need to reinstall your VPN profile. Select “Use profile” to restore the original settings.","Use profile","Auto · Russia via Moscow, rest via Riga","All via Moscow","All via Riga","YouTube and Russia via Moscow, rest via Riga","Apply changes","Waiting for Moscow…","Server confirmed. Reconnect VPN to test.","Unconfirmed. Refresh and check the selected route.","Moscow","Telegram may be unavailable via Moscow."],
    lv:["Mainīt esošā VPN maršrutēšanu","Izmaiņas tiek piemērotas serverī visām šī konta ierīcēm, kas izmanto IKEv2. VPN profils nav jāinstalē atkārtoti. Lai atjaunotu sākotnējos iestatījumus, izvēlieties “Profila iestatījumi”.","Profila iestatījumi","Auto · Krievija caur Maskavu, pārējais caur Rīgu","Viss caur Maskavu","Viss caur Rīgu","YouTube un Krievija caur Maskavu, pārējais caur Rīgu","Lietot izmaiņas","Gaida Maskavas apstiprinājumu…","Serveris apstiprināja izvēli. Pievienojiet VPN no jauna.","Nav apstiprinājuma. Atsvaidziniet lapu un pārbaudiet izvēli.","Maskava","Caur Maskavu Telegram var nebūt pieejams."]
  };
  let routeAccount,routeLang,routeGeneration=0,routeRetry=0;
  async function showRoute(show) {
    const account=show && window.tolfAccountState;
    if(account===routeAccount && routeLang===lang() && (!routeRetry || Date.now()<routeRetry))return;
    const gen=++routeGeneration;
    routeAccount=account;routeLang=lang();routeRetry=0;
    routePanel.hidden=true;routePanel.replaceChildren();
    if(!account)return;
    const current=()=>gen===routeGeneration && window.tolfAccountState===account;
    const read=()=>apiRequest(routePath,{cache:"no-store",timeoutMs:8000});
    let state;
    try{state=await read();}catch{if(current())routeRetry=Date.now()+15000;return;}
    if(!current()||!state.enabled)return;
    const t=routeLabels[lang()]||routeLabels.en;
    const make=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
    const label=make("label","🇷🇺 "+t[11]), select=document.createElement("select");
    select.className="settings-input";
    const modes=["profile","auto","moscow","riga","youtube"];
    modes.forEach((v,i)=>select.add(new Option(t[2+i],v)));
    const shortNames=({ru:["Как в профиле","Авто","Через Москву","Через Ригу","YouTube"],en:["Use profile","Auto","Via Moscow","Via Riga","YouTube"],lv:["Profila iestatījumi","Auto","Caur Maskavu","Caur Rīgu","YouTube"]})[lang()];
    if(shortNames)shortNames.forEach((name,i)=>{select.options[i].textContent=name;});
    select.value=state.mode;label.append(select);
    const save=make("button",t[7]), status=make("p",""), note=make("p","");
    save.type="button";save.className="secondary";status.setAttribute("role","status");
    const update=()=>{
      save.disabled=select.value===state.mode && state.confirmed;
      note.hidden=select.value==="profile";
      note.textContent=t[2+modes.indexOf(select.value)]+(select.value==="moscow"?". "+t[12]:"");
    };
    select.onchange=()=>{update();status.textContent="";};
    update();
    if(!state.confirmed)status.textContent=t[10];
    routePanel.append(make("summary",t[0]),make("p",t[1]),label,note,save,status);
    routePanel.hidden=false;
    save.onclick=async()=>{
      if(!current()||save.disabled)return;
      save.disabled=select.disabled=true;status.textContent=t[8];
      const finish=window.tolfProgress?.("route");
      try{
        state=await apiRequest(routePath,{method:"POST",timeoutMs:9000,body:JSON.stringify({mode:select.value,revision:state.revision})});
        const revision=state.revision;
        for(let i=0;i<10 && current() && !state.confirmed;i++){
          await new Promise(resolve=>setTimeout(resolve,1100));
          if(!current())return;
          state=await read();
          if(state.revision!==revision)throw Error("changed");
        }
        if(!current())return;
        if(!state.confirmed)throw Error("pending");
        status.textContent=t[9];select.disabled=false;update();
      }catch{if(current()){status.textContent=t[10];routeRetry=Date.now()+12000;}}
      finally{finish?.();}
    };
  }
  let panelLanguage="";
  function renderBundlePanel(show) {
    document.body.classList.toggle("ike-four-selected",show);
    bundlePanel.hidden=!show;
    if (!show || panelLanguage===lang()) return;
    panelLanguage=lang();
    bundleSummary.textContent=(allCopy[lang()]||allCopy.en)[1];
    const explanation = document.createElement("span");
    explanation.className = "ike-local-id-explanation";
    explanation.textContent = ({
      ru: "Local ID — идентификатор, которым устройство представляется VPN-серверу при подключении по IKEv2. В TOLF выбранное значение определяет, куда этот сервер направит трафик.",
      en: "Local ID is the identifier your device presents to the VPN server when connecting with IKEv2. In TOLF, the value you choose determines how that server routes your traffic.",
      lv: "Local ID ir identifikators, ko ierīce uzrāda VPN serverim, veidojot IKEv2 savienojumu. TOLF izvēlētā vērtība nosaka, kā šis serveris maršrutē datplūsmu."
    })[lang()] || "Local ID identifies the IKEv2 client. In TOLF it also selects the routing mode.";
    bundleSummary.append(explanation);
    bundlePanel.replaceChildren(bundleSummary);
    const explanations = new Map();
    for (const city of fourCities) {
      const row=document.createElement("label"), select=document.createElement("select");
      select.className="settings-input";
      for (const [mode,key] of Object.entries(LOCAL_ID_OPTIONS[city])) {
        if (!bundleModes[city].includes(mode)) continue;
        const option=document.createElement("option");
        option.value=mode;
        const shortName = mode === "" ? "empty" : mode === "auto" ? "auto" : mode.toUpperCase();
        option.textContent = shortName;
        const description = t(key).replace(/^[^—]{1,14} — /, "");
        if (!explanations.has(shortName)) explanations.set(shortName, new Map());
        const routes = explanations.get(shortName);
        if (!routes.has(description)) routes.set(description, []);
        routes.get(description).push(tr()[city]);
        select.append(option);
      }
      select.value=bundleValues[city] ?? LOCAL_ID_DEFAULTS[city];
      select.addEventListener("change",()=>{bundleValues[city]=select.value;setInstallLink(null);});
      row.append(tr()[city],select);
      bundlePanel.append(row);
    }
    const legend = document.createElement("section");
    legend.className = "ike-local-id-legend";
    const title = document.createElement("strong");
    title.textContent = ({ru:"Что означают режимы", en:"Mode guide", lv:"Režīmu skaidrojums"})[lang()];
    legend.append(title);
    const list = document.createElement("dl");
    for (const name of ["empty", "SR", "auto", "RU", "LV", "YT"]) {
      const routes = explanations.get(name);
      if (!routes) continue;
      const term = document.createElement("dt");
      term.textContent = name;
      list.append(term);
      for (const [description, cities] of routes) {
        const meaning = document.createElement("dd");
        meaning.textContent = (cities.length === fourCities.length ? "" : cities.join(", ")+": ") + description;
        list.append(meaning);
      }
    }
    legend.append(list);
    bundlePanel.append(legend);
  }
  const entryRecommendation=document.createElement("span");
  entryRecommendation.className="vpn-entry-recommendation";
  entryRecommendation.setAttribute("aria-live","polite");
  const entryLabel=document.createElement("span");
  entryDD.label.replaceChildren(entryLabel,entryRecommendation);
  document.getElementById("vpnCard").addEventListener("click",event=>{
    if(event.target.closest("#anyConnectAccess,.vpn-profile-actions,#windowsPanel")&&!window.tolfManualEntry.ensure()){
      event.preventDefault();event.stopImmediatePropagation();
    }
  },true);


  function sync(){
    document.getElementById("serverSection")?.classList.remove("hidden");
    protocolDD.label.textContent=tr().protocol; entryLabel.textContent=tr().entry;
    const transport=window.getVpnTransport?.()||"";
    const p=typeof currentPlatform!=="undefined"?currentPlatform:"ios";
    const setupMode=window.tolfSetupMode?.get()||(document.body.classList.contains('manual-setup-open')?'manual':null);
    const slot=document.getElementById(setupMode==='manual'?'manualProtocolField':'myVpnProtocolField');
    if(slot&&protocolDD.field.parentElement!==slot){slot.append(protocolDD.field);if(protocolSummary)slot.append(protocolSummary);}
    const clientCards=setupMode==='manual'&&['ios','android'].includes(p);
    protocolDD.field.hidden=!setupMode||clientCards;
    if(protocolSummary)protocolSummary.hidden=protocolDD.field.hidden;
    document.getElementById('manualProtocolField')?.toggleAttribute('hidden',setupMode!=='manual'||clientCards);
    document.getElementById('vpnCard').classList.toggle('manual-protocol-pending',setupMode==='manual'&&!clientCards&&!transport);
    const summaries={
      ru:{ios:"IKEv2 — встроенный VPN на iPhone и iPad.",windows:"IKEv2 — встроенный VPN в Windows.",android:"IKEv2 — VPN через приложение strongSwan VPN Client.",any:"AnyConnect — VPN через приложение CLIENT по TLS/HTTPS."},
      en:{ios:"IKEv2 — built-in VPN on iPhone and iPad.",windows:"IKEv2 — built-in VPN in Windows.",android:"IKEv2 — VPN through the strongSwan VPN Client app.",any:"AnyConnect — VPN through CLIENT using TLS/HTTPS."},
      lv:{ios:"IKEv2 — iebūvēts VPN iPhone un iPad ierīcēs.",windows:"IKEv2 — iebūvēts VPN sistēmā Windows.",android:"IKEv2 — VPN lietotnē strongSwan VPN Client.",any:"AnyConnect — VPN lietotnē CLIENT, izmantojot TLS/HTTPS."}
    };
    const summary=summaries[lang()]||summaries.en;
    document.querySelectorAll("[data-protocol-summary]").forEach(el=>{
      el.removeAttribute("data-i18n");
      el.classList.toggle("hidden",el.dataset.protocolSummary!==transport);
      el.textContent=el.dataset.protocolSummary==="ikev2"?summary[p]:summary.any.replace("CLIENT",p==="windows"?"OpenConnect GUI":"Cisco Secure Client");
    });
    const quickStart=document.getElementById('quickStartLink');
    if(quickStart){
      const canStart=setupMode==='quick'&&['ikev2','anyconnect'].includes(transport);
      quickStart.setAttribute('aria-disabled',String(!canStart));
      quickStart.toggleAttribute('inert',!canStart);
      quickStart.tabIndex=canStart?0:-1;
      if(canStart)quickStart.href='/quick/?protocol='+transport;else quickStart.removeAttribute('href');
    }
    document.getElementById("quickProtocolNote").classList.add("hidden");
    protocolDD.render([
      {value:"",label:tr().chooseProtocol,disabled:true},
      {value:"ikev2",label:"IKEv2",disabled:ike.disabled||ike.classList.contains("hidden")},
      {value:"anyconnect",label:"AnyConnect",disabled:any.disabled||any.classList.contains("hidden")}
    ],transport);
    const windowsIke=transport==="ikev2" && typeof currentPlatform!=="undefined" && currentPlatform==="windows";
    const winSelect=document.getElementById("windowsDeviceServer");
    const current=chosenEntry();
    const allowed=transport==="anyconnect"?(window.ocAccess?.ingresses?.()||[{id:"moscow"}]).map(x=>x.id):windowsIke?[...winSelect.options].filter(x=>!x.disabled).map(x=>x.value):["riga","moscow",...(window.tolfMobileIkev2Ready?["us"]:[]),...(window.tolfMobileSpbReady?["spb"]:[])];
    const recommended=(typeof recommendedEntryPoint!=="undefined"?recommendedEntryPoint:null);
    entryRecommendation.textContent=allowed.includes(recommended)?tr().recommended+": "+tr()[recommended]:"";
    const shadowrocket=(window.tolfIosManual?.active()&&window.tolfIosManual.client()==='shadowrocket')||(typeof currentPlatform!=='undefined'&&['ios','windows'].includes(currentPlatform)&&window.getVpnTransport?.()==='anyconnect');
    const offerBundle = p==="ios" && setupMode==="manual" && transport==="ikev2" && window.tolfIosManual?.client()==="native";
    showRoute(offerBundle);
    if (offerBundle) loadBundleOptions();
    if (supportsBundle()) allowed.push("all");
    renderBundlePanel(bundleSelected());
    const pending=!windowsPointsEnabled()&&!shadowrocket&&(!current||!allowed.includes(current));
    entryDD.field.hidden=windowsPointsEnabled()||Boolean(shadowrocket)||!transport;
    document.getElementById("vpnCard").classList.toggle("manual-entry-pending",pending);
    for(const element of document.querySelectorAll("#anyConnectAccess,.vpn-profile-actions,#windowsPanel")){
      element.inert=pending;
    }
    entryDD.render([{value:"",label:tr().chooseEntry,disabled:true},...(offerBundle?[{value:"all",label:(allCopy[lang()]||allCopy.en)[0],disabled:!supportsBundle()}]:[]),...["riga","moscow","us","spb"].map(x=>({
      value:x,label:tr()[x],disabled:!allowed.includes(x),
      meta:allowed.includes(x)?"":(x==="us"&&transport==="ikev2"&&!windowsIke?tr().unsupported:tr().notReady),
      badge:allowed.includes(x)&&x===recommended?"("+tr().recommended+")":""
    }))],pending?"":current);

  }
  window.addEventListener("vpncapabilitieschange",sync);
  window.addEventListener("vpntransportchange",sync);
  window.addEventListener("vpnplatformchange",sync);
  window.addEventListener("tolf:manual-client-change",sync);
  window.addEventListener("tolf:setup-mode-change",sync);
  document.getElementById("windowsDeviceServer")?.addEventListener("change",sync);
  window.addEventListener("tolf:measurement-target-resolved",()=>setTimeout(sync,0));
  window.addEventListener("focus",()=>setTimeout(sync,0));
  setInterval(sync,2000);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["lang","data-vpn-transport"]});
  new MutationObserver(sync).observe(oldTransport,{subtree:true,attributes:true,attributeFilter:["class","disabled"]});
  sync();
})();

