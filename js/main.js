import { BACKGROUNDS, DIFFICULTIES, PEOPLE, POOPS, TIMING } from './config.js';
import { createRun, formatDistance, judge } from './physics.js';
import { browserStorage, createStore } from './storage.js';
import { createAudio } from './audio.js';
import { drawScene } from './scene.js';
import { drawGround, drawSky } from './backgrounds.js';
import { drawPerson, drawPoop } from './sprites.js';

const $ = (id) => document.getElementById(id);
const canvas = $('stage');
const ctx = canvas.getContext('2d');
const store = createStore(browserStorage());
const { settings } = store;
const audio = createAudio({ muted: settings.muted });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// phase: menu → countdown → playing → finished（結果表示）
let phase = 'menu';
let difficulty = 'easy';
let run = null;
let startedAt = 0; // countdown / playing の開始時刻(ms)
let counted = -1;
let outcome = null; // { miss, distance, time, at, shown }
let lockTimer = 0;
let size = { w: 0, h: 0 };

// ---- 画面 ----

function show(id) {
  for (const name of ['title', 'settings', 'result']) $(name).hidden = name !== id;
}

function openTitle() {
  phase = 'menu';
  run = null;
  outcome = null;
  clearTimeout(lockTimer);
  $('current-poop').textContent = POOPS[settings.poop].label;
  for (const button of $('difficulties').children) {
    const best = store.best(button.dataset.id, settings.poop);
    button.querySelector('.best').textContent = best === null ? '記録なし' : formatDistance(best);
  }
  show('title');
}

function startCountdown(id) {
  difficulty = id;
  run = createRun({ ...DIFFICULTIES[id], poop: settings.poop });
  outcome = null;
  counted = -1;
  phase = 'countdown';
  startedAt = performance.now();
  show(null);
}

function finish(time, now) {
  const result = judge(run, time);
  outcome = { ...result, time: Math.min(time, run.duration), at: now, shown: false };
  outcome.isRecord = !result.miss && store.submit(difficulty, settings.poop, result.distance);
  phase = 'finished';
  if (result.miss) audio.splat();
  else {
    audio.stop();
    if (outcome.isRecord) audio.record();
  }
}

function showResult() {
  outcome.shown = true;
  const best = store.best(difficulty, settings.poop);
  $('result-badge').textContent = outcome.miss ? '顔に当たった！' : outcome.isRecord ? '新記録！' : '';
  $('result-distance').textContent = outcome.miss ? 'ミス' : formatDistance(outcome.distance);
  $('result-best').textContent =
    `${difficulty}・${POOPS[settings.poop].label}　自己ベスト ${best === null ? 'なし' : formatDistance(best)}`;

  // 止めるときの連打で、結果のボタンを押してしまわないようにする
  const buttons = [$('retry'), $('to-title')];
  for (const button of buttons) button.disabled = true;
  show('result');
  lockTimer = setTimeout(() => {
    for (const button of buttons) button.disabled = false;
    $('retry').focus({ preventScroll: true });
  }, TIMING.resultLock);
}

// ---- 入力 ----

function stopAt(timeStamp) {
  if (phase !== 'playing') return;
  const time = (timeStamp - startedAt) / 1000;
  if (time <= 0) return; // Start! より前のタップ
  finish(time, performance.now());
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  stopAt(event.timeStamp);
});
addEventListener('keydown', (event) => {
  if (event.code !== 'Space' || (phase !== 'playing' && phase !== 'countdown')) return;
  event.preventDefault();
  if (!event.repeat) stopAt(event.timeStamp);
});
for (const type of ['pointerup', 'click', 'keydown']) addEventListener(type, () => audio.unlock());

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return audio.resume();
  audio.pause();
  if (phase === 'countdown' || phase === 'playing') openTitle();
});

// ---- メニュー ----

function makeButton(html, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = html;
  button.addEventListener('click', onClick);
  return button;
}

