import { GRAVITY, POOPS, FEATHER, METEOR } from './config.js';

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const smooth = (n) => n * n * (3 - 2 * n);

// 横位置を -1〜1 に折り返す（画面端に出たら逆サイドから現れる）
export const wrap = (x) => x - 2 * Math.floor((x + 1) / 2);

/**
 * 1回分の落下。乱数は開始時にだけ使うので、at(t) は同じ t に必ず同じ値を返す。
 * at(t) の distance は、うんちの下端から顔までの距離(m)。
 */
export function createRun({ height, poop, view, accel: boost = 1, rng = Math.random }) {
  const accel = GRAVITY * boost * POOPS[poop].accel;
  const plainDuration = Math.sqrt((2 * height) / accel);
  const direction = rng() < 0.5 ? -1 : 1;

  let dive = null;
  if (poop === 'feather' && rng() < FEATHER.diveChance) {
    const start = FEATHER.diveFrom + (FEATHER.diveTo - FEATHER.diveFrom) * rng();
    dive = {
      start: start * plainDuration,
      length: FEATHER.diveLength * plainDuration,
      drop: FEATHER.diveDrop * height,
    };
  }
  const duration = Math.sqrt((2 * (height - (dive?.drop ?? 0))) / accel);

  function at(time) {
    const t = Math.min(duration, Math.max(0, time));
    let fallen = 0.5 * accel * t * t;
    let speed = accel * t;
    let diving = false;
    let warning = false;

    if (dive) {
      const p = clamp01((t - dive.start) / dive.length);
      fallen += dive.drop * smooth(p);
      speed += (dive.drop / dive.length) * 6 * p * (1 - p);
      diving = p > 0 && p < 1;
      warning = t >= dive.start - FEATHER.warning && t < dive.start;
    }

    const distance = t >= duration ? 0 : Math.max(0, height - fallen);
    let x = 0;
    if (poop === 'feather') {
      const settle = Math.min(1, distance / height / FEATHER.settle);
      x = direction * FEATHER.swayWidth * settle * Math.sin((2 * Math.PI * t) / FEATHER.swayPeriod);
    } else if (poop === 'meteor') {
      x = wrap((-direction * METEOR.slope * distance) / view);
    }
    return { distance, speed, x, diving, warning, direction };
  }

  return { height, poop, view, duration, dive, at };
}

// 記録は表示と同じ 1mm 単位にそろえる
export function judge(run, time) {
  const { distance } = run.at(time);
  if (time >= run.duration || distance <= 0) return { miss: true, distance: 0 };
  return { miss: false, distance: Math.max(1, Math.round(distance * 1000)) / 1000 };
}

export function formatDistance(meters) {
  return Math.round(meters * 1000) < 1000
    ? `${(meters * 100).toFixed(1)} cm`
    : `${meters.toFixed(2)} m`;
}
