// Public services are identified by name. Never forward a fragment or an arbitrary URL.
(() => {
  'use strict';
  function landing(key, language) {
    const lang = ['ru', 'lv', 'en'].includes(language) ? language : 'en';
    switch (key) {
      case 'home': return 'https://tolf.is/' + lang + '/';
      case 'welcome': return 'https://vpn.tolf.is/?lang=' + lang;
      case 'dns': return 'https://smartdns.tolf.is/?lang=' + lang;
      default: return '';
    }
  }
  window.tolfLanding = landing;
})();