for (const [id, { label, height }] of Object.entries(DIFFICULTIES)) {
  const button = makeButton(`<strong>${label}</strong><small>${height}m</small><span class="best"></span>`, () => {
    audio.unlock();
    startCountdown(id);
  });
  button.dataset.id = id;
  $('difficulties').append(button);
}

function buildChoices(container, options, key, height, paint) {
  const buttons = Object.entries(options).map(([id, { label, note }]) => {
    const button = makeButton(`<canvas width="320" height="${height}"></canvas>${label}${note ? `<small>${note}</small>` : ''}`, () => {
      store.updateSettings({ [key]: id });
      refresh();
    });
    button.dataset.id = id;
    paint(button.firstChild.getContext('2d'), id);
    return button;
  });
  const refresh = () => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.id === settings[key]));
  };
  $(container).append(...buttons);
  refresh();
}
buildChoices('backgrounds', BACKGROUNDS, 'background', 132, (c, id) => {
  c.scale(0.5, 0.5);
  drawSky(c, id, 640, 264);
  drawGround(c, id, 640, 215);
});
buildChoices('people', PEOPLE, 'person', 236, (c, id) => {
  drawPerson(c, id, { x: 160, y: 14, scale: 1.18 });
});
buildChoices('poops', POOPS, 'poop', 132, (c, id) => {
  drawPoop(c, id, { x: 160, y: id === 'meteor' ? 126 : 116, scale: id === 'meteor' ? 0.95 : 1.2, time: 0.1 });
});

function refreshSound() {
  $('toggle-sound').textContent = settings.muted ? '音：オフ' : '音：オン';
}
$('toggle-sound').addEventListener('click', () => {
  store.updateSettings({ muted: !settings.muted });
  audio.setMuted(settings.muted);
  refreshSound();
});
$('open-settings').addEventListener('click', () => show('settings'));
$('close-settings').addEventListener('click', openTitle);
$('retry').addEventListener('click', () => startCountdown(difficulty));
$('to-title').addEventListener('click', openTitle);

// ---- 描画 ----

function resize() {
  const ratio = Math.min(2, devicePixelRatio || 1);
  size = { w: canvas.clientWidth, h: canvas.clientHeight };
  canvas.width = Math.round(size.w * ratio);
  canvas.height = Math.round(size.h * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
new ResizeObserver(resize).observe(canvas);
resize();

function frame() {
  const now = performance.now();
  const view = {
    background: settings.background,
    person: settings.person,
    poop: settings.poop,
    ...DIFFICULTIES[difficulty],
    time: now / 1000,
    reduced: reducedMotion.matches,
    state: null,
  };

  if (phase === 'countdown') {
    const elapsed = (now - startedAt) / 1000;
    const index = Math.floor(elapsed / TIMING.countStep);
    if (index >= 3) {
      startedAt += 3 * TIMING.countStep * 1000;
      phase = 'playing';
      audio.start();
    } else {
      if (index !== counted) audio.count();
      counted = index;
      view.countText = String(3 - index);
      view.countAge = elapsed - index * TIMING.countStep;
    }
  }

  if (phase === 'playing') {
    const elapsed = (now - startedAt) / 1000;
    if (elapsed >= run.duration + TIMING.lateTap) finish(run.duration, now);
    else if (elapsed < TIMING.startLabel) {
      view.countText = 'Start!';
      view.countAge = elapsed;
    }
  }

  if (run) {
    const elapsed = phase === 'playing' ? (now - startedAt) / 1000 : 0;
    view.state = run.at(outcome ? outcome.time : elapsed);
    view.showGauge = !outcome;
  }
  if (outcome) {
    const age = (now - outcome.at) / 1000;
    view.zoom = Math.min(1, age / TIMING.zoom);
    view.mood = outcome.miss ? 'hit' : 'relief';
    if (outcome.miss) view.crashAge = age;
    if (!outcome.shown && age >= TIMING.zoom) showResult();
  }

  drawScene(ctx, size.w, size.h, view);
  requestAnimationFrame(frame);
}

refreshSound();
openTitle();
requestAnimationFrame(frame);
