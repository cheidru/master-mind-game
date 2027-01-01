import { setupStudio } from './studio.js';
import { LEVELS, MAX_ATTEMPTS, createRound, evaluateGuess, submitGuess, scoreRound, isValidRound } from './engine.mjs';

const STRINGS = {
  ru: {
    menu: 'Меню', pin: 'Закрепить на главном экране', levelPanel: 'Уровни и рекорды', guidePanel: 'Материалы и правила',
    skip: 'К игре', settings: 'Настройки', how: 'Как играть',
    difficulty: 'Ваш уровень', levels: ['Разминка', 'Исследователь', 'Классика', 'Стратег', 'Мастер'],
    levelDetail: (p, c) => `${p} ячейки · ${c} материала`, levelDetailLong: (p, c) => `${p} ячеек · ${c} материала`,
    stats: 'Личный рекорд', points: 'баллов', wins: 'Побед', streak: 'Подряд', saved: 'Прогресс сохранён в браузере',
    unsaved: 'Сохранение недоступно. Играйте в этой вкладке.', level: 'УР.',
    newGame: 'Новая игра', secret: 'Секретный код', hidden: 'Пока это тайна', revealed: 'Вот и разгадка',
    attempts: 'ПОПЫТКИ', feedback: 'СОВПАДЕНИЯ', board: 'Игровое поле', exactShort: 'Материал на месте', misplacedShort: 'Материал в другом месте', missShort: 'Нет совпадения',
    palette: 'Выберите материал', check: 'Проверить', inputHint: 'Выберите материал и нажмите на одну или несколько ячеек.',
    paintHint: color => `«${color}» · Можно заполнить несколько ячеек.`,
    readyHint: 'Ряд заполнен. Проверьте его или замените шарики.',
    keyboardHint: '<kbd>1–4</kbd> материал <kbd>← →</kbd> ячейка <kbd>Space</kbd> заполнить <kbd>Enter</kbd> проверить',
    giveUp: 'Раскрыть код', again: 'Сыграть ещё', next: 'Следующий уровень →',
    guideTitle: 'Логика проста.<br>Разгадка — за вами.', step1Title: 'Соберите сочетание',
    step1: 'Выберите шарик и нажмите на нужные ячейки. Материалы могут повторяться.', step2Title: 'Проверьте догадку',
    step2: 'Угадайте код за семь попыток. Точки справа покажут совпадения.', step3Title: 'Найдите точный код',
    step3: 'Меняйте сочетание с учётом подсказок. У вас семь попыток.', example: 'НАПРИМЕР',
    exampleText: 'Два шарика на своих местах.<br>Ещё один — на другом.', feedbackNote: 'Порядок точек не указывает, какие ячейки совпали.',
    welcome: 'ЗНАКОМЬТЕСЬ, MASTER MIND', helpTitle: 'Разгадайте код за 7 попыток',
    helpIntro: 'Компьютер загадал сочетание материалов. Выберите шарик, затем нажмите на одну или несколько ячеек. Меняйте наборы в меню «Оформление». Попытки и подсказки сохранятся. Заполните ряд и нажмите «Проверить».',
    helpExact: 'Тёмная точка означает, что материал и позиция совпали.', helpMisplaced: 'Контурная точка означает, что материал есть в другом месте.',
    helpMiss: 'Серая точка: совпадения нет.', helpDuplicates: 'Материалы могут повторяться. Каждая точка учитывает только один шарик. Порядок подсказок не указывает на конкретную ячейку.',
    helpScore: 'Начните с разных материалов. Победа с первой попытки — 700 баллов, каждая следующая попытка уменьшает награду на 100.',
    helpKeys: 'Клавиатура: 1–4 — выбрать материал, ← → — выбрать ячейку, пробел — заполнить, Backspace — стереть, Enter — проверить. Tab — перейти к кнопкам.',
    letsPlay: 'Всё понятно, играть', close: 'Закрыть', pause: 'НЕБОЛЬШАЯ ПАУЗА', continue: 'Продолжить игру',
    round: n => `Попытка ${n} из ${MAX_ATTEMPTS}`, done: 'Раунд завершён',
    empty: 'пусто',
    slot: (i, color) => `Ячейка ${i}: ${color}. Поставить шарик`, guess: n => `Попытка ${n}`,
    chooseFirst: 'Сначала выберите материал.', colorChosen: color => `«${color}». Нажмите на нужные ячейки.`,
    feedbackText: (exact, misplaced) => `Материал и место: ${exact}. Только материал: ${misplaced}.`,
    selected: (i, color) => `Ячейка ${i}: ${color}.`, erased: i => `Ячейка ${i} очищена.`,
    soundOn: 'Выключить звуки', soundOff: 'Включить звуки', soundError: 'Звук недоступен в этом браузере.',
    resetTitle: 'Начать с чистого листа?', resetDescription: 'Текущая попытка и история этого раунда будут сброшены. Ваши рекорды сохранятся.',
    resetAction: 'Начать заново', switchTitle: 'Попробовать другой уровень?', switchDescription: 'Текущий раунд будет сброшен. На новом уровне начнётся новая игра.', switchAction: 'Сменить уровень',
    revealTitle: 'Раскрыть секретный код?', revealDescription: 'Раунд завершится без баллов, а серия побед прервётся. Можно сразу попробовать ещё раз.', revealAction: 'Раскрыть код',
    wonTitle: 'Код разгадан. Отличный ход!', wonDescription: (n, score) => `Попыток: ${n} из 7. Вы заработали ${score} баллов.`,
    lostTitle: 'Этот код оказался хитрее.', lostDescription: 'Все семь попыток использованы. Разгадка открыта выше — попробуйте новый код.',
    revealResult: 'Секрет раскрыт.', revealResultDescription: 'Посмотрите на код и свои подсказки. Следующая разгадка уже ждёт!',
    newAnnouncement: name => `Новая игра. ${name}. Заполните первую строку.`,
    incomplete: 'Сначала заполните все ячейки.', title: 'Master Mind — игра на логику',
  },
  en: {
    menu: 'Menu', pin: 'Pin to the main screen', levelPanel: 'Levels and records', guidePanel: 'Materials and rules',
    skip: 'Skip to game', settings: 'Settings', how: 'How to play',
    difficulty: 'Your challenge', levels: ['Warm-up', 'Explorer', 'Classic', 'Strategist', 'Master'],
    levelDetail: (p, c) => `${p} slots · ${c} materials`, levelDetailLong: (p, c) => `${p} slots · ${c} materials`,
    stats: 'Personal best', points: 'points', wins: 'Wins', streak: 'Win streak', saved: 'Progress saved in this browser',
    unsaved: 'Storage unavailable. Play in this tab.', level: 'LVL', sideNote: 'Take your time. Even a wrong<br>guess is a useful clue.',
    newGame: 'New game', secret: 'Secret code', hidden: 'A mystery for now', revealed: 'Mystery solved',
    attempts: 'YOUR GUESSES', feedback: 'MATCHES', board: 'Game board', exactShort: 'Right material and slot', misplacedShort: 'Right material, wrong slot', missShort: 'No match',
    palette: 'Pick a material', check: 'Check guess', inputHint: 'Pick a material, then tap one or more slots.', readyHint: 'Your guess is ready. Check it or replace any marble.',
    paintHint: color => `${color} selected. Fill as many slots as you like.`,
    keyboardHint: '<kbd>1–4</kbd> material <kbd>← →</kbd> slot <kbd>Space</kbd> fill <kbd>Enter</kbd> check', giveUp: 'Reveal code', again: 'Play again', next: 'Next level →',
    guideTitle: 'Simple rules.<br>Your discovery.', step1Title: 'Build a combination', step1: 'Pick a marble and tap one or more slots. Materials can repeat.',
    step2Title: 'Check your guess', step2: 'Crack the code in seven guesses. Dots on the right show matches.',
    step3Title: 'Find the exact code', step3: 'Use the clues to refine your next guess. You have seven attempts.', example: 'FOR EXAMPLE',
    exampleText: 'Two marbles in the right place.<br>One more in a different place.', feedbackNote: 'The order of the dots does not tell you which slots matched.',
    welcome: 'MEET MASTER MIND', helpTitle: 'Crack the code in 7 attempts',
    helpIntro: 'The computer has picked a secret combination. Pick a material from the palette, then click one or more slots. Switch sets in Appearance. Guesses and clues stay the same. Complete the row and select “Check guess”.',
    helpExact: 'Dark dot: right material, right position.', helpMisplaced: 'Hollow dot: right material, wrong position.', helpMiss: 'Gray dot: no match.',
    helpDuplicates: 'Materials can repeat. Each dot counts one material only. The order of the clues does not point to a particular slot.',
    helpScore: 'Try different materials to start. A first-guess win earns 700 points. Each additional attempt reduces the reward by 100.',
    helpKeys: 'Keyboard: 1–4 to select a material, ← → to select a slot, Space to fill, Backspace to erase, Enter to check. Tab to move between buttons.',
    letsPlay: 'Got it, let’s play', close: 'Close', pause: 'A LITTLE PAUSE', continue: 'Keep playing',
    round: n => `Attempt ${n} of ${MAX_ATTEMPTS}`, done: 'Round complete',
    empty: 'empty', slot: (i, color) => `Slot ${i}: ${color}. Place a marble`, guess: n => `Attempt ${n}`,
    chooseFirst: 'Pick a material from the palette first.', colorChosen: color => `${color} selected. Click one or more slots.`,
    feedbackText: (exact, misplaced) => `Material and position: ${exact}. Material only: ${misplaced}.`, selected: (i, color) => `Slot ${i}: ${color}.`,
    erased: i => `Slot ${i} cleared.`, soundOn: 'Mute sounds', soundOff: 'Enable sounds', soundError: 'Sound is unavailable in this browser.',
    resetTitle: 'Start with a clean slate?', resetDescription: 'Your current guess and round history will be reset. Your personal records will be kept.', resetAction: 'Start over',
    switchTitle: 'Try a different challenge?', switchDescription: 'Your current round will be reset. A new game will start on the selected level.', switchAction: 'Change level',
    revealTitle: 'Reveal the secret code?', revealDescription: 'This round will end with no points and your win streak will reset. You can try a new code right away.', revealAction: 'Reveal code',
    wonTitle: 'Code cracked. Nicely done!', wonDescription: (n, score) => `Attempts: ${n} of 7. You earned ${score} points.`,
    lostTitle: 'This code kept its secret.', lostDescription: 'All seven attempts used. The answer is revealed above. Give a new code a try.',
    revealResult: 'Mystery revealed.', revealResultDescription: 'Compare the code with your clues. A new discovery awaits!',
    newAnnouncement: name => `New game. ${name}. Fill the first row.`, incomplete: 'Fill every slot first.', title: 'Master Mind — a little workout for your mind',
  },
};

