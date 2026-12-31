(() => {
  const links = document.querySelectorAll('a.support-chat');
  const words = {
    en: ['Chat', 'Open support chat in a new tab'],
    ru: ['Чат', 'Открыть чат поддержки в новой вкладке'],
    lv: ['Čats', 'Atvērt atbalsta tērzēšanu jaunā cilnē']
  };
  function render() {
    const language = document.documentElement.lang;
    const lang = Object.hasOwn(words,language) ? language : 'en';
    for (const link of links) {
      link.href = 'https://tolf.is/' + lang + '/#support';
      link.textContent = words[lang][0];
      link.title = words[lang][1];
      link.setAttribute('aria-label', link.title);
    }
  }
  new MutationObserver(render).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  render();
})();
