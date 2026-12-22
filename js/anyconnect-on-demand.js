(() => {
  const cities = ['moscow', 'riga', 'spb', 'us'];
  const labels = {
    ru: ['Подключаться всегда', 'Точки входа для автоподключения', 'Москва', 'Рига', 'Санкт-Петербург', 'Нью-Йорк'],
    en: ['Always connect', 'Entry points for automatic connection', 'Moscow', 'Riga', 'Saint Petersburg', 'New York'],
    lv: ['Vienmēr izveidot savienojumu', 'Ieejas punkti automātiskam savienojumam', 'Maskava', 'Rīga', 'Sanktpēterburga', 'Ņujorka']
  };
  const help = {
    ru: ['Как отключить режим «Подключаться всегда» в iOS?',
      'Откройте «Настройки» → «Основные» → «VPN и управление устройством» → «VPN».',
      'Нажмите ⓘ справа от нужной точки входа, например TOLF AnyConnect — Riga.',
      'В iOS этот переключатель называется «Подключение по требованию» (Connect On Demand). Выключите его. Если VPN сейчас подключён, отключите его в Cisco Secure Client.'],
    en: ['How to disable Always connect in iOS?',
      'Open Settings → General → VPN & Device Management → VPN.',
      'Tap ⓘ next to the entry point, for example TOLF AnyConnect — Riga.',
      'In iOS, this switch is called Connect On Demand. Turn it off. If the VPN is currently connected, disconnect it in Cisco Secure Client.'],
    lv: ['Kā iOS iestatījumos izslēgt režīmu “Vienmēr izveidot savienojumu”?',
      'Atveriet iestatījumus: Settings → General → VPN & Device Management → VPN.',
      'Pieskarieties ⓘ blakus vajadzīgajam ieejas punktam, piemēram, TOLF AnyConnect — Riga.',
      'iOS iestatījumos šī slēdža nosaukums ir “Connect On Demand”. Izslēdziet to. Ja VPN pašlaik ir savienots, atvienojiet to lietotnē Cisco Secure Client.']
  };
  const messages = {
    ru: ['Сохраняем выбор…', 'Не удалось сохранить выбор. Повторить', 'Выбор сохранён. Чтобы применить его на iPad, установите профиль.'],
    en: ['Saving selection…', 'Could not save your selection. Retry', 'Selection saved. Install the profile to apply it on your iPad.'],
    lv: ['Saglabā izvēli…', 'Neizdevās saglabāt izvēli. Mēģināt vēlreiz', 'Izvēle saglabāta. Lai to lietotu iPad, instalējiet profilu.']
  };
  window.createAnyConnectOnDemand = (initial, persist) => {
    let enabled = initial?.enabled === true;
    const selected = new Set(initial?.cities || cities);
    let status = '', redraw = () => {}, pending = null, saving = false;
    async function save() {
      if (!persist) return;
      pending = {enabled, cities: cities.filter(city => selected.has(city))};
      if (saving) return;
      saving = true;
      status = 'pending';
      redraw();
      // Serialize changes to keep rapid checkbox taps in order.
      while (pending) {
        const value = pending;
        pending = null;
        try {
          await persist(value);
          status = 'saved';
        } catch {
          status = 'failed';
        }
      }
      saving = false;
      redraw();
    }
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
        input.addEventListener('change', () => { update(input.checked); change(); save(); });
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
      const [title, ...steps] = help[language] || help.en;
      const note = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = title;
      const list = document.createElement('ol');
      for (const step of steps) {
        const item = document.createElement('li');
        item.textContent = step;
        list.append(item);
      }
      note.append(summary, list);
      group.append(note);
      if (persist) {
        const text = messages[language] || messages.en;
        const feedback = document.createElement('p');
        feedback.className = 'oc-note';
        feedback.setAttribute('role', 'status');
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'oc-action secondary';
        retry.textContent = text[1];
        retry.addEventListener('click', save);
        redraw = () => {
          feedback.hidden = !status || status === 'failed';
          feedback.textContent = status === 'saved' ? text[2] : text[0];
          retry.hidden = status !== 'failed';
        };
        redraw();
        box.append(feedback, retry);
      }
      return box;
    }
    return {render, profileUrl};
  };
})();
