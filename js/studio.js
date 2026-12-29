import { setWand } from './wand.js';

const themes = ['walnut', 'neon', 'cosmos', 'jade', 'arcade'];
const sets = {
  metals: {
    ru: ['Сталь', 'Бронза', 'Серебро', 'Золото'],
    en: ['Steel', 'Bronze', 'Silver', 'Gold'],
    accents: ['#94b9de', '#e3884f', '#f1f6ff', '#ffd156'],
  },
  stones: {
    ru: ['Малахит', 'Лазурит', 'Розовый кварц', 'Агат'],
    en: ['Malachite', 'Lapis lazuli', 'Rose quartz', 'Agate'],
    accents: ['#4dd598', '#6497ff', '#ffafcf', '#ed9e52'],
  },
  crystal: {
    ru: ['Ледяное', 'Розовое', 'Медовое', 'Сиреневое'],
    en: ['Ice', 'Rose', 'Honey', 'Lilac'],
    accents: ['#80e4fe', '#ffaabf', '#ffda90', '#c4adff'],
  },
  organic: {
    ru: ['Дуб', 'Коралл', 'Перламутр', 'Янтарь'],
    en: ['Oak', 'Coral', 'Mother of pearl', 'Amber'],
    accents: ['#c0834c', '#ff6742', '#fde5d0', '#ffae34'],
  },
};
const labels = {
  ru: {
    design: 'Оформление', themes: 'Игровая доска', materials: 'Наборы материалов', tools: 'Материалы',
    walnut: 'Старинные нарды', neon: 'Неон', cosmos: 'Космос', jade: 'Нефрит', arcade: 'Аркада',
    metals: 'Металлы', stones: 'Минералы', crystal: 'Стекло', organic: 'Природные',
    wand: 'Волшебная палочка', doneStyle: 'Готово', install: 'Установить',
    installGuide: 'Откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран», если этот пункт доступен.',
    appleGuide: 'На iPhone и iPad откройте игру в Safari и выберите «Поделиться» → «На экран Домой».',
    offline: 'Доступно без сети', unavailable: 'Автономный режим недоступен', pick: 'Выберите материал',
  },
  en: {
    design: 'Appearance', themes: 'Game board', materials: 'Material sets', tools: 'Materials',
    walnut: 'Old backgammon', neon: 'Neon', cosmos: 'Cosmos', jade: 'Jade', arcade: 'Arcade',
    metals: 'Metals', stones: 'Minerals', crystal: 'Glass', organic: 'Natural',
    wand: 'Magic wand', doneStyle: 'Done', install: 'Install',
    installGuide: 'Open the browser menu and choose “Install app” or “Add to Home screen” if available.',
    appleGuide: 'On iPhone or iPad, open the game in Safari and choose Share → Add to Home Screen.',
    offline: 'Available offline', unavailable: 'Offline mode unavailable', pick: 'Pick a material',
  },
};

const $ = selector => document.querySelector(selector);
const key = 'mastermind.appearance';
const choices = { theme: themes, material: Object.keys(sets) };

