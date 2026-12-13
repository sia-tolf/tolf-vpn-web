'use strict';
const API = 'https://api.tolf.is';
(() => {
  const el = id => document.getElementById(id);
  const label = 'Throne Android';
  const base = '/oc/access/devices';
  const devices = new Map();
  let requestId, busy = false;
  function add(device) {
    if (device.platform !== 'android' || device.state !== 'active' || device.label !== label) return;
    if (!devices.has(device.id)) el('devices').add(new Option(label + ' · ' + device.username.slice(-8), device.id));
    devices.set(device.id, device);
    el('devices').value = device.id;
  }
  const subscriptions=new Map();
  const openAgain=el('openAgain');
  function clearLink(){
    openAgain.hidden=true;
    openAgain.removeAttribute('href');
  }
  function render(reset=false){
    const id=el('devices').value, active=subscriptions.has(id);
    if(reset)el('bypass').checked=subscriptions.get(id)===true;
    el('subscription').hidden=!active;
    el('save').hidden=!active||el('bypass').checked===subscriptions.get(id);
  }
  window.addEventListener('pagehide',clearLink);
  el('controls').addEventListener('change',event=>{
    clearLink();
    el('status').textContent='';
    render(event.target===el('devices'));
  });
  const installed=el('installed');
  function syncControls(){
    el('controls').disabled=busy || !installed.checked || !el('retry').hidden || !el('login').hidden;
  }
  installed.addEventListener('change',()=>{
    if(!installed.checked)clearLink();
    syncControls();
  });
  async function run(load,action='install') {
    if (busy || (!load && !installed.checked)) return;
    if(['save','revoke'].includes(action)&&!subscriptions.has(el('devices').value))return;
    clearLink();
    busy = true;
    installed.disabled = !load;
    syncControls();
    el('login').hidden = el('retry').hidden = true;
    const status = el('status'), start = Date.now();
    status.className = '';
    let stage = throneText('loading');
    const tick = () => status.textContent = stage + '… ' + Math.floor((Date.now()-start)/1000) + throneText('seconds');
    tick();
    const timer = setInterval(tick, 1000);
    const post = {method:'POST',timeoutMs:45000,cache:'no-store'};
    try {
      if (load) {
        const data = await apiRequest(base,{cache:'no-store',timeoutMs:20000});
        const links=await apiRequest('/throne/subscriptions',{cache:'no-store',timeoutMs:20000});
        subscriptions.clear();
        for(const [id,bypass] of Object.entries(links.subscriptions))subscriptions.set(id,bypass);
        data.devices.forEach(add);
        render(true);
        status.textContent = '';
        return;
      }
      let device = devices.get(el('devices').value);
      if (!device) {
        stage = throneText('creating'); tick();
        requestId ||= crypto.randomUUID();
        const data = await apiRequest(base,{...post,body:JSON.stringify({platform:'android',label,requestId})});
        add(data.device);
        device = devices.get(data.device.id);
        if (!device) throw Error(throneText('inactive'));
        requestId = null;
      }
      {
        stage=throneText(action==='install'?'prepareLink':action);tick();
        const bypass=el('bypass').checked;
        const data=await apiRequest(base+'/'+encodeURIComponent(device.id)+'/throne-subscription',{
          ...post,body:JSON.stringify({action,bypass})
        });
        if(action==='revoke'){
          subscriptions.delete(device.id);
          render();status.textContent=throneText('revoked');return;
        }
        if(!data.active)throw Error(throneText('mismatch'));
        subscriptions.set(device.id,bypass);render();
        if(action==='save'){status.textContent=throneText('saved');return;}
        if(!/^[A-Za-z0-9_-]{43}$/.test(data.token))throw Error(throneText('mismatch'));
        const url=API+'/throne-profile/'+data.token+'/TOLF.txt?lang='+document.documentElement.lang;
        openAgain.href='throne://addsub/'+btoa(url+'#TOLF');
        status.textContent='';
        openAgain.hidden=false;
        openAgain.click();
        return;
      }
    } catch (e) {
      status.className = 'error';
      if ([401,403].includes(e.status)) {
        el('login').hidden = false;
        status.textContent = throneText('signin');
      } else if (e.message === 'Device limit reached') status.textContent = throneText('limit');
      else if (e.status) status.textContent = stage + throneText('server')+e.status+'.';
      else if (e.name === 'TimeoutError' || e.message === 'Request timed out') status.textContent = stage+throneText('timeout');
      else status.textContent = stage+' — '+(e.name === 'TypeError' ? throneText('network') : e.message);
      el('retry').hidden = !load;
    } finally {
      clearInterval(timer);
      busy = false;
      installed.disabled=false;
      syncControls();
    }
  }
  el('launch').onclick = () => run(false,'install');
  el('save').onclick = () => run(false,'save');
  el('revoke').onclick = () => {if(confirm(throneText('confirm')))run(false,'revoke');};

  el('retry').onclick = () => run(true);
  run(true);
})();
