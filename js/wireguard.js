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
    <p data-w="help"></p><button type="button" class="primary" data-w="create"></button>
    <p role="status"></p><div class="wg-list"></div>`;
  parent.append(panel);
  const words = {
    ru: {
      intro:'Рига · IPv4. В режиме «Правила» весь трафик, который обрабатывает клиент, идёт через Ригу. Нужна поддержка AmneziaWG 3.1.',
      help:'Создайте отдельный профиль для каждого устройства. Сохраните YAML в «Файлы», импортируйте его в приложение и включите VPN. Файл содержит личный ключ и доступен только при создании. Не пересылайте его.',
      create:'Создать и скачать YAML', revoke:'Отозвать', ask:'Отключить этот профиль в Риге?',
      wait:'Активация…', ready:'Готов', seen:'Последнее подключение', limit:'Достигнут лимит в 10 профилей.',
      offline:'Рига временно недоступна', error:'Проверьте список профилей и повторите попытку.', revoked:'Запрос принят. Отключение займёт до минуты.'
    },
    en: {
      intro:'Riga · IPv4. Rule mode sends all traffic handled by the client through Riga. Requires AmneziaWG 3.1 support.',
      help:'Create one profile per device. Save the YAML to Files, import it in the app and enable VPN. It contains a private key and can only be downloaded once. Keep it private.',
      create:'Create and download YAML', revoke:'Revoke', ask:'Disconnect this Riga profile?',
      wait:'Activating…', ready:'Ready', seen:'Last handshake', limit:'The 10 profile limit has been reached.',
      offline:'Riga temporarily unavailable', error:'Check your profiles and try again.', revoked:'Request received. Disconnection may take up to one minute.'
    }
  };
  const lang = () => document.documentElement.lang.startsWith('ru') ? 'ru' : 'en';
  const t = k => words[lang()][k];
  const issue = panel.querySelector('button');
  const status = panel.querySelector('[role=status]');
  const list = panel.querySelector('.wg-list');
  let epoch = 0, busy = false, timer, signed = false;
  function translate() {
    panel.querySelectorAll('[data-w]').forEach(el => el.textContent = t(el.dataset.w));
  }
  async function request(path, method='GET') {
    const response = await fetch(API + '/wireguard/' + path, {credentials:'include', cache:'no-store', method, signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw response.status;
    return response;
  }
  async function refresh() {
    clearTimeout(timer);
    if (!signed || busy) return;
    const token = ++epoch;
    try {
      const data = await (await request('devices')).json();
      if (token !== epoch) return;
      list.replaceChildren();
      panel.hidden = false;
      issue.disabled = !data.ready || data.devices.length >= 10;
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
      if ([401,403].includes(error)) { panel.hidden=true; list.replaceChildren(); return; }
      issue.disabled=true; status.textContent=t('error');
    }
    if (panel.open && !document.hidden) timer=setTimeout(refresh,10000);
  }
  async function change(id) {
    if (busy || !signed) return;
    busy=true;
    const token=++epoch;
    issue.disabled=true;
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
    ++epoch; clearTimeout(timer); busy=false;
    signed=!!data?.authenticated;
    panel.hidden=true; panel.open=false; list.replaceChildren(); status.textContent='';
    if (signed) refresh();
  }
  translate();
  issue.onclick=()=>change();
  panel.ontoggle=()=>{ if (panel.open) refresh(); else clearTimeout(timer); };
  window.addEventListener('tolf:account-state',e=>account(e.detail));
  document.addEventListener('visibilitychange',()=>{if (panel.open && !document.hidden) refresh();});
  new MutationObserver(()=>{translate(); if (panel.open) refresh();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  account(window.tolfAccountState);
})();