export function setupStudio(getLanguage, render) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Use defaults. */ }
  const settings = {};
  for (const [name, list] of Object.entries(choices)) {
    settings[name] = list.includes(saved?.[name]) ? saved[name] : list[0];
  }
  const root = document.documentElement;
  const t = id => labels[getLanguage()][id];
  let lastView, offline = '', installEvent;
  const install = $('#install-button');
  install.hidden = matchMedia('(display-mode: standalone)').matches || Boolean(navigator.standalone);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
  });
  window.addEventListener('appinstalled', () => { install.hidden = true; installEvent = null; });
  install.onclick = async () => {
    const request = installEvent;
    installEvent = null;
    if (request) {
      try { await request.prompt(); return; } catch { /* Show browser instructions. */ }
    }
    $('#install-dialog').showModal();
  };
  function setOffline(value) {
    offline = value;
    $('#offline-status').textContent = t(value);
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then(registration => {
      if (registration.active) setOffline('offline');
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !registration.active) setOffline('unavailable');
      });
      return navigator.serviceWorker.ready;
    }).then(() => setOffline('offline')).catch(() => setOffline('unavailable'));
  } else setOffline('unavailable');

  // The menu previews all four pieces, even on lower levels.
  function buildOptions(container, name, preview, compact = false) {
    const host = $(container);
    for (const value of choices[name]) {
      const button = document.createElement('button');
      button.dataset.option = value;
      button.dataset[name] = value;
      button.innerHTML = preview + (compact ? '' : '<span class="caption"></span>');
      button.addEventListener('click', () => {
        settings[name] = value;
        try { localStorage.setItem(key, JSON.stringify(settings)); } catch { /* Session only. */ }
        render();
      });
      host.append(button);
    }
  }
  const marble = '<i class="sample sphere color-0" aria-hidden="true"></i>';
  const strip = '<span class="strip" aria-hidden="true">' +
    [0, 1, 2, 3].map(i => '<i class="sample sphere color-' + i + '"></i>').join('') + '</span>';
  buildOptions('#themes', 'theme', '<i class="scene" aria-hidden="true"><b></b><b></b><b></b></i>');
  buildOptions('#materials', 'material', strip);
  buildOptions('#quick-materials', 'material', marble, true);

  for (const button of document.querySelectorAll('#style-button, #open-tools, .tool-button')) {
    button.onclick = () => $('#style-dialog').showModal();
  }
  const names = () => sets[settings.material][getLanguage()];

  function update(selected) {
    const view = [getLanguage(), selected, ...Object.values(settings)].join('/');
    if (view === lastView) return;
    lastView = view;
    const colors = sets[settings.material].accents;
    for (const [name, value] of Object.entries(settings)) root.dataset[name] = value;
    colors.forEach((value, i) => root.style.setProperty('--c' + i, value));
    root.style.setProperty('--ink-color', colors[selected] ?? 'var(--accent)');
    setWand(settings.material, selected).catch(() => { /* The CSS fallback keeps the wand visible. */ });
    $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelectorAll('[data-i18n]').forEach(el => {
      if (t(el.dataset.i18n)) el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-label]').forEach(el => {
      const label = t(el.dataset.label);
      if (label) { el.setAttribute('aria-label', label); el.title = label; }
    });
    document.querySelectorAll('[data-option]').forEach(button => {
      const id = button.dataset.option;
      button.setAttribute('aria-pressed', String(Object.values(settings).includes(id)));
      const details = sets[id]?.[getLanguage()].join(' · ');
      button.title = details ? t(id) + ' — ' + details : t(id);
      button.setAttribute('aria-label', button.title);
      const caption = button.querySelector('.caption');
      if (caption) {
        caption.textContent = t(id);
        if (details) {
          const line = document.createElement('small');
          line.textContent = details;
          caption.append(line);
        }
      }
    });
    $('#board-edition').textContent = t(settings.theme);
    $('#tool-name').textContent = t(settings.material);
    $('#material-name').textContent = names()[selected] ?? t('pick');
    $('.tool-button').title = [t('wand'), t(settings.material), names()[selected] ?? t('pick')].join(' · ');
    if (offline) setOffline(offline);
  }

  function mark(index) {
    const slot = $(`[data-slot="${index}"]`);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    slot.animate([{ transform: 'scale(.75)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], 240);
    const sparks = document.createElement('i');
    sparks.className = 'spark';
    sparks.setAttribute('aria-hidden', 'true');
    slot.append(sparks);
    sparks.animate([{ opacity: 1, transform: 'scale(.65)' }, { opacity: 0, transform: 'scale(1.45) rotate(30deg)' }], 410)
      .finished.then(() => sparks.remove());
  }
  return { update, mark, names };
}
