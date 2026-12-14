(() => {
  'use strict';
  const parent = document.querySelector('#vpnCard .card-content');
  if (!parent) return;
  const panel = document.createElement('details');
  panel.id = 'wgRiga';
  panel.hidden = true;
  panel.innerHTML = `<summary>WireGuard <small>· Riga</small></summary>
    <p data-w="intro"></p>
    <p><a href="https://apps.apple.com/app/id6794257189" target="_blank" rel="noopener">Clash · iOS</a> &nbsp; <a href="https://github.com/concord-net/FlClash/releases" target="_blank" rel="noopener">FlClash · Android</a></p>
    <details class="wg-existing" hidden>
      <summary data-w="oldTitle"></summary>
      <p data-w="oldScope"></p>
      <button type="button" class="secondary" data-w="oldCopy"></button>
      <p class="wg-result" aria-live="polite"></p>
      <pre class="wg-source" hidden></pre>
      <p data-w="oldSteps"></p>
    </details>
    <p data-w="help"></p>
    <div class="wg-actions">
      <button type="button" class="primary" data-w="install" disabled hidden></button>
      <button type="button" class="secondary" data-w="create" disabled></button>
    </div>
    <button class="wg-copy" type="button" data-w="copy" disabled hidden></button>
    <p class="wg-hint" aria-live="polite"></p>
    <p role="status"></p><div class="wg-list"></div>`;
  parent.append(panel);
  const words = {
    ru: {
      intro:'Новые профили · В режиме Rule сайты .lv и их поддомены открываются напрямую и видят ваш обычный IP. Остальные сайты открываются через Ригу (IPv4). Нужна поддержка AmneziaWG 3.1.',
      oldTitle:'Добавить .lv без нового ключа',
      oldScope:'Для старого профиля можно добавить модуль. Пока он включён, правило .lv действует во всех профилях Clash на устройстве. Новый профиль создавать не нужно.',
      oldCopy:'Скопировать модуль .lv',
      oldDone:'Модуль скопирован.',
      oldManual:'Выделите и скопируйте весь текст ниже.',
      oldSteps:'В Clash откройте Profiles → Modules. В разделе Add Module нажмите кнопку вставки рядом с Module Link. Отключить модуль можно в Modules.',
      help:'Для каждого устройства создайте отдельный профиль. Не пересылайте файл или ссылку.',
      ios:'Нажмите «Открыть», только если Safari показывает Clash. Если предложено другое приложение, нажмите «Отмена» и воспользуйтесь копированием ссылки или файлом YAML. Правила TOLF включены.',
      copy:'Скопировать ссылку для Clash',
      copied:'Ссылка скопирована. Откройте Clash → Profiles → Add Profile и вставьте её в поле ссылки. Нажмите Add.',
      copyError:'Копирование недоступно. Скачайте YAML и откройте его в Clash через Profiles → Import File.',
      install:'Установить в Clash', opening:'Открывайте ссылку только в Clash.',
      retry:'Повторить подготовку ссылки', fallback:'Прямую установку подготовить не удалось. Можно скачать YAML.',
      create:'Скачать YAML', revoke:'Отозвать', ask:'Отключить этот профиль в Риге?',
      wait:'Активация…', ready:'Готов', seen:'Последнее подключение', limit:'Достигнут лимит в 10 профилей.',
      offline:'Рига временно недоступна', error:'Проверьте список профилей и повторите попытку.', revoked:'Запрос принят. Отключение займёт до минуты.'
    },
    en: {
      intro:'New profiles · In Rule mode, .lv sites and their subdomains connect directly and see your usual IP. Other sites go through Riga (IPv4). Requires AmneziaWG 3.1 support.',
      oldTitle:'Add .lv without a new key',
      oldScope:'For an older profile, you can add a module. While enabled, it sends .lv traffic directly for all Clash profiles on this device. You can keep your existing profile.',
      oldCopy:'Copy .lv module',
      oldDone:'Module copied.',
      oldManual:'Select and copy all the text below.',
      oldSteps:'Open Profiles → Modules in Clash. Under Add Module, tap the paste button next to Module Link. You can turn the module off in Modules.',
      help:'Create a separate profile for each device. Keep files and links private.',
      ios:'Tap Open only if Safari shows Clash. If another app appears, tap Cancel and copy the link or download the YAML file. TOLF rules are included.',
      copy:'Copy link for Clash',
      copied:'Link copied. Open Clash → Profiles → Add Profile, paste the link in the URL field and tap Add.',
      copyError:'Copy unavailable. Download the YAML file and open it in Clash via Profiles → Import File.',
      install:'Install in Clash', opening:'Open this link only in Clash.',
      retry:'Retry install link', fallback:'Direct installation is unavailable. You can download the YAML file.',
      create:'Download YAML', revoke:'Revoke', ask:'Disconnect this Riga profile?',
      wait:'Activating…', ready:'Ready', seen:'Last handshake', limit:'The 10 profile limit has been reached.',
      offline:'Riga temporarily unavailable', error:'Check your profiles and try again.', revoked:'Request received. Disconnection may take up to one minute.'
    }
  };
  const lang = () => document.documentElement.lang.startsWith('ru') ? 'ru' : 'en';
  const t = k => words[lang()][k];
  // Older one-time installs have no server copy of the private key.
  // This optional, public rules-only module needs no profile download.
  const lvModule="#!name=TOLF · .lv DIRECT\n#!desc=Connect directly to .lv domains and their subdomains in all Clash profiles.\n\n[Rule]\nDOMAIN-SUFFIX,lv,DIRECT\n";
  const existing=panel.querySelector('.wg-existing');
  const result=existing.querySelector('.wg-result');
  const source=existing.querySelector('.wg-source');
  const lvSince=1797269264; // First server rollout of the built-in .lv rule (UTC).
  let older=false;
  existing.querySelector('button').onclick=async()=>{
    if (!signed || existing.hidden) return;
    try {
      await navigator.clipboard.writeText(lvModule);
      source.hidden=true;
      result.textContent=t('oldDone');
    } catch {
      source.textContent=lvModule;
      source.hidden=false;
      result.textContent=t('oldManual');
    }
  };
  const issue = panel.querySelector('[data-w=create]');
  const install = panel.querySelector('[data-w=install]');
  const copy = panel.querySelector('[data-w=copy]');
  const hint = panel.querySelector('.wg-hint');
  const ios = () => typeof currentPlatform !== 'undefined' && currentPlatform === 'ios';
  let pending = null, loading = false, failed = false, generation = 0, launching = false;
  function resetLink() {
    generation++;
    pending=null; loading=false; failed=false; launching=false;
    hint.textContent='';
    copy.disabled=install.disabled=true;
  }
  function platform() {
    existing.hidden=!ios() || !older;
    install.hidden=!ios();
    copy.hidden=!ios() || failed || typeof navigator.clipboard?.writeText!=='function';
    issue.className=ios() ? 'secondary' : 'primary';
    panel.querySelector('[data-w=help]').textContent=(ios()?t('ios')+' ':'')+t('help');
    install.textContent=t(failed ? 'retry' : 'install');
  }
  let knownIDs = new Set();
  async function prepare() {
    platform();
    if (!ios() || !signed || busy || issue.disabled || !panel.open || document.hidden || launching) {
      copy.disabled=install.disabled=true;
      return;
    }
    if (failed || (pending && pending.until>Date.now()+15000)) {
      copy.disabled=install.disabled=false;
      return;
    }
    if (loading) return;
    pending=null; loading=true; copy.disabled=install.disabled=true;
    const run=++generation;
    const start=Date.now();
    try {
      const data=await (await request('clash-link','POST')).json();
      if (run!==generation) return;
      if (!/^[A-Za-z0-9_-]{43}$/.test(data.ticket) || data.ttl!==300) throw Error();
      const url=API+'/wireguard/TOLF-Riga.yaml?ticket='+data.ticket;
      pending={ids:knownIDs,uri:'clashmeta://install-config?rules=original&url='+encodeURIComponent(url),until:start+300000};
      hint.textContent='';
    } catch (error) {
      if (run!==generation) return;
      failed=true;
      hint.textContent=t('fallback');
    } finally {
      if (run===generation) {
        loading=false;
        copy.disabled=install.disabled=issue.disabled || busy || !signed;
        platform();
      }
    }
  }
  // Use the entire import URI so that Clash retains rules=original on paste.
  // Never send the install URL to the system to resolve when copying.
  copy.onclick=async()=>{
    if (!signed || busy || issue.disabled || !ios() || launching || copy.disabled) return;
    if (!pending || pending.until<=Date.now()) {
      resetLink();
      prepare();
      return;
    }
    const run=generation;
    try {
      await navigator.clipboard.writeText(pending.uri);
      if (run===generation) hint.textContent=t('copied');
    } catch {
      if (run===generation) hint.textContent=t('copyError');
    }
  };
  // Prepare an expiring grant while the panel is open. Safari needs a direct
  // user gesture for the custom scheme. No private key or URL is put in the DOM.
  install.onclick=()=>{
    if (!signed || busy || issue.disabled || !ios() || launching) return;
    if (!pending || pending.until<=Date.now()) {
      resetLink();
      prepare();
      return;
    }
    const uri=pending.uri;
    // If the user cancels Safari's app prompt, the same unredeemed
    // grant remains available for an explicit paste into Clash.
    launching=true;
    issue.disabled=copy.disabled=install.disabled=true;
    hint.textContent=t('opening');
    const run=++generation;
    setTimeout(()=>{
      if (run===generation && launching && !document.hidden) {
        launching=false;
        refresh();
      }
    },1600);
    window.location.assign(uri);
  };
  const status = panel.querySelector('[role=status]');
  const list = panel.querySelector('.wg-list');
  let epoch = 0, busy = false, timer, signed = false;
  function translate() {
    panel.querySelectorAll('[data-w]').forEach(el => el.textContent = t(el.dataset.w));
    platform();
  }
  async function request(path, method='GET') {
    const response = await fetch(API + '/wireguard/' + path, {credentials:'include', cache:'no-store', method, signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw response.status;
    return response;
  }
  async function refresh() {
    clearTimeout(timer);
    if (!signed || busy || launching) return;
    const token = ++epoch;
    try {
      const data = await (await request('devices')).json();
      if (token !== epoch) return;
      if (pending && data.devices.some(d=>!pending.ids.has(d.id))) resetLink();
      knownIDs = new Set(data.devices.map(d=>d.id));
      older = data.devices.some(d=>d.created<lvSince);
      existing.hidden=!ios() || !older;
      list.replaceChildren();
      panel.hidden = false;
      issue.disabled = !data.ready || data.devices.length >= 10;
      if (issue.disabled) resetLink();
      else prepare();
      status.textContent = !data.ready ? t('offline') : issue.disabled ? t('limit') : '';
      for (const device of data.devices) {
        const row = document.createElement('div');
        const label = document.createElement('span');
        const date = n => new Date(n*1000).toLocaleString(lang());
        label.textContent = 'Riga · ' + date(device.created) + ' · ' + device.id.slice(-4);
        const state = document.createElement('small');
        state.textContent = device.handshake ? t('seen') + ' · ' + date(device.handshake) : t(device.synced ? 'ready' : 'wait');
        label.append(state);
        const remove = document.createElement('button');
        remove.type='button'; remove.className='secondary'; remove.textContent=t('revoke');
        remove.onclick=()=>{ if (confirm(t('ask'))) change(device.id); };
        row.append(label,remove); list.append(row);
      }
    } catch (error) {
      if (token !== epoch) return;
      if ([401,403].includes(error)) { resetLink(); panel.hidden=true; list.replaceChildren(); return; }
      issue.disabled=copy.disabled=install.disabled=true; status.textContent=t('error');
    }
    if (panel.open && !document.hidden) timer=setTimeout(refresh,10000);
  }
  async function change(id) {
    if (busy || !signed || launching) return;
    busy=true;
    const token=++epoch;
    issue.disabled=copy.disabled=install.disabled=true;
    let message='';
    try {
      const response=await request(id ? 'revoke/'+id : 'issue','POST');
      if (id) message=t('revoked');
      else {
        const blob=await response.blob();
        if (token!==epoch || !blob.size) return;
        const link=document.createElement('a');
        const url=URL.createObjectURL(blob);
        link.href=url;
        link.download='TOLF-Riga-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.yaml';
        document.body.append(link); link.click(); link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      }
    } catch (error) { message=t(error===409?'limit':'error'); }
    finally {
      if (token===epoch) {
        busy=false;
        await refresh();
        if (message && signed) status.textContent=message;
      }
    }
  }
  function account(data) {
    ++epoch; clearTimeout(timer); busy=false; resetLink();
    older=false; existing.hidden=true; existing.open=false;
    source.hidden=true; result.textContent='';
    signed=!!data?.authenticated;
    panel.hidden=true; panel.open=false; list.replaceChildren(); status.textContent='';
    if (signed) refresh();
  }
  translate();
  issue.onclick=()=>change();
  panel.ontoggle=()=>{ if (panel.open) refresh(); else clearTimeout(timer); };
  window.addEventListener('tolf:account-state',e=>account(e.detail));
  function resume() {
    if (document.hidden || !signed) return;
    if (launching) resetLink();
    if (panel.open) refresh();
  }
  window.addEventListener('vpnplatformchange',()=>{resetLink(); platform(); if (panel.open) refresh();});
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pagehide',()=>{resetLink(); clearTimeout(timer);});
  window.addEventListener('pageshow',resume);
  new MutationObserver(()=>{translate(); if (panel.open) refresh();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  account(window.tolfAccountState);
})();