const $ = selector => document.querySelector(selector);
const STORAGE_KEY = 'mastermind.v2';
const initialStats = () => ({ best: [0, 0, 0, 0, 0], wins: 0, streak: 0 });
let storageAvailable = true;
let stored;
try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { storageAvailable = false; }
const statsValid = stats => stats && Array.isArray(stats.best) && stats.best.length === LEVELS.length &&
  stats.best.every(n => Number.isInteger(n) && n >= 0 && n <= 700) &&
  Number.isSafeInteger(stats.wins) && stats.wins >= 0 && Number.isSafeInteger(stats.streak) && stats.streak >= 0 && stats.streak <= stats.wins;
let round = isValidRound(stored?.round) ? stored.round : createRound(2);
let stats = statsValid(stored?.stats) ? stored.stats : initialStats();
let language = stored?.language === 'en' ? 'en' : 'ru';
let soundEnabled = stored?.soundEnabled === true;
const pins = { levels: stored?.pins?.levels === true, guide: stored?.pins?.guide === true };
let selectedColor = Number.isInteger(stored?.selectedColor) && stored.selectedColor >= 0 && stored.selectedColor < LEVELS[round.level].colors ? stored.selectedColor : null;
let selected = Math.max(0, round.draft.indexOf(null));
let pendingAction = null;
const tap = new Audio(new URL('../assets/audio/tap.ogg', import.meta.url).href);
tap.volume = 0.18;
const t = key => STRINGS[language][key];
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ round, stats, language, soundEnabled, selectedColor, pins }));
    storageAvailable = true;
  } catch { storageAvailable = false; }
  $('#saved-note').textContent = t(storageAvailable ? 'saved' : 'unsaved');
}

