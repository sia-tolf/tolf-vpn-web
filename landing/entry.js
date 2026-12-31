// Route previously issued links before the welcome screen starts loading.
// The invitation stays in the URL fragment until the setup app consumes it.
(() => {
  const url = new URL(location.href);
  const p = url.searchParams;
  const invitation = new URLSearchParams(location.hash.slice(1)).has('invite');
  const manual = p.get('client') === 'shadowrocket' || p.has('ocDevice') ||
    p.get('via') === 'telegram' || p.get('ui') === '20260918-1' ||
    ['#vpnCard','#signedOutCard'].includes(url.hash) || p.get('mode') === 'manual';
  if (invitation || manual || p.get('link') === 'existing') {
    url.pathname = '/my-vpn/';
    if (manual) p.set('mode','manual');
    location.replace(url.href);
  } else if (['signin','signup'].includes(p.get('action'))) {
    url.pathname = '/auth/';
    p.set('from','vpn');
    p.set('mode', p.get('action'));
    p.set('next', 'vpn');
    p.delete('action');
    location.replace(url.href);
  }
})();
