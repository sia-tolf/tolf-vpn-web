'use strict';
const API = 'https://api.tolf.is';
(() => {
  const el = id => document.getElementById(id);
  const label = 'sing-box Android';
  const base = '/oc/access/devices';
  const devices = new Map();
  let requestId, busy = false;
  function add(device) {
    if (device.platform !== 'android' || device.state !== 'active' || device.label !== label) return;
    if (!devices.has(device.id)) el('devices').add(new Option(label + ' · ' + device.username.slice(-8), device.id));
    devices.set(device.id, device);
    el('devices').value = device.id;
  }
  async function run(load) {
    if (busy) return;
    busy = true;
    el('controls').disabled = true;
    el('login').hidden = el('retry').hidden = true;
    const status = el('status'), start = Date.now();
    status.className = '';
    let stage = sbText('loading');
    const tick = () => status.textContent = stage + '… ' + Math.floor((Date.now()-start)/1000) + sbText('seconds');
    tick();
    const timer = setInterval(tick, 1000);
    const post = {method:'POST',timeoutMs:45000,cache:'no-store'};
    try {
      if (!window.forge) throw Error(sbText('module'));
      if (load) {
        const data = await apiRequest(base,{cache:'no-store',timeoutMs:20000});
        data.devices.forEach(add);
        status.textContent = '';
        return;
      }
      let device = devices.get(el('devices').value);
      if (!device) {
        stage = sbText('creating'); tick();
        requestId ||= crypto.randomUUID();
        const data = await apiRequest(base,{...post,body:JSON.stringify({platform:'android',label,requestId})});
        add(data.device);
        device = devices.get(data.device.id);
        if (!device) throw Error(sbText('inactive'));
        requestId = null;
      }
      stage = sbText('fetching'); tick();
      const grant = await apiRequest(base+'/'+encodeURIComponent(device.id)+'/import',post);
      if (grant.deviceId !== device.id || grant.username !== device.username ||
          !/^https:\/\/api\.tolf\.is\/oc\/access\/import\/[\w-]{43}\.p12$/.test(grant.certificateUrl))
        throw Error(sbText('mismatch'));
      const response = await fetch(grant.certificateUrl,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
      if (!response.ok) throw Error(sbText('http')+response.status+').');
      const bytes = await response.arrayBuffer();
      stage = sbText('building'); tick();
      const profile = makeProfile(bytes, grant, el('bypass').checked);
      const link = document.createElement('a');
      link.download = 'TOLF-Android.json';
      link.href = URL.createObjectURL(new Blob([JSON.stringify(profile,null,2)],{type:'application/json'}));
      document.body.append(link); link.click(); link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      status.textContent = sbText('done');
    } catch (e) {
      status.className = 'error';
      if ([401,403].includes(e.status)) {
        el('login').hidden = false;
        status.textContent = sbText('signin');
      } else if (e.message === 'Device limit reached') status.textContent = sbText('limit');
      else if (e.status) status.textContent = stage + sbText('server')+e.status+'.';
      else if (e.name === 'TimeoutError' || e.message === 'Request timed out') status.textContent = stage+sbText('timeout');
      else status.textContent = stage+' — '+(e.name === 'TypeError' ? sbText('network') : e.message);
      el('retry').hidden = !load;
    } finally {
      clearInterval(timer);
      busy = false;
      el('controls').disabled = !el('retry').hidden || !el('login').hidden;
    }
  }
  el('download').onclick = () => run(false);
  el('retry').onclick = () => run(true);
  run(true);
})();