function announce(message) {
  $('#announcement').textContent = message;
}

function playTap() {
  if (!soundEnabled) return;
  tap.currentTime = 0;
  tap.play().catch(() => {
    soundEnabled = false;
    renderSound();
    save();
    announce(t('soundError'));
  });
}

function renderSound() {
  const button = $('#sound-button');
  button.innerHTML = icon(soundEnabled ? 'sound' : 'mute');
  button.setAttribute('aria-pressed', String(soundEnabled));
  button.setAttribute('aria-label', t(soundEnabled ? 'soundOn' : 'soundOff'));
  button.title = t(soundEnabled ? 'soundOn' : 'soundOff');
}

const studio = setupStudio(() => language, render);
function applyLanguage() {
  document.documentElement.lang = language;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach(element => { if (t(element.dataset.i18n)) element.innerHTML = t(element.dataset.i18n); });
  document.querySelectorAll('[data-label]').forEach(element => { if (t(element.dataset.label)) element.setAttribute('aria-label', t(element.dataset.label)); });
  $('#language-button').textContent = language === 'ru' ? 'EN' : 'RU';
  $('#language-button').setAttribute('aria-label', language === 'ru' ? 'Switch to English' : 'Переключить на русский');
  renderSound();
  render();
}

function pegMarkup(color, index, active, secret = false) {
  const filled = color !== null;
  const classes = `${secret ? 'secret-peg' : 'peg'}${filled ? ` filled color-${color}` : ''}${active && selected === index ? ' selected' : ''}`;
  const style = filled ? `style="--peg-color:var(--c${color})"` : '';
  const content = !filled && secret ? '?' : '';
  const colorName = filled ? `${studio.names()[color]}` : t('empty');
  if (active) return `<button class="${classes}" ${style} data-slot="${index}" data-focus="slot-${index}" aria-label="${t('slot')(index + 1, colorName)}" aria-pressed="${selected === index}">${content}</button>`;
  return `<span class="${classes}" ${style} ${filled ? `aria-label="${colorName}"` : 'aria-hidden="true"'}>${content}</span>`;
}

