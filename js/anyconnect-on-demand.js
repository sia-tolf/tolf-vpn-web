(() => {
  const cities = ['moscow', 'riga', 'spb', 'us'];
  const labels = {
    ru: ['Разрешить пользователю управлять возможностью Always Connect', 'Точки входа с управлением Always Connect', 'Москва', 'Рига', 'Санкт-Петербург', 'Нью-Йорк'],
    en: ['Allow the user to manage Always Connect', 'Entry points with Always Connect controls', 'Moscow', 'Riga', 'Saint Petersburg', 'New York'],
    lv: ['Atļaut lietotājam pārvaldīt funkciju Always Connect', 'Ieejas punkti ar Always Connect vadību', 'Maskava', 'Rīga', 'Sanktpēterburga', 'Ņujorka']
  };
  const help = {
    ru: ['Как управлять Always Connect в iOS?',
      'Откройте «Настройки» → «Основные» → «VPN и управление устройством» → «VPN».',
      'Нажмите ⓘ справа от нужной точки входа, например TOLF AnyConnect — Riga.',
      'Включайте или выключайте переключатель «Подключение по требованию» (Connect On Demand) по своему усмотрению. При обновлении профиля iOS может сохранить прежнее состояние переключателя.'],
    en: ['How to manage Always Connect in iOS?',
      'Open Settings → General → VPN & Device Management → VPN.',
      'Tap ⓘ next to the entry point, for example TOLF AnyConnect — Riga.',
      'Turn Connect On Demand on or off as needed. When updating a profile, iOS may retain the previous switch state.'],
    lv: ['Kā pārvaldīt funkciju Always Connect iOS iestatījumos?',
      'Atveriet iestatījumus: Settings → General → VPN & Device Management → VPN.',
      'Pieskarieties ⓘ blakus vajadzīgajam ieejas punktam, piemēram, TOLF AnyConnect — Riga.',
      'Ieslēdziet vai izslēdziet slēdzi “Connect On Demand” pēc vajadzības. Atjauninot profilu, iOS var saglabāt iepriekšējo slēdža stāvokli.']
  };
  const messages = {
    ru: ['Сохраняем выбор…', 'Не удалось сохранить выбор. Повторить', 'Выбор сохранён для следующей установки профиля. Состояние On Demand проверяйте в настройках iOS.'],
    en: ['Saving selection…', 'Could not save your selection. Retry', 'Selection saved for the next profile installation. Check the On Demand state in iOS Settings.'],
    lv: ['Saglabā izvēli…', 'Neizdevās saglabāt izvēli. Mēģināt vēlreiz', 'Izvēle saglabāta nākamajai profila instalēšanai. Pārbaudiet On Demand stāvokli iOS iestatījumos.']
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
