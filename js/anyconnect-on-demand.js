(() => {
  const cities = ['moscow', 'riga', 'spb', 'us'];
  const labels = {
    ru: ['Подключаться по требованию', 'Точки входа для автоподключения', 'Москва', 'Рига', 'Санкт-Петербург', 'Нью-Йорк'],
    en: ['Connect on demand', 'Entry points for automatic connection', 'Moscow', 'Riga', 'Saint Petersburg', 'New York'],
    lv: ['Savienoties pēc pieprasījuma', 'Ieejas punkti automātiskam savienojumam', 'Maskava', 'Rīga', 'Sanktpēterburga', 'Ņujorka']
  };
  window.createAnyConnectOnDemand = () => {
    let enabled = false;
    const selected = new Set(cities);
    function profileUrl(base) {
      const value = cities.filter(city => selected.has(city)).join(',');
      return enabled && value ? base + '?on_demand=' + encodeURIComponent(value) : base;
    }
    function render(language, change = () => {}) {
      const copy = labels[language] || labels.en;
      const box = document.createElement('div');
      box.className = 'oc-demand-options';
      function checkbox(text, checked, update) {
        const label = document.createElement('label'), input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = checked;
        input.addEventListener('change', () => { update(input.checked); change(); });
        const caption = document.createElement('span');
        caption.textContent = text;
        label.append(input, caption);
        return label;
      }
      const group = document.createElement('fieldset'), legend = document.createElement('legend');
      legend.textContent = copy[1];
      group.append(legend);
      group.hidden = !enabled;
      box.append(checkbox(copy[0], enabled, on => { enabled = on; group.hidden = !on; }), group);
      cities.forEach((city, i) => group.append(checkbox(copy[i + 2], selected.has(city), on => {
        if (on) selected.add(city); else selected.delete(city);
      })));
      return box;
    }
    return {render, profileUrl};
  };
})();