function feedbackMarkup(guess, positions) {
  const result = guess ? evaluateGuess(round.secret, guess) : null;
  const dots = Array.from({ length: positions }, (_, index) => {
    const kind = result && index < result.exact ? ' exact' : result && index < result.exact + result.misplaced ? ' misplaced' : '';
    return `<i class="feedback-dot${kind}"></i>`;
  }).join('');
  return `<div class="feedback${result ? '' : ' pending'}" ${result ? `role="img" aria-label="${t('feedbackText')(result.exact, result.misplaced)}"` : 'aria-hidden="true"'}>${dots}</div>`;
}

function render() {
  const focused = document.activeElement?.dataset.focus;
  const { positions, colors } = LEVELS[round.level];
  const playing = round.status === 'playing';
  const ready = !round.draft.includes(null);
  studio.update(selectedColor);
  $('#game').dataset.positions = positions;
  $('#levels').innerHTML = LEVELS.map((level, index) => `<button class="level-button" data-level="${index}" data-focus="level-${index}" aria-pressed="${round.level === index}"><span class="level-icon" aria-hidden="true">${[0, 1, 2, 3].map(bar => `<i class="${bar > Math.min(index, 3) ? 'off' : ''}"></i>`).join('')}</span><span class="level-copy"><strong>${t('levels')[index]}</strong><small>${t(level.positions > 4 ? 'levelDetailLong' : 'levelDetail')(level.positions, level.colors)}</small></span>${round.level === index ? icon('check') : ''}</button>`).join('');
  $('#game-title').textContent = t('levels')[round.level];
  $('#stats-level').textContent = `${t('level')} ${round.level + 1}`;
  $('#best-score').textContent = stats.best[round.level] || '—';
  $('#wins-count').textContent = stats.wins;
  $('#streak-count').textContent = stats.streak;
  $('#saved-note').textContent = t(storageAvailable ? 'saved' : 'unsaved');
  $('#score').textContent = scoreRound(round);
  $('#round-progress').textContent = playing ? t('round')(round.guesses.length + 1) : t('done');
  $('#secret-pegs').innerHTML = (playing ? Array(positions).fill(null) : round.secret).map((color, index) => pegMarkup(color, index, false, true)).join('');
  $('#secret-note').textContent = t(playing ? 'hidden' : 'revealed');
  $('#board').innerHTML = Array.from({ length: MAX_ATTEMPTS }, (_, index) => {
    const guess = round.guesses[index];
    const active = playing && index === round.guesses.length;
    const pegs = guess || (active ? round.draft : Array(positions).fill(null));
    return `<li class="attempt ${active ? 'active' : guess ? 'completed' : 'future'}" aria-label="${t('guess')(index + 1)}" ${active ? 'aria-current="step"' : ''}><span class="attempt-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><div class="pegs">${pegs.map((color, peg) => pegMarkup(color, peg, active)).join('')}</div>${feedbackMarkup(guess, positions)}</li>`;
  }).join('');
  const board = $('#board');
  const currentRow = board.querySelector('.active') || board.querySelectorAll('.completed')[round.guesses.length - 1];
  board.scrollTop = currentRow ? Math.max(0, currentRow.offsetTop + currentRow.offsetHeight - board.clientHeight + 8) : 0;
  $('#palette').innerHTML = Array.from({ length: colors }, (_, color) => `<button class="palette-button" data-color="${color}" data-focus="palette-${color}" aria-label="${studio.names()[color]}" aria-pressed="${selectedColor === color}" style="--palette-color:var(--c${color})" title="${studio.names()[color]}"><span class="peg filled color-${color}" style="--peg-color:var(--c${color})" aria-hidden="true"></span></button>`).join('');
  $('#composer').hidden = !playing;
  $('#check-button').disabled = !playing || !ready;
  $('#input-hint').textContent = ready ? t('readyHint') : selectedColor === null ? t('inputHint') : t('paintHint')(studio.names()[selectedColor]);
  $('.keyboard-hint').innerHTML = t('keyboardHint').replace('1–4', `1–${colors}`);
  $('#result-panel').hidden = playing;
  $('#reveal-button').hidden = !playing;
  if (!playing) {
    const won = round.status === 'won';
    $('#result-symbol').innerHTML = icon(won ? 'cup' : 'reset');
    $('#result-title').textContent = t(won ? 'wonTitle' : round.status === 'lost' ? 'lostTitle' : 'revealResult');
    $('#result-description').textContent = won ? t('wonDescription')(round.guesses.length, scoreRound(round)) : t(round.status === 'lost' ? 'lostDescription' : 'revealResultDescription');
    $('#next-level').hidden = !won || round.level === LEVELS.length - 1;
  }
  if (focused) document.querySelector(`[data-focus="${focused}"]`)?.focus({ preventScroll: true });
}

