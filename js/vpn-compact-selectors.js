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
  const supportsBundle = () => (
    (currentPlatform==="android" && supported) ||
    (currentPlatform==="ios" && window.tolfIosManual?.active() && window.tolfIosManual.client()==="native")
    ) && window.getVpnTransport?.()==="ikev2" &&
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
    ru:["Изменить маршрутизацию действующего VPN",null,null,"Авто · Россия через Москву, остальное через Ригу","Всё через Москву","Всё через Ригу","YouTube и Россия через Москву, остальное через Ригу","Применить изменения","Ожидаем подтверждения Москвы…","Сервер подтвердил выбор. Переподключите VPN для проверки.","Нет подтверждения. Обновите страницу и проверьте выбор.","Москва","Через Москву Telegram может быть недоступен."],
    en:["Change routing for your existing VPN",null,null,"Auto · Russia via Moscow, rest via Riga","All via Moscow","All via Riga","YouTube and Russia via Moscow, rest via Riga","Apply changes","Waiting for Moscow…","Server confirmed. Reconnect VPN to test.","Unconfirmed. Refresh and check the selected route.","Moscow","Telegram may be unavailable via Moscow."],
    lv:["Mainīt esošā VPN maršrutēšanu",null,null,"Auto · Krievija caur Maskavu, pārējais caur Rīgu","Viss caur Maskavu","Viss caur Rīgu","YouTube un Krievija caur Maskavu, pārējais caur Rīgu","Lietot izmaiņas","Gaida Maskavas apstiprinājumu…","Serveris apstiprināja izvēli. Pievienojiet VPN no jauna.","Nav apstiprinājuma. Atsvaidziniet lapu un pārbaudiet izvēli.","Maskava","Caur Maskavu Telegram var nebūt pieejams."]
  };
  const deviceWords={
    ru:["Название устройства","Например, iPhone Александра","Введите название устройства. Для каждого устройства создайте отдельный профиль.","Выданные профили","Отозвать профиль","Отключить этот профиль от всех четырёх серверов? На iPhone или iPad его нужно удалить вручную. Остальные профили сохранятся.","Профиль отозван. Если он остался на устройстве, удалите его в настройках iOS.","Повторить отзыв","Отзыв пока не подтверждён. Обновите страницу и проверьте список.","Другие подключения","Маршрут изменится для всех профилей без названия устройства.",null,null,"Изменения применяются на сервере. Переустанавливать VPN не нужно.","Такое имя уже занято или достигнут лимит профилей. Проверьте список устройств.","Профиль ещё не готов","Профили по устройствам доступны при выборе всех четырёх серверов."],
    en:["Device name","For example, Alex’s iPhone","Enter a device name. Create one profile per device.","Issued profiles","Revoke profile","Disconnect this profile from all four servers? Remove it manually from your iPhone or iPad. Other profiles will keep working.","Profile revoked. If still installed, remove it in iOS settings.","Retry revocation","Revocation is not confirmed yet. Refresh the page and check the list.","Other connections","This route applies to all profiles without a device name.",null,null,"Changes apply on the server. No need to reinstall VPN.","Name already used or profile limit reached. Check the device list.","Profile not ready","Device profiles are available when you select all four servers."],
    lv:["Ierīces nosaukums","Piemēram, Aleksandra iPhone","Ievadiet ierīces nosaukumu. Katrai ierīcei izveidojiet atsevišķu profilu.","Izsniegtie profili","Atsaukt profilu","Atvienot šo profilu no visiem četriem serveriem? No iPhone vai iPad tas jādzēš manuāli. Pārējie profili turpinās darboties.","Profils atsaukts. Ja tas vēl ir ierīcē, dzēsiet to iOS iestatījumos.","Atkārtot atsaukšanu","Atsaukšana vēl nav apstiprināta. Atsvaidziniet lapu un pārbaudiet sarakstu.","Citi savienojumi","Šis maršruts attiecas uz visiem profiliem bez ierīces nosaukuma.",null,null,"Izmaiņas tiek piemērotas serverī. VPN nav jāinstalē atkārtoti.","Nosaukums jau izmantots vai sasniegts profilu limits. Pārbaudiet ierīču sarakstu.","Profils vēl nav gatavs","Ierīču profili pieejami, izvēloties visus četrus serverus."]
  };
  const wordsForDevice=()=>deviceWords[lang()]||deviceWords.en;
  const nameRow=document.createElement("label"),nameCaption=document.createElement("span"),deviceName=document.createElement("input");
  nameRow.id="ikeDeviceNameRow";nameRow.hidden=true;
  deviceName.className="settings-input";deviceName.maxLength=40;deviceName.autocomplete="off";
  nameRow.append(nameCaption,deviceName);bundlePanel.before(nameRow);
  let supported=false,requestId="",lastOwner;
  deviceName.oninput=()=>{requestId="";setInstallLink(null);};
  const readRoutes=()=>apiRequest(routePath,{cache:"no-store",timeoutMs:10000});
  window.tolfIkeDevice={
    async prepare(){
      const config=await readRoutes();
      if(!config.enabled||!Array.isArray(config.devices)||(currentPlatform==="android"&&!config.androidEnabled))return {};
      const name=deviceName.value.trim();
      if(!name||nameRow.hidden){deviceName.focus();throw Error(wordsForDevice()[2]);}
      if(!requestId)requestId=crypto.randomUUID();
      return {deviceName:name,deviceRequest:requestId};
    },
    refresh(issued){latest=issued||null;requestId="";deviceName.value="";routeRetry=1;sync();},
    conflict(){return wordsForDevice()[14];}
  };
  function routeEditor(record,make,t,device){
    const labels={
      ru:["Выберите маршрут","Авто","Через Москву","Через Ригу","YouTube","Москва с исключениями","Вернуть первоначальные настройки","Восстановить маршрут для всех профилей без названия устройства?","Восстановить исходный маршрут этого устройства?"],
      lv:["Izvēlieties maršrutu","Auto","Caur Maskavu","Caur Rīgu","YouTube","Maskava ar izņēmumiem","Atjaunot sākotnējos iestatījumus","Atjaunot maršrutu visiem profiliem bez ierīces nosaukuma?","Atjaunot šīs ierīces sākotnējo maršrutu?"],
      en:["Choose a route","Auto","Via Moscow","Via Riga","YouTube","Moscow with exceptions","Restore original settings","Restore routing for all profiles without a device name?","Restore the original route for this device?"]
    };
    const captions=labels[lang()]||labels.en;
    const modes=["auto","moscow","riga","youtube"];
    const select=document.createElement("select"), reset=make("button",captions[6]);
    select.className="settings-input";
    reset.type="button";reset.className="secondary";
    const placeholder=new Option(captions[0],"");
    placeholder.hidden=placeholder.disabled=true;select.add(placeholder);
    modes.forEach((value,i)=>select.add(new Option(captions[i+1],value)));
    const current=()=>record.mode==="profile"?record.originalMode:record.mode;
    function sync(){
      const value=current();
      placeholder.textContent=captions[value==="sr"?5:0];
      select.value=modes.includes(value)?value:"";
      reset.hidden=record.mode==="profile";
    }
    function update(button,hint){
      const index=modes.indexOf(select.value);
      button.disabled=index<0||(select.value===current()&&record.confirmed);
      hint.hidden=index<0;
      hint.textContent=index<0?"":t[3+index]+(select.value==="moscow"?". "+t[12]:"");
    }
    function bind(button,submit){
      button.onclick=()=>{if(!button.disabled&&select.value)return submit(select.value);};
      reset.onclick=()=>{
        if(!reset.hidden&&!reset.disabled&&window.confirm((device?record.name+"\n\n":"")+captions[device?8:7]))return submit("profile");
      };
    }
    sync();
    return {select,reset,update,sync,bind};
  }
  function deviceRoutes(item,make,t,card,result,remove,endpoint,actions){
    const words=({
      ru:["Рига","Москва","Санкт-Петербург","Нью-Йорк","Авто","Через Ригу","Через Москву","Через Петербург","Через Нью-Йорк","Вернуть первоначальные настройки","Восстановить исходные маршруты всех четырёх серверов для этого устройства?","Ждём подтверждения","Изменения применены на всех четырёх серверах.","Нет подтверждения","Москва с исключениями","Россия","остальное"],
      en:["Riga","Moscow","Saint Petersburg","New York","Auto","Via Riga","Via Moscow","Via Saint Petersburg","Via New York","Restore original settings","Restore the original routes for all four servers on this device?","Waiting for confirmation","Changes applied on all four servers.","No confirmation","Moscow with exceptions","Russia","Other traffic"],
      lv:["Rīga","Maskava","Sanktpēterburga","Ņujorka","Auto","Caur Rīgu","Caur Maskavu","Caur Sanktpēterburgu","Caur Ņujorku","Atjaunot sākotnējos iestatījumus","Atjaunot visu četru serveru sākotnējos maršrutus šai ierīcei?","Gaida apstiprinājumu","Izmaiņas piemērotas visos četros serveros.","Nav apstiprinājuma","Maskava ar izņēmumiem","Krievija","Pārējā datplūsma"]
    })[["ru","lv"].includes(lang())?lang():"en"];
    const allCities=["riga","moscow","spb","us"];
    const android=item.platform==="android"&&Boolean(item.server);
    const cities=android?allCities.filter(k=>k===item.server):allCities;
    if(android){
      const translated={ru:["Восстановить исходный маршрут этого профиля?","Изменения применены на сервере."],lv:["Atjaunot šī profila sākotnējo maršrutu?","Izmaiņas piemērotas serverī."],en:["Restore the original route for this profile?","Changes applied on the server."]}[lang()]||["Restore the original route for this profile?","Changes applied on the server."];
      words[10]=translated[0];words[12]=translated[1];
    }
    const choices=[
      {auto:4,lv:5,ru:6,yt:"YouTube"},
      {auto:4,moscow:6,riga:5,youtube:"YouTube"},
      {auto:4,ru:7,lv:5,yt:"YouTube"},
      {auto:4,us:8,ru:6,lv:5,yt:"YouTube"}
    ];
    const apply=make("button",t[7]),reset=make("button",words[9]);
    apply.type=reset.type="button";apply.className="secondary ike-apply";reset.className="secondary";
    const current=k=>item.routes[k]==="profile"?item.originalRoutes[k]:item.routes[k];
    const fields=cities.map(key=>{
      const i=allCities.indexOf(key);
      const row=make("label",""),caption=make("span",["🇱🇻 ","🇷🇺 ","🇷🇺 ","🇺🇸 "][i]+words[i]);
      const select=document.createElement("select"),hint=make("small","");
      select.className="settings-input";select.dataset.routeCity=key;
      row.className="ike-city";select.setAttribute("aria-label",words[i]);
      if(item.originalRoutes[key]==="sr")choices[i].sr=14;
      for(const [value,index] of Object.entries(choices[i]))select.add(new Option(typeof index==="number"?words[index]:index,value));
      select.value=current(key);
      row.append(caption,select,hint);card.append(row);
      select.onchange=()=>{result.textContent="";update();};
      return {key,select,hint};
    });
    function update(){
      for(const {key,select,hint} of fields){
        const yt=["yt","youtube"].includes(select.value),sp=key==="spb",us=key==="us";
        hint.textContent=yt&&sp?"YouTube → "+words[0]+" · "+words[16]+" → "+words[2]:
          yt||select.value==="auto"?words[15]+(yt?" + YouTube":"")+" → "+words[sp?2:1]+" · "+words[16]+" → "+words[us?3:0]:
          key==="moscow"&&select.value==="moscow"?t[12]:"";
        hint.hidden=!hint.textContent;
      }
      apply.disabled=item.confirmed&&fields.every(f=>f.select.value===current(f.key));
      reset.hidden=cities.every(k=>item.routes[k]==="profile");
    }
    function disable(value){
      fields.forEach(f=>f.select.disabled=value);
      apply.disabled=reset.disabled=remove.disabled=value;
    }
    function pending(row){
      return cities.map(k=>row.confirmedRoutes?.[k]?"":words[allCities.indexOf(k)]).filter(Boolean).join(", ");
    }
    async function submit(restore){
      if(remove.disabled||(!restore&&apply.disabled))return;
      if(restore&&!window.confirm(item.name+"\n\n"+words[10]))return;
      const routes={...item.routes};
      for(const {key,select} of fields)routes[key]=restore?"profile":select.value===current(key)?item.routes[key]:
        select.value===item.originalRoutes[key]?"profile":select.value;
      disable(true);result.textContent=words[11]+"…";
      const finish=window.tolfProgress?.("route");
      try{
        const next=await apiRequest(endpoint+"route",{method:"POST",timeoutMs:10000,body:JSON.stringify({revision:item.revision,routes})});
        Object.assign(item,next);
        fields.forEach(f=>f.select.value=current(f.key));
        const deadline=Date.now()+32000;
        while(!item.confirmed&&Date.now()<deadline){
          const count=cities.filter(k=>item.confirmedRoutes?.[k]).length;
          result.textContent=count+"/"+cities.length+" · "+words[11]+": "+pending(item);
          finish?.detail?.(result.textContent);
          await new Promise(r=>setTimeout(r,1100));
          if(!card.isConnected)return;
          const found=(await readRoutes()).devices.find(x=>x.id===item.id);
          if(!found||found.revision!==next.revision)throw Error();
          Object.assign(item,found);
        }
        result.textContent=item.confirmed?words[12]:words[13]+": "+pending(item);
      }catch{result.textContent=t[10];routeRetry=Date.now()+15000;}
      finally{finish?.();disable(false);update();}
    }
    actions.append(apply,remove,reset);
    apply.onclick=()=>submit(false);reset.onclick=()=>submit(true);
    update();
    if(!item.confirmed){
      const initial=item.revision;
      const check=async remaining=>{
        if(!card.isConnected||item.revision!==initial||remove.disabled||item.confirmed)return;
        try{
          const found=(await readRoutes()).devices.find(x=>x.id===item.id);
          if(!found||found.revision!==initial||item.revision!==initial||remove.disabled)return;
          Object.assign(item,found);
          result.textContent=item.confirmed?"":(remaining?words[11]:words[13])+": "+pending(item);
          update();
        }catch{if(!remaining)result.textContent=t[10];}
        if(remaining&&!item.confirmed)setTimeout(()=>check(remaining-1),2500);
      };
      result.textContent=words[11]+": "+pending(item);
      setTimeout(()=>check(12),2000);
    }
    return disable;
  }
  function renderDevices(root,state,make,t,onEmpty){
    const w=[...wordsForDevice()], list=document.createElement("div"),notice=make("p","");
    if(currentPlatform==="android"){
      const m={ru:["Отозвать этот профиль strongSwan? Удалите его вручную в приложении после отзыва.","Профиль отозван."],lv:["Atsaukt šo strongSwan profilu? Pēc tam izdzēsiet to lietotnē.","Profils atsaukts."],en:["Revoke this strongSwan profile? Remove it manually from the app afterwards.","Profile revoked."]}[lang()]||["Revoke this strongSwan profile?","Profile revoked."];
      w[5]=m[0];w[6]=m[1];
    }
    notice.setAttribute("role","status");
    root.append(list,notice);
    const title=make("strong",w[3]);list.append(title);
    list.hidden=!state.devices.length;
    for(const item of state.devices){
      const card=document.createElement("details"),summary=make("summary",item.name+(item.platform==="android"&&item.server?" · "+tr()[item.server]:""));
      card.className="ike-device-card";card.dataset.deviceId=item.id;
      const issued=make("time",new Date(item.created*1000).toLocaleDateString(lang()));
      issued.className="ike-issued";
      issued.title=({ru:"Дата выдачи профиля",lv:"Profila izsniegšanas datums"})[lang()]||"Profile issue date";
      const actions=make("div","");actions.className="ike-device-actions";
      const remove=make("button",item.state==="active"?w[4]:w[7]);
      remove.className="danger";remove.type="button";
      const result=make("p","");result.setAttribute("role","status");
      const endpoint="/vpn/ikev2-all/devices/"+encodeURIComponent(item.id)+"/";
      summary.append(" ",issued);
      card.append(summary);list.append(card);
      let select,apply,reset,lockRoutes;
      if(item.state==="active"&&item.routes&&item.originalRoutes){
        lockRoutes=deviceRoutes(item,make,t,card,result,remove,endpoint,actions);
      }else if(item.state==="active"){
        const row=make("label",""),city=make("span","🇷🇺 "+t[11]);
        row.append(city);
        const editor=routeEditor(item,make,t,true);
        ({select,reset}=editor);row.append(select);
        const hint=make("p","");
        apply=make("button",t[7]);apply.type="button";apply.className="secondary ike-apply";
        const update=()=>editor.update(apply,hint);
        select.onchange=()=>{result.textContent="";update();};update();
        card.append(row,hint);actions.append(apply,remove,reset);
        editor.bind(apply,async mode=>{
          reset.disabled=select.disabled=apply.disabled=remove.disabled=true;
          const finish=window.tolfProgress?.("route");result.textContent=t[8];
          try{
            const next=await apiRequest(endpoint+"route",{method:"POST",timeoutMs:10000,body:JSON.stringify({revision:item.revision,mode})});
            for(let i=0;i<15;i++){
              await new Promise(r=>setTimeout(r,1100));
              const found=(await readRoutes()).devices.find(x=>x.id===item.id);
              if(!found||found.revision!==next.revision)throw Error();
              if(found.confirmed){Object.assign(item,found);editor.sync();result.textContent=t[9];reset.disabled=select.disabled=remove.disabled=false;update();return;}
            }
            throw Error();
          }catch{result.textContent=t[10];routeRetry=Date.now()+15000;}
          finally{finish?.();}
        });
      }else card.append(make("p",w[15]));
      if(!actions.contains(remove))actions.append(remove);
      card.append(actions,result);
      remove.onclick=async()=>{
        if(remove.disabled||!window.confirm(item.name+"\n\n"+w[5]))return;
        remove.disabled=true;lockRoutes?.(true);if(select)reset.disabled=select.disabled=apply.disabled=true;
        const finish=window.tolfProgress?.("revoke");
        try{
          const reply=await apiRequest(endpoint+"revoke",{method:"POST",body:JSON.stringify({revision:item.revision}),timeoutMs:120000});
          if(!reply.revoked)throw Error();
          card.remove();list.hidden=!list.querySelector("details");if(list.hidden)onEmpty();notice.textContent=w[6];setInstallLink(null);
        }catch{result.textContent=w[8];remove.disabled=false;remove.textContent=w[7];}
        finally{finish?.();}
      };
    }
  }
  const pending=document.createElement("section");
  pending.id="ikePendingInstall";pending.hidden=true;
  const delivery=document.getElementById("profileDeliveryActions");
  const link=document.getElementById("installProfileButton");
  const home=document.createComment("profile delivery");
  delivery.before(home);
  let latest=null,openInstall=null;
  new MutationObserver(()=>{
    if(!pending.contains(delivery)||(!delivery.classList.contains("hidden")&&link.href===latest?.profileUrl))return;
    home.after(delivery);
    link.removeEventListener("click",installPending);
    const button=pending.querySelector("[data-current-install]");
    if(button)button.hidden=false;
  }).observe(delivery,{attributes:true,attributeFilter:["class"]});
  function clearPending(){
    if(pending.contains(delivery))home.after(delivery);
    link.removeEventListener("click",installPending);
    openInstall=null;pending.replaceChildren();pending.hidden=true;
  }
  function installPending(event){
    event.preventDefault();
    openInstall?.();
  }
  function renderAndroidBundlePending(device,make,current,copy){
    const words=({
      ru:["Установить в strongSwan","Все 4 профиля установлены","Отозвать комплект","Отозвать все четыре профиля этого устройства?"],
      en:["Install in strongSwan","All 4 profiles installed","Revoke bundle","Revoke all four profiles for this device?"],
      lv:["Instalēt strongSwan","Visi 4 profili instalēti","Atsaukt komplektu","Atsaukt visus četrus šīs ierīces profilus?"]
    })[lang()]||["Install in strongSwan","All 4 profiles installed","Revoke bundle","Revoke all four profiles for this device?"];
    const box=make("div",""),title=make("strong",copy[0]),name=make("span","TOLF IKEv2 · "+copy[5]+" · "+device.name);
    const links=make("div",""),done=make("button",words[1]),remove=make("button",words[2]),message=make("p","");
    links.className="ike-android-links";message.setAttribute("role","status");
    done.type=remove.type="button";done.className="secondary";remove.className="danger";
    done.disabled=true;
    box.append(title,name,links,done,remove,message);pending.append(box);
    const endpoint="/vpn/ikev2-all/devices/"+encodeURIComponent(device.id)+"/";
    const request=action=>apiRequest(endpoint+action,{method:"POST",body:JSON.stringify({revision:device.revision}),timeoutMs:action==="revoke"?120000:12000});
    function showLinks(data){
      if(!current()||!box.isConnected)return;
      const entries=["riga","moscow","spb","us"].map(city=>{
        const url=new URL(data.profileUrls?.[city]||"");
        if(url.origin!=="https://config.tolf.is"||!/^\/p\/[A-Za-z0-9_-]{16}\/TOLF-VPN\.sswan$/.test(url.pathname)||url.search||url.hash)throw Error("Invalid profile URL");
        const a=make("a",({"riga":"🇱🇻 ","moscow":"🇷🇺 ","spb":"🇷🇺 ","us":"🇺🇸 "})[city]+tr()[city]);
        a.className="primary";a.dataset.ikeAndroidCity=city;
        a.setAttribute("aria-label",words[0]+" · "+tr()[city]);
        a.href="intent://"+url.host+url.pathname+"#Intent;scheme=https;package=org.strongswan.android;S.browser_fallback_url="+encodeURIComponent(url.href)+";end";
        return a;
      });
      links.replaceChildren(...entries);done.disabled=false;message.textContent="";
    }
    const fresh=latest?.deviceId===device.id&&latest.profileUrls;
    Promise.resolve(fresh?latest:request("links")).then(showLinks).catch(e=>{
      if(current()&&box.isConnected)message.textContent=[404,410].includes(e.status)?copy[3]:copy[4];
    });
    async function act(action){
      if(!current()||remove.disabled)return;
      if(action==="revoke"&&!window.confirm(device.name+"\n\n"+words[3]))return;
      const previouslyDisabled=done.disabled;
      done.disabled=remove.disabled=true;links.inert=true;
      const finish=window.tolfProgress?.(action==="revoke"?"revoke":"file");
      try{
        const reply=await request(action);
        if(!current())return;
        if(action==="revoke"?!reply.revoked:!reply.ok)throw Error();
        if(action==="installed")returnTarget={owner:String(window.tolfAccountState?.userId),deviceId:device.id};
        if(latest?.deviceId===device.id)latest=null;
        setInstallLink(null);routeRetry=1;sync();
      }catch(e){
        message.textContent=copy[4];done.disabled=previouslyDisabled;remove.disabled=false;links.inert=false;
      }finally{finish?.();}
    }
    done.onclick=()=>act("installed");remove.onclick=()=>act("revoke");
    if(fresh){
      const form=document.getElementById("ikeInstallProfile");if(form)form.open=false;
      routePanel.open=false;box.scrollIntoView?.({block:"start"});
    }
  }
  function renderPending(items,make,current){
    if(!items.length)return;
    const copy=({
      ru:["Профиль готов к установке","Установить профиль","Профиль уже установлен","Ссылка истекла. Отзовите профиль и создайте новый.","Не удалось подтвердить действие. Попробуйте ещё раз.","4 сервера"],
      en:["Profile ready to install","Install profile","Already installed","Link expired. Revoke this profile and create a new one.","Could not confirm. Please try again.","4 servers"],
      lv:["Profils ir gatavs instalēšanai","Instalēt profilu","Profils jau ir instalēts","Saite ir beigusies. Atsauciet profilu un izveidojiet jaunu.","Neizdevās apstiprināt. Mēģiniet vēlreiz.","4 serveri"]
    })[["ru","lv"].includes(lang())?lang():"en"];
    routePanel.before(pending);pending.hidden=false;
    window.dispatchEvent(new Event("tolfikepending"));
    for(const device of items){
      if(device.platform==="android"&&!device.server){renderAndroidBundlePending(device,make,current,copy);continue;}
      const box=make("div",""),title=make("strong",copy[0]),name=make("span","TOLF IKEv2 · "+(device.platform==="android"?tr()[device.server]:copy[5])+" · "+device.name);
      const start=make("button",copy[1]),done=make("button",copy[2]),remove=make("button",wordsForDevice()[4]),message=make("p","");
      message.setAttribute("role","status");
      const buttons=[start,done,remove];
      buttons.forEach(b=>b.type="button");
      start.className="primary";done.className="secondary";remove.className="danger";
      box.append(title,name,start,done,remove,message);pending.append(box);
      const fresh=latest?.deviceId===device.id;
      if(fresh&&link.href===latest.profileUrl&&!delivery.classList.contains("hidden")){
        start.hidden=true;start.dataset.currentInstall="";
        openInstall=()=>act("install");start.after(delivery);link.addEventListener("click",installPending);
      }
      async function act(action){
        if(!current()||start.disabled)return;
        if(action==="revoke"&&!window.confirm(device.name+"\n\n"+(device.platform==="android"?({ru:"Отозвать профиль strongSwan?",lv:"Atsaukt strongSwan profilu?"}[lang()]||"Revoke strongSwan profile?"):wordsForDevice()[5])))return;
        buttons.forEach(b=>b.disabled=true);
        const finish=window.tolfProgress?.(action==="revoke"?"revoke":"file");
        try{
          const reply=await apiRequest("/vpn/ikev2-all/devices/"+encodeURIComponent(device.id)+"/"+action,
            {method:"POST",body:JSON.stringify({revision:device.revision}),timeoutMs:action==="revoke"?120000:12000});
          if(!current())return;
          if(action==="revoke"?!reply.revoked:!reply.ok)throw Error();
          if(action==="install")rememberInstall(device.id);
          if(action==="installed")returnTarget={owner:String(window.tolfAccountState?.userId),deviceId:device.id};
          if(fresh){latest=null;setInstallLink(null);}
          routeRetry=1;sync();
          if(action==="install")window.location.assign(reply.profileUrl);
        }catch(e){
          message.textContent=[404,410].includes(e.status)?copy[3]:copy[4];
          buttons.forEach(b=>b.disabled=false);
        }finally{finish?.();}
      }
      start.onclick=()=>act("install");done.onclick=()=>act("installed");remove.onclick=()=>act("revoke");
      if(fresh){
        const form=document.getElementById("ikeInstallProfile");
        if(form)form.open=false;
        routePanel.open=false;
        box.scrollIntoView?.({block:"start"});
      }
    }
  }
  // Keep the return target on this history entry only, without the download URL.
  let returnTarget=null;
  function rememberInstall(deviceId){
    const owner=window.tolfAccountState?.userId;
    if(!owner)return;
    const target={owner:String(owner),deviceId,entry:chosenEntry()};
    try{window.history.replaceState({...window.history?.state,ikeInstallReturn:target},"");}catch{}
  }
  function resumeInstall(){
    const saved=window.history?.state?.ikeInstallReturn,account=window.tolfAccountState;
    if(!saved||!account?.userId||!window.tolfIosManual||!window.tolfSetupMode)return;
    const state={...window.history?.state};delete state.ikeInstallReturn;
    try{window.history.replaceState(state,"");}catch{}
    if(saved.owner!==String(account.userId)||!account.authenticated||currentPlatform!=="ios")return;
    if(window.tolfSetupMode.get()!=="manual")window.tolfSetupMode.select("manual");
    if(window.tolfIosManual.client()!=="native")window.tolfIosManual.select("native");
    returnTarget=saved;
    routeRetry=1;sync();
  }
  function revealInstall(){
    const target=returnTarget;
    if(!target||target.owner!==String(window.tolfAccountState?.userId))return;
    returnTarget=null;
    const form=document.getElementById("ikeInstallProfile");
    const card=target.deviceId&&[...routePanel.querySelectorAll(".ike-device-card")].find(el=>el.dataset.deviceId===target.deviceId);
    if(card){
      routePanel.open=true;card.open=true;
      if(form)form.open=false;
    }else if(!target.deviceId){
      if(form)form.open=true;
      if(target.entry&&chosenEntry()!==target.entry&&["riga","moscow","spb","us","all"].includes(target.entry)){
        const option=entryDD.field.querySelector('[data-value="'+target.entry+'"]');
        if(option&&!option.disabled)option.click();
      }
    }
    const anchor=card||(!pending.hidden?pending:entryDD.field);
    const frame=window.requestAnimationFrame?.bind(window)||setTimeout;
    frame(()=>frame(()=>{
      if(anchor.isConnected&&window.tolfIosManual?.client()==="native")
        anchor.scrollIntoView?.({block:"start",behavior:"instant"});
    }));
  }
  link.addEventListener("click",event=>{
    if(!event.defaultPrevented&&!openInstall&&currentPlatform==="ios"&&window.tolfIosManual?.client()==="native"&&window.tolfIosManual.active())rememberInstall(null);
  });
  window.addEventListener("tolf:account-state",resumeInstall);
  window.addEventListener("pageshow",event=>{
    if(window.history?.state?.ikeInstallReturn)resumeInstall();
    else if(event.persisted){routeRetry=1;sync();}
  });
  let routeAccount,routeLang,routePlatform,routeGeneration=0,routeRetry=0;
  async function showRoute(show) {
    const account=show && window.tolfAccountState;
    const platform=typeof currentPlatform==="undefined"?"ios":currentPlatform;
    if(account===routeAccount && routeLang===lang() && routePlatform===platform && (!routeRetry || Date.now()<routeRetry))return;
    if(routePlatform!==platform){requestId="";deviceName.value="";latest=null;}
    const gen=++routeGeneration;
    routeAccount=account;routeLang=lang();routePlatform=platform;routeRetry=0;
    if(lastOwner!==account){latest=null;requestId="";deviceName.value="";lastOwner=account;}
    supported=false;nameRow.hidden=true;
    clearPending();routePanel.hidden=true;routePanel.replaceChildren();
    if(!account)return;
    const current=()=>gen===routeGeneration && window.tolfAccountState===account && currentPlatform===platform;
    const read=()=>apiRequest(routePath,{cache:"no-store",timeoutMs:8000});
    let state;
    try{state=await read();}catch{if(current())routeRetry=Date.now()+15000;return;}
    if(!current())return;
    if(!state.enabled||(platform==="android"&&!state.androidEnabled)){revealInstall();return;}
    const t=routeLabels[lang()]||routeLabels.en;
    const make=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
    const editor=routeEditor(state,make,t,false);
    const {select,reset}=editor;
    const label=make("label","🇷🇺 "+t[11]);label.append(select);
    const save=make("button",t[7]), status=make("p",""), note=make("p","");
    save.type="button";save.className="secondary";status.setAttribute("role","status");
    const update=()=>editor.update(save,note);
    select.onchange=()=>{update();status.textContent="";};
    update();
    if(!state.confirmed)status.textContent=t[10];
    const w=wordsForDevice();
    supported=Array.isArray(state.devices);
    nameCaption.textContent=w[0];deviceName.placeholder=platform==="android"?({ru:"Например, Samsung",lv:"Piemēram, Samsung"}[lang()]||"For example, Samsung"):w[1];
    nameRow.hidden=!supported||!(bundleSelected()||platform==="android");
    if(supported){
      state.devices=state.devices.filter(d=>(d.platform||"ios")===platform);
      renderPending(state.devices.filter(d=>d.installPending),make,current);
      state.devices=state.devices.filter(d=>!d.installPending);
    }
    const showShared=platform==="ios"&&state.sharedEnabled===true&&state.revision!=="initial";
    if(!showShared&&!state.devices?.length){revealInstall();return;}
    routePanel.append(make("summary",t[0]));
    const controls=[label,note,save,reset,status];
    if(supported&&state.devices.length){
      const shared=document.createElement("details");
      shared.className="ike-device-card";
      shared.append(make("summary",w[9]),make("p",w[10]),...controls);
      renderDevices(routePanel,state,make,t,()=>{
        if(showShared)shared.replaceWith(...controls);
        else routePanel.hidden=true;
      });
      if(showShared)routePanel.append(shared);
    }else routePanel.append(...controls);
    routePanel.hidden=false;
    revealInstall();
    editor.bind(save,async mode=>{
      if(!current()||select.disabled)return;
      reset.disabled=save.disabled=select.disabled=true;status.textContent=t[8];
      const finish=window.tolfProgress?.("route");
      try{
        let next=await apiRequest(routePath,{method:"POST",timeoutMs:9000,body:JSON.stringify({mode,revision:state.revision})});
        const revision=next.revision;
        for(let i=0;i<10 && current() && !next.confirmed;i++){
          await new Promise(resolve=>setTimeout(resolve,1100));
          if(!current())return;
          next=await read();
          if(next.revision!==revision)throw Error("changed");
        }
        if(!current())return;
        if(!next.confirmed)throw Error("pending");
        Object.assign(state,next);editor.sync();
        status.textContent=t[9];reset.disabled=select.disabled=false;update();
      }catch{if(current()){status.textContent=t[10];routeRetry=Date.now()+12000;}}
      finally{finish?.();}
    });
  }
  let panelLanguage="";
  function renderBundlePanel(show) {
    document.body.classList.toggle("ike-four-selected",show);
    nameRow.hidden=!supported||!(show||(routePlatform==="android"&&chosenEntry()));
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
    const offerAndroid=p==="android"&&setupMode==="manual"&&transport==="ikev2";
    showRoute(offerBundle||offerAndroid);
    if (offerBundle||offerAndroid) loadBundleOptions();
    if (supportsBundle()) allowed.push("all");
    renderBundlePanel(bundleSelected());
    const pending=!windowsPointsEnabled()&&!shadowrocket&&(!current||!allowed.includes(current));
    entryDD.field.hidden=windowsPointsEnabled()||Boolean(shadowrocket)||!transport;
    document.getElementById("vpnCard").classList.toggle("manual-entry-pending",pending);
    for(const element of document.querySelectorAll("#anyConnectAccess,.vpn-profile-actions,#windowsPanel")){
      element.inert=pending;
    }
    entryDD.render([{value:"",label:tr().chooseEntry,disabled:true},...((offerBundle||offerAndroid&&supported)?[{value:"all",label:(allCopy[lang()]||allCopy.en)[0],disabled:!supportsBundle()}]:[]),...["riga","moscow","us","spb"].map(x=>({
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

