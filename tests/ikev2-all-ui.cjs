const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');

(async () => {
  const dom = new JSDOM(fs.readFileSync('my-vpn/index.html', 'utf8'), {runScripts:'outside-only'});
  const w = dom.window, d = w.document;
  try {
    d.documentElement.lang = 'ru';
    d.body.classList.add('manual-setup-open');
    w.currentPlatform = 'ios';
    w.getVpnTransport = () => 'ikev2';
    w.tolfIosManual = {active: () => true, client: () => 'native'};
    w.tolfMobileIkev2Ready = w.tolfMobileSpbReady = true;
    w.t = key => key;
    w.LOCAL_ID_DEFAULTS = {riga:'sr',moscow:'',us:'auto',spb:'auto'};
    w.LOCAL_ID_OPTIONS = {riga:{sr:'sr',ru:'ru',yt:'yt'},moscow:{'':'empty',ru:'ru'},us:{auto:'auto'},spb:{auto:'auto',yt:'yt'}};
    w.apiRequest = async () => ({localIds:{riga:['sr','ru'],moscow:['','ru'],us:['auto'],spb:['auto','yt']}});
    w.setInterval = fn => {w.sync = fn;};
    w.setInstallLink = () => {};
    w.eval(fs.readFileSync('js/vpn-compact-selectors.js','utf8'));
    await new Promise(resolve => setImmediate(resolve));
    w.sync();
    const menu = d.querySelector('#vpnEntryDropdown');
    assert.equal(w.tolfManualEntry.selected(),'');
    assert.equal(menu.querySelector('[data-value]:not(:disabled)').dataset.value,'all');
    menu.querySelector('[data-value="all"]').click();
    assert.equal(w.tolfManualEntry.selected(),'all');
    const panel = d.querySelector('.ike-bundle-options');
    assert(!panel.hidden && !panel.open);
    assert.match(panel.querySelector("summary .ike-local-id-explanation").textContent, /IKEv2/);
    const selects = [...panel.querySelectorAll('select')];
    assert.deepEqual(selects.map(s=>s.value), ['sr','','auto','auto']);
    assert(![...selects[0].options].some(o=>o.value==='yt'));
    assert.deepEqual(selects.map(s=>s.selectedOptions[0].textContent), ['SR','empty','auto','auto']);
    assert.equal(panel.lastElementChild.className,'ike-local-id-legend');
    assert(panel.lastElementChild.textContent.includes('Санкт-Петербург'));
    selects[3].value='yt';
    selects[3].dispatchEvent(new w.Event('change'));
    assert.equal(w.tolfIkeBundle.modes().spb,'yt');
    menu.querySelector('[data-value="riga"]').click();
    assert(panel.hidden);
    assert.equal(w.tolfManualEntry.selected(),'riga');
    console.log('PASS explicit bundle, city order, supported Local IDs, independent values, single city');
  } finally { dom.window.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
