/* Browser-local file generation. Never send or persist generated files. */
(() => {
  'use strict';
  const nodes = Object.freeze([
    Object.freeze({name:'TOLF_Moscow', host:'oc.tolf.is', port:4443}),
    Object.freeze({name:'TOLF_Riga', host:'oc-riga.tolf.is', port:443}),
    Object.freeze({name:'TOLF_New_York', host:'oc-us-moscow.tolf.is', port:4443}),
    Object.freeze({name:'TOLF_Saint_Petersburg', host:'oc-spb.tolf.is', port:4443})
  ]);
  // Preserve the on-device-tested, unquoted node syntax. Do not guess escaping
  // for delimiters: those accounts import the same file and enter the password in-app.
  function supportsPassword(value) {
    return typeof value === 'string' && value.length > 0 && value === value.trim() &&
      !/[,;#"'\\\s\u0000-\u001f\u007f\u2028\u2029]/u.test(value);
  }
  const healthCheck = 'url=https://captive.apple.com/hotspot-detect.html, interval=60, timeout=8';
  function build(username, password, manualPassword = false, directCountries = []) {
    if (!/^[a-z0-9][a-z0-9_.-]{2,31}$/.test(username)) throw new Error('invalid_username');
    if (!manualPassword && !supportsPassword(password)) throw new Error('manual_password_required');
    if (!Array.isArray(directCountries) || directCountries.some(country => !['RU','LV'].includes(country))) throw new Error('invalid_direct_country');
    const directRules = [];
    if (directCountries.includes('RU')) directRules.push(
      'DOMAIN-SUFFIX,ru,DIRECT', 'DOMAIN-SUFFIX,su,DIRECT', 'DOMAIN-SUFFIX,xn--p1ai,DIRECT',
      'DOMAIN-SET,https://files.tolf.is/SR/RU-1.txt,DIRECT',
      'DOMAIN-SET,https://files.tolf.is/SR/RU-2.txt,DIRECT',
      'DOMAIN-SET,https://files.tolf.is/SR/RU-3.txt,DIRECT'
    );
    if (directCountries.includes('LV')) directRules.push('DOMAIN-SUFFIX,lv,DIRECT');
    const lines = nodes.map(node => node.name+' = openconnect, '+node.host+', '+node.port+
      ', user='+username+', password='+(manualPassword?'':password)+', udp=1');
    return [
      '# TOLF Shadowrocket',
      manualPassword ? '# Enter the account password in each server before connecting.' : '# Contains your account password. Keep this file private.',
      '', '[General]', 'bypass-system = true',
      'skip-proxy = localhost, *.local, *.lan, *.home.arpa, 127.0.0.1, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16',
      'tun-excluded-routes = 127.0.0.0/8, 169.254.0.0/16, 224.0.0.0/4, 255.255.255.255/32',
      'dns-server = 10.254.0.53#proxy=TOLF', 'fallback-dns-server = 10.254.0.53#proxy=TOLF',
      'proxy-dns-server = system', 'dns-direct-system = true',
      'ipv6 = false', 'prefer-ipv6 = false', 'private-ip-answer = true',
      'icmp-auto-reply = true', 'udp-policy-not-supported-behaviour = REJECT',
      '', '[Proxy]', ...lines,
      '# TOLF-PROXY BEGIN v1',
      '# TOLF-PROXY END v1',
      '', '[Proxy Group]',
      'Moscow_First = fallback, TOLF_Moscow, TOLF_Saint_Petersburg, '+healthCheck,
      'Saint_Petersburg_First = fallback, TOLF_Saint_Petersburg, TOLF_Moscow, '+healthCheck,
      'TOLF = select, Moscow_First, Saint_Petersburg_First, TOLF_Riga, TOLF_New_York, select=0',
      '', '[Rule]',
      'DOMAIN-SUFFIX,tolf.is,DIRECT',
      'IP-CIDR,10.254.0.53/32,TOLF,no-resolve',
      '# TOLF-LAN BEGIN v1',
      '# TOLF-LAN END v1',
      'DOMAIN-SUFFIX,local,DIRECT', 'DOMAIN-SUFFIX,lan,DIRECT', 'DOMAIN-SUFFIX,home.arpa,DIRECT',
      'IP-CIDR,127.0.0.0/8,DIRECT,no-resolve', 'IP-CIDR,169.254.0.0/16,DIRECT,no-resolve',
      'IP-CIDR,10.0.0.0/8,DIRECT,no-resolve', 'IP-CIDR,172.16.0.0/12,DIRECT,no-resolve',
      'IP-CIDR,192.168.0.0/16,DIRECT,no-resolve', 'IP-CIDR,224.0.0.0/4,DIRECT,no-resolve',
      ...directRules, 'FINAL,TOLF', '', '[Host]', 'localhost = 127.0.0.1', '', '[MITM]', 'enable = false', ''
    ].join('\n');
  }
  function credentialsText(username, password) {
    return ['TOLF — https://vpn.tolf.is/auth/', 'Логин / Username: '+username,
      'Пароль / Password: '+password, ''].join('\r\n');
  }
  globalThis.TolfShadowrocketConfig = Object.freeze({fileName:'TOLF Shadowrocket.conf', nodes, supportsPassword, build, credentialsText});
})();
