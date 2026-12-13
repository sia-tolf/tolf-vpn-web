'use strict';
// Keep only the device ID locally. Always match it against the current account and app.
function androidAccess(label, onChange) {
  const key = 'tolf.android.device.' + label;
  const byId = id => document.getElementById(id);
  const devices = new Map();
  let current;
  function add(device) {
    if (device.platform !== 'android' || device.label !== label || device.state !== 'active') return;
    if (device.expires_at && !(Date.parse(device.expires_at) > Date.now())) return;
    devices.set(device.id, device);
  }
  function select(device, remember) {
    current = device;
    if (remember && device) {
      try { localStorage.setItem(key, device.id); } catch {}
    }
    byId('another').hidden = !device;
    const history = byId('previous');
    history.hidden = devices.size < 2;
    history.open = false;
    const list = byId('choices');
    list.replaceChildren();
    if (history.hidden) return;
    for (const entry of devices.values()) {
      const date = Date.parse(entry.created_at);
      const when = Number.isFinite(date) ? new Date(date).toLocaleDateString(document.documentElement.lang) + ' · ' : '';
      const name = when + entry.username.slice(-8);
      if (entry === device) {
        byId('current').textContent = name;
        continue;
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.onclick = () => {
        select(entry, true);
        onChange();
      };
      list.append(button);
    }
  }
  return {
    load(rows) {
      devices.clear();
      rows.forEach(add);
      let saved;
      try { saved = devices.get(localStorage.getItem(key)); } catch {}
      // The API returns devices in creation order.
      select(saved || Array.from(devices.values()).at(-1), false);
    },
    created(device) {
      add(device);
      if (!devices.has(device.id)) return false;
      select(device, true);
      return true;
    },
    get current() { return current; }
  };
}