function focusSelected() {
  $(`[data-slot="${selected}"]`)?.focus({ preventScroll: true });
}

function chooseColor(color) {
  if (round.status !== 'playing' || !Number.isInteger(color) || color < 0 || color >= LEVELS[round.level].colors) return;
  selectedColor = color;
  save();
  render();
  announce(t('colorChosen')(studio.names()[color]));
}

function paintSlot(index) {
  if (round.status !== 'playing' || !Number.isInteger(index) || index < 0 || index >= round.draft.length) return;
  selected = index;
  if (selectedColor === null) {
    render();
    announce(t('chooseFirst'));
    return;
  }
  round.draft[index] = selectedColor;
  playTap();
  save();
  render();
  studio.mark(index);
  announce(t('selected')(index + 1, studio.names()[selectedColor]));
}

function erase() {
  if (round.status !== 'playing' || round.draft.every(color => color === null)) return;
  if (round.draft[selected] === null) {
    for (let offset = 1; offset <= round.draft.length; offset++) {
      const candidate = (selected - offset + round.draft.length) % round.draft.length;
      if (round.draft[candidate] !== null) { selected = candidate; break; }
    }
  }
  round.draft[selected] = null;
  save();
  render();
  announce(t('erased')(selected + 1));
}

function recordResult() {
  if (round.status === 'won') {
    stats.wins++;
    stats.streak++;
    stats.best[round.level] = Math.max(stats.best[round.level], scoreRound(round));
  } else { stats.streak = 0; }
}

function check() {
  const next = submitGuess(round);
  if (next === round) { if (round.status === 'playing') announce(t('incomplete')); return; }
  round = next;
  selected = 0;
  if (round.status !== 'playing') recordResult();
  save();
  render();
  const feedback = evaluateGuess(round.secret, round.guesses.at(-1));
  announce(`${t('guess')(round.guesses.length)}. ${t('feedbackText')(feedback.exact, feedback.misplaced)} ${round.status === 'playing' ? t('round')(round.guesses.length + 1) : $('#result-title').textContent}`);
  if (round.status === 'playing') focusSelected();
  else $('#play-again').focus({ preventScroll: true });
}

