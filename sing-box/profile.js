'use strict';
// Local conversion only. Never persist the PKCS#12, its password or the resulting profile.
function makeProfile(bytes, grant, bypass = false) {
  const {pki, pkcs12, asn1, util} = forge;
  const bundle = pkcs12.pkcs12FromAsn1(asn1.fromDer(util.createBuffer(new Uint8Array(bytes))), true, grant.password);
  const bags = type => bundle.getBags({bagType:type})[type];
  const key = bags(pki.oids.pkcs8ShroudedKeyBag)[0]?.key;
  const cert = bags(pki.oids.certBag).map(b => b.cert).find(c =>
    c?.subject.getField('CN')?.value === grant.username && key &&
    c.publicKey.n.equals(key.n) && c.publicKey.e.equals(key.e));
  if (!cert || cert.validity.notAfter <= new Date()) throw Error('Сертификат недействителен или не соответствует устройству.');
  const hosts = {
    moscow:['oc.tolf.is:4443'], riga:['oc-riga.tolf.is:443'],
    spb:['oc-spb.tolf.is:4443'], us:['oc-us.tolf.is:4443','oc-us-moscow.tolf.is:4443']
  };
  const endpoints = Object.keys(hosts).map(tag => {
    const host = grant.connections.find(c => c.id === tag)?.host;
    if (!hosts[tag].includes(host)) throw Error('Проверьте список серверов TOLF. Не удалось подтвердить адрес для ' + tag);
    return {type:'openconnect',tag,server:'https://' + host,flavor:'anyconnect',username:grant.username,
      tls:{server_name:host.split(':')[0],client_certificate:pki.certificateToPem(cert),
        client_key:pki.privateKeyInfoToPem(pki.wrapRsaPrivateKey(pki.privateKeyToAsn1(key)))}};
  });
  const direct = ['tolf.is','local','lan','home.arpa'];
  if (bypass) direct.push('ru','su','xn--p1ai');
  return {
    log:{level:'warn'},
    dns:{servers:[{type:'local',tag:'system'},{type:'udp',tag:'tolf-dns',server:'10.254.0.53',detour:'TOLF'}],
      rules:[{domain_suffix:direct,server:'system'}],final:'tolf-dns',strategy:'ipv4_only',reverse_mapping:true},
    inbounds:[{type:'tun',tag:'tun-in',address:['172.19.0.1/30','fdfe:dcba:9876::1/126'],
      mtu:1380,stack:'mixed',auto_route:true,strict_route:true}],
    endpoints,
    outbounds:[
      {type:'selector',tag:'TOLF',outbounds:['Auto',...Object.keys(hosts)],default:'Auto',interrupt_exist_connections:true},
      {type:'urltest',tag:'Auto',outbounds:['moscow','spb'],url:'https://www.gstatic.com/generate_204',interval:'3m',tolerance:80},
      {type:'direct',tag:'direct'}
    ],
    route:{auto_detect_interface:true,default_domain_resolver:'system',rules:[
      {action:'sniff'},{protocol:'dns',action:'hijack-dns'},
      {domain_suffix:direct,outbound:'direct'},{ip_cidr:['10.254.0.53/32'],outbound:'TOLF'},
      {ip_is_private:true,outbound:'direct'},{ip_version:6,action:'reject'}
    ],final:'TOLF'}
  };
}
if (typeof module !== 'undefined') module.exports = makeProfile;
