(() => {
  const date = document.querySelector('#r-datum');
  const time = document.querySelector('#r-tijd');
  const hours = window.BENNYS_CONFIG.bedrijf.openingstijden;
  const now = window.BennysValidation.amsterdamNow();
  const days = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'];
  const format = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const minutes = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  const pad = value => String(value).padStart(2, '0');
  const slots = new Map();

  for (let offset = 0; offset < 30 && hours.goedgekeurd; offset++) {
    const day = new Date(now.date + 'T00:00:00Z');
    day.setUTCDate(day.getUTCDate() + offset);
    const key = day.toISOString().slice(0, 10);
    const schedule = hours.waarde.find(item => item.dag === days[day.getUTCDay()]);
    if (!schedule || schedule.gesloten) continue;

    const times = [];
    for (let start = minutes(schedule.open); start <= minutes(schedule.sluit) - 90; start += 30) {
      const value = pad(Math.floor(start / 60)) + ':' + pad(start % 60);
      if (key !== now.date || value > now.time) times.push(value);
    }
    if (!times.length) continue;
    slots.set(key, times);
  }

  date.replaceChildren(new Option(slots.size ? 'Kies een datum' : 'Geen datums beschikbaar', ''));
  for (const key of slots.keys()) date.add(new Option(format.format(new Date(key + 'T00:00:00Z')), key));

  function showTimes() {
    time.replaceChildren(new Option(date.value ? 'Kies een tijd' : 'Kies eerst een datum', ''));
    for (const value of slots.get(date.value) || []) time.add(new Option(value.replace(':', '.'), value));
  }

  const calendar = document.createElement('div');
  const times = document.createElement('div');
  calendar.className = 'booking-calendar';
  times.className = 'booking-times';
  calendar.setAttribute('role', 'group');
  calendar.setAttribute('aria-label', 'Kies een datum');
  times.setAttribute('role', 'group');
  times.setAttribute('aria-label', 'Kies een tijd');
  date.after(calendar);
  time.after(times);
  date.hidden = true;
  time.hidden = true;

  function choice(group, label, fullLabel, selected, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-label', fullLabel);
    button.setAttribute('aria-pressed', String(selected));
    button.addEventListener('click', () => {
      action();
      for (const sibling of group.querySelectorAll('button')) {
        sibling.setAttribute('aria-pressed', String(sibling === button));
      }
    });
    group.append(button);
    return button;
  }

  function renderTimes() {
    times.replaceChildren();
    if (!date.value) times.textContent = 'Kies eerst een datum.';
    for (const value of slots.get(date.value) || []) {
      choice(times, value.replace(':', '.'), value, time.value === value, () => {
        time.value = value;
        time.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
  }

  let previousMonth = '';
  let group;
  for (const key of slots.keys()) {
    const day = new Date(key + 'T00:00:00Z');
    const month = key.slice(0, 7);
    if (month !== previousMonth) {
      const heading = document.createElement('strong');
      heading.textContent = new Intl.DateTimeFormat('nl-NL', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(day);
      group = document.createElement('div');
      group.className = 'booking-days';
      calendar.append(heading, group);
      previousMonth = month;
    }
    const short = new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).format(day);
    choice(group, short, format.format(day), date.value === key, () => {
      for (const button of calendar.querySelectorAll('button')) button.setAttribute('aria-pressed', 'false');
      date.value = key;
      showTimes();
      renderTimes();
      date.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  if (!slots.size) calendar.textContent = 'Geen datums beschikbaar.';
  showTimes();
  renderTimes();
})();