function startRound(level = round.level) {
  round = createRound(level);
  if (selectedColor !== null && selectedColor >= LEVELS[level].colors) selectedColor = null;
  selected = 0;
  save();
  render();
  focusSelected();
  announce(t('newAnnouncement')(t('levels')[level]));
}

function hasProgress() {
  return round.status === 'playing' && (round.guesses.length > 0 || round.draft.some(color => color !== null));
}

function confirmAction(kind, action) {
  pendingAction = action;
  $('#confirm-title').textContent = t(`${kind}Title`);
  $('#confirm-description').textContent = t(`${kind}Description`);
  $('#confirm-action').textContent = t(`${kind}Action`);
  $('#confirm-dialog').showModal();
  $('#confirm-dialog .secondary-button').focus();
}

const menu = $('#menu-dialog');
const workspace = $('.workspace');
const panels = $('.menu-panels');
const sidebar = $('.sidebar');
const guide = $('.guide');

function placePanels() {
  (pins.levels ? workspace : panels).prepend(sidebar);
  (pins.guide ? workspace : panels).append(guide);
}

for (const key of Object.keys(pins)) {
  const toggle = $('#pin-' + key);
  toggle.checked = pins[key];
  toggle.addEventListener('change', () => {
    pins[key] = toggle.checked;
    placePanels();
    save();
  });
}
placePanels();
$('#menu-button').addEventListener('click', () => menu.showModal());

$('#levels').addEventListener('click', event => {
  const button = event.target.closest('[data-level]');
  if (!button) return;
  const level = Number(button.dataset.level);
  if (level === round.level) return;
  if (menu.open) menu.close();
  if (hasProgress()) confirmAction('switch', () => startRound(level));
  else startRound(level);
});
$('#palette').addEventListener('click', event => {
  const button = event.target.closest('[data-color]');
  if (button) chooseColor(Number(button.dataset.color));
});
$('#board').addEventListener('click', event => {
  const button = event.target.closest('[data-slot]');
  if (button) paintSlot(Number(button.dataset.slot));
});
$('#check-button').addEventListener('click', check);
$('#new-game').addEventListener('click', () => hasProgress() ? confirmAction('reset', () => startRound()) : startRound());
$('#play-again').addEventListener('click', () => startRound());
$('#next-level').addEventListener('click', () => { if (round.level < LEVELS.length - 1) startRound(round.level + 1); });
$('#reveal-button').addEventListener('click', () => confirmAction('reveal', () => {
  round.status = 'revealed';
  recordResult();
  save();
  render();
  announce(t('revealResult'));
  $('#play-again').focus({ preventScroll: true });
}));
$('#help-button').addEventListener('click', () => $('#help-dialog').showModal());
document.querySelectorAll('.close-dialog').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});
$('#confirm-dialog').addEventListener('close', () => { pendingAction = null; });
$('#confirm-action').addEventListener('click', () => {
  const action = pendingAction;
  pendingAction = null;
  $('#confirm-dialog').close();
  action?.();
});
$('#sound-button').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  if (!soundEnabled) tap.pause();
  renderSound();
  save();
  playTap();
});
$('#language-button').addEventListener('click', () => {
  language = language === 'ru' ? 'en' : 'ru';
  applyLanguage();
  save();
});

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || $('dialog[open]') || round.status !== 'playing' ||
      event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
  // Tab can move focus independently from the last painted slot.
  if (event.target.matches('[data-slot]')) selected = Number(event.target.dataset.slot);
  if (/^[1-4]$/.test(event.key)) {
    const color = Number(event.key) - 1;
    if (color < LEVELS[round.level].colors) { event.preventDefault(); chooseColor(color); focusSelected(); }
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    selected = (selected + (event.key === 'ArrowLeft' ? -1 : 1) + round.draft.length) % round.draft.length;
    render();
    focusSelected();
  } else if (event.key === 'Backspace' || event.key === 'Delete') {
    event.preventDefault(); erase(); focusSelected();
  } else if (event.key === ' ' && (event.target === document.body || event.target.matches('[data-slot], #game'))) {
    event.preventDefault(); paintSlot(selected); focusSelected();
  } else if (event.key === 'Enter' && (event.target === document.body || event.target.matches('[data-slot], #game'))) {
    event.preventDefault(); check();
  }
});

applyLanguage();
save();
