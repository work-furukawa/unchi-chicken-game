import { drawClouds, drawGround, drawSky } from './backgrounds.js';
import { drawPerson, drawPoop, drawSplat, PERSON_HEIGHT } from './sprites.js';
import { formatDistance } from './physics.js';

const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - t) ** 3;
const FONT = '"Hiragino Maru Gothic ProN", "M PLUS Rounded 1c", "Yu Gothic UI", system-ui, sans-serif';

function label(ctx, text, x, y, size, { fill = '#fff', stroke = '#4a2511', align = 'center', width = size * 0.22 } = {}) {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function drawGauge(ctx, w, h, height, distance) {
  const x = w - 16;
  const top = h * 0.1;
  const bottom = h * 0.9;
  const yOf = (d) => bottom - (bottom - top) * (d / height);

  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath();
  ctx.roundRect(w - 70, top - 18, 66, bottom - top + 36, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a2511';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, bottom);
  for (let i = 0; i <= 20; i++) {
    const y = yOf((height * i) / 20);
    ctx.moveTo(x, y);
    ctx.lineTo(x - (i % 4 === 0 ? 11 : 5), y);
  }
  ctx.stroke();
  ctx.fillStyle = '#4a2511';
  ctx.font = `800 11px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 5; i++) ctx.fillText(`${(height * i) / 5}m`, x - 15, yOf((height * i) / 5));

  const y = yOf(distance);
  ctx.fillStyle = '#f2542d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 1, y);
  ctx.lineTo(x - 15, y - 9);
  ctx.lineTo(x - 15, y + 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  label(ctx, formatDistance(distance), w - 76, y, 19, { align: 'right' });
}

/**
 * view = { background, person, poop, height, view, state, time, zoom, mood, countText, countAge, crashAge, reduced }
 * state は physics の at(t) の戻り値。null ならうんちと人を描かない（メニューの背景用）。
 */
export function drawScene(ctx, w, h, view) {
  const { state, time, zoom = 0, mood = 'wait', crashAge = null, reduced = false } = view;
  const z = easeOut(zoom);
  const unit = Math.min(1.3, Math.max(0.5, h / 800));
  const personScale = unit * 0.95;
  const faceX = w / 2;
  const faceY = h * 0.7;
  const faceFinalY = h * 0.47;
  const groundY = faceY + PERSON_HEIGHT * personScale;
  const grow = lerp(1, 1.5, z);
  const distance = state?.distance ?? 0;

  // うんちが画面の上寄りに留まるようにカメラを上げる
  const pxPerMeter = (h * 0.42) / view.view;
  const lift = state ? Math.max(0, h * 0.28 - (faceY - distance * pxPerMeter)) : 0;
  const lineOfSight = lerp(lift, 0, z);

  ctx.save();
  if (crashAge !== null && crashAge < 0.35 && !reduced) {
    const power = 12 * (1 - crashAge / 0.35);
    ctx.translate(Math.sin(crashAge * 90) * power, Math.cos(crashAge * 70) * power);
  }
  const altitude = state && z < 1 ? distance * (1 - z) : 0;
  drawSky(ctx, view.background, w, h, altitude);
  drawClouds(ctx, w, h, lineOfSight);

  if (state && zoom === 0 && !reduced && state.speed > 8) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.6, state.speed / 90)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const length = Math.min(h * 0.4, state.speed * 2.2);
    for (let i = 0; i < 12; i++) {
      const x = ((i * 0.618) % 1) * w;
      const y = h - ((time * (600 + state.speed * 14) + i * 211) % (h + length));
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + length);
    }
    ctx.stroke();
  }

  // 地面と人（顔を中心に拡大）
  const faceScreenY = lerp(faceY + lift, faceFinalY, z);
  ctx.save();
  ctx.translate(faceX, faceScreenY);
  ctx.scale(grow, grow);
  ctx.translate(-faceX, -faceY);
  if (lineOfSight < h * 3) {
    drawGround(ctx, view.background, w, groundY, lineOfSight);
    if (state) drawPerson(ctx, view.person, { x: faceX, y: faceY, scale: personScale, mood, time });
  }
  ctx.restore();

  if (crashAge !== null) {
    drawSplat(ctx, view.poop, { x: faceX, y: faceScreenY + 14 * unit * grow, scale: unit * grow, progress: Math.min(1, crashAge) });
  } else if (state) {
    const finalScale = distance > 0 ? Math.min(600, (h * 0.24) / distance) : 600;
    const y = lerp(faceY + lift - distance * pxPerMeter, faceFinalY - distance * finalScale, z);
    const x = faceX + state.x * (w / 2) * (1 - z);
    const options = {
      y,
      scale: unit * 0.85 * grow,
      time,
      direction: state.direction,
      closed: state.warning || state.diving,
      tilt: view.poop === 'feather' ? state.x * 0.35 * (1 - z) : 0,
    };
    // 画面端をまたぐときは両側に描く
    for (const offset of view.poop === 'meteor' && z === 0 ? [-w, 0, w] : [0]) {
      drawPoop(ctx, view.poop, { ...options, x: x + offset });
    }

    if (z > 0.6) {
      ctx.globalAlpha = (z - 0.6) / 0.4;
      const bx = faceX + 52 * unit * grow;
      ctx.strokeStyle = '#f2542d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - 40 * unit * grow, y);
      ctx.lineTo(bx + 8, y);
      ctx.moveTo(bx - 40 * unit * grow, faceFinalY);
      ctx.lineTo(bx + 8, faceFinalY);
      ctx.moveTo(bx, y);
      ctx.lineTo(bx, faceFinalY);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();

  if (state && view.showGauge) drawGauge(ctx, w, h, view.height, distance);

  if (view.countText) {
    const pop = reduced ? 1 : 1 + 0.6 * (1 - Math.min(1, view.countAge * 5));
    label(ctx, view.countText, w / 2, h * 0.45, Math.min(w * (view.countText.length > 1 ? 0.2 : 0.4), h * 0.3) * pop, { fill: '#ffd23f' });
  }
}
