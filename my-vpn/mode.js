(() => {
  const params = new URLSearchParams(location.search);
  const mode = params.get('mode');
  if (mode === 'manual' || mode === 'quick') window.tolfSetupMode?.select(mode);
  if (params.get('ocDevice') && !mode) window.tolfSetupMode?.select('manual');
  document.title = 'TOLF · ' + ({ru:'Настройка VPN',en:'VPN setup',lv:'VPN iestatīšana'}[document.documentElement.lang] || 'VPN');
})();
