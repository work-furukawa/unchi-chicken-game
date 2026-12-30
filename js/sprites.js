// うんちと人の絵。どちらも原点が「触れる点」：うんちは下端の中央、人は鼻先。

const INK = '#4a2511';

const COLORS = {
  normal: { base: '#a5642c', light: '#cb8a4b' },
  pointy: { base: '#8c4f26', light: '#bd7a41' },
  feather: { base: '#b9793f', light: '#dea66b' },
  meteor: { base: '#6d3527', light: '#a4513a' },
};

function outline(ctx, fill, width = 3) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fill();
  ctx.stroke();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, ...points) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  if (points.length === 6) ctx.quadraticCurveTo(points[2], points[3], points[4], points[5]);
  else ctx.lineTo(points[2], points[3]);
  ctx.stroke();
}

function eyes(ctx, y, gap, angry = false) {
  for (const side of [-1, 1]) {
    circle(ctx, side * gap, y, 5.5, '#fff');
    circle(ctx, side * gap, y + 1.8, 3, INK);
    if (angry) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      line(ctx, side * (gap + 7), y - 9, side * (gap - 5), y - 4);
    }
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  line(ctx, -5, y + 9, 0, y + 14, 5, y + 9);
}

function swirl(ctx, { base, light }) {
  ctx.beginPath();
  ctx.moveTo(-15, -56);
  ctx.quadraticCurveTo(-10, -70, 5, -80);
  ctx.quadraticCurveTo(20, -68, 15, -54);
  ctx.closePath();
  outline(ctx, base);
  for (const [w, top, h] of [[21, -62, 24], [30, -44, 24], [38, -25, 23.5]]) {
    ctx.beginPath();
    ctx.roundRect(-w, top, w * 2, h, 11.5);
    outline(ctx, base);
    ctx.strokeStyle = light;
    ctx.lineWidth = 4;
    line(ctx, -w + 12, top + 6, -w + 24, top + 6);
  }
}

function drill(ctx, { base, light }) {
  ctx.beginPath();
  ctx.moveTo(0, -1.5);
  ctx.quadraticCurveTo(-24, -34, -31, -64);
  ctx.quadraticCurveTo(-32, -84, 0, -85);
  ctx.quadraticCurveTo(32, -84, 31, -64);
  ctx.quadraticCurveTo(24, -34, 0, -1.5);
  outline(ctx, base);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  line(ctx, -23, -40, 2, -31, 22, -43);
  line(ctx, -14, -22, 1, -15, 13, -24);
  ctx.strokeStyle = light;
  ctx.lineWidth = 4;
  line(ctx, -18, -76, -4, -79);
}

function wings(ctx, time, closed) {
  const lift = closed ? 1.25 : -0.25 + Math.sin(time * 14) * 0.4;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.translate(26, -38);
    ctx.rotate(lift);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(14, -30, 52, -24);
    ctx.quadraticCurveTo(50, -13, 41, -9);
    ctx.quadraticCurveTo(39, 0, 28, 2);
    ctx.quadraticCurveTo(20, 12, 0, 6);
    outline(ctx, '#fffdf5');
    ctx.lineWidth = 2;
    line(ctx, 41, -9, 26, -10);
    line(ctx, 28, 2, 16, 0);
    ctx.restore();
  }
}

function flames(ctx, time, direction) {
  ctx.save();
  ctx.translate(0, -36);
  ctx.rotate(-direction * 0.5);
  for (const [w, h, color] of [[44, 128, '#f2542d'], [32, 98, '#ff9f1c'], [19, 72, '#ffe066']]) {
    const flicker = 1 + Math.sin(time * 31 + w) * 0.08;
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.quadraticCurveTo(-w, -h * 0.5, -w * 0.35, -h * 0.8 * flicker);
    ctx.lineTo(-w * 0.15, -h * 0.6);
    ctx.lineTo(w * 0.1, -h * flicker);
    ctx.quadraticCurveTo(w, -h * 0.5, w, 0);
    ctx.arc(0, 0, w, 0, Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

export function drawPoop(ctx, kind, { x = 0, y = 0, scale = 1, time = 0, tilt = 0, closed = false, direction = 1 } = {}) {
  const colors = COLORS[kind];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  if (kind === 'pointy') {
    drill(ctx, colors);
    eyes(ctx, -62, 11, true);
  } else {
    if (kind === 'feather') wings(ctx, time, closed);
    if (kind === 'meteor') flames(ctx, time, direction);
    swirl(ctx, colors);
    if (kind === 'meteor') {
      for (const [cx, cy, r] of [[-25, -12, 5], [27, -9, 4], [21, -34, 4]]) circle(ctx, cx, cy, r, '#472016');
    }
    eyes(ctx, -30, 11, kind === 'meteor');
  }
  ctx.restore();
}

export function drawSplat(ctx, kind, { x, y, scale, progress }) {
  const { base, light } = COLORS[kind];
  const grow = Math.min(1, progress * 5);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * (0.7 + grow * 0.3), scale);
  ctx.beginPath();
  ctx.moveTo(-46, 8);
  ctx.quadraticCurveTo(-52, -12, -26, -14);
  ctx.quadraticCurveTo(-18, -34, 0, -30);
  ctx.quadraticCurveTo(20, -36, 27, -13);
  ctx.quadraticCurveTo(54, -10, 46, 10);
  ctx.quadraticCurveTo(43, 34 * grow, 36, 14);
  ctx.quadraticCurveTo(24, 6, 18, 14);
  ctx.quadraticCurveTo(12, 44 * grow, 5, 15);
  ctx.quadraticCurveTo(-8, 8, -18, 15);
  ctx.quadraticCurveTo(-24, 32 * grow, -30, 13);
  ctx.quadraticCurveTo(-42, 24, -46, 8);
  outline(ctx, base);
  ctx.strokeStyle = light;
  ctx.lineWidth = 4;
  line(ctx, -14, -20, -4, -23);
  for (let i = 0; i < 9; i++) {
    const angle = Math.PI * (1.05 + i * 0.112);
    const reach = 40 + grow * (35 + (i % 3) * 16);
    const drop = progress * progress * 60;
    circle(ctx, Math.cos(angle) * reach, Math.sin(angle) * reach + drop, Math.max(0, 6 - (i % 3) - progress * 2), base);
  }
  ctx.restore();
}

export const PERSON_HEIGHT = 176; // 鼻先から足元まで

const OUTFITS = {
  casual: { top: '#ff6f59', legs: '#3f6fb5', shoes: '#fff', sleeve: null, hair: '#5a3a22' },
  office: { top: '#34466b', legs: '#ffd2a6', shoes: '#2b2b36', sleeve: '#34466b', hair: '#3b2620' },
  baseball: { top: '#fff', legs: '#fff', shoes: '#22252e', sleeve: '#2456a6', hair: '#33251d' },
  climber: { top: '#2f9e6e', legs: '#7a6244', shoes: '#8a4b2a', sleeve: '#2f9e6e', hair: '#4a3020' },
};

function shape(ctx, fill, width, start, ...curves) {
  ctx.beginPath();
  ctx.moveTo(...start);
  for (const c of curves) c.length === 4 ? ctx.quadraticCurveTo(...c) : ctx.lineTo(...c);
  ctx.closePath();
  outline(ctx, fill, width);
}

// 体より奥にあるもの
function drawBehind(ctx, who, hair) {
  if (who === 'office') {
    shape(ctx, hair, 3, [-38, 42], [-50, 80, -38, 116], [-20, 122, 0, 114], [14, 90, 12, 70]);
  } else if (who === 'climber') {
    ctx.beginPath();
    ctx.roundRect(-44, 84, 36, 56, 11);
    outline(ctx, '#f28c28');
    ctx.beginPath();
    ctx.roundRect(-48, 74, 34, 14, 7);
    outline(ctx, '#5bc0eb');
    ctx.beginPath();
    ctx.roundRect(-47, 112, 14, 20, 5);
    outline(ctx, '#d97417', 2.5);
  }
}

// 服の柄や小物
function drawClothes(ctx, who) {
  if (who === 'office') {
    shape(ctx, '#fff', 2.5, [-10, 88], [10, 88], [0, 112]);
    shape(ctx, '#28375a', 3, [-22, 126], [22, 126], [26, 151], [-26, 151]);
    ctx.strokeStyle = '#ff6f91';
    ctx.lineWidth = 2.5;
    line(ctx, -9, 89, 1, 113);
    line(ctx, 10, 89, 3, 113);
    ctx.beginPath();
    ctx.roundRect(-5, 111, 14, 17, 2);
    outline(ctx, '#fff', 2);
    circle(ctx, 2, 117, 2.5, '#5bc0eb');
  } else if (who === 'baseball') {
    ctx.strokeStyle = '#8fb0dd';
    ctx.lineWidth = 1.5;
    for (const x of [-14, -6, 6, 14]) line(ctx, x, 91, x, 134);
    ctx.fillStyle = '#d63a3a';
    ctx.font = '900 25px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff';
    ctx.strokeText('1', 0, 114);
    ctx.fillText('1', 0, 114);
    ctx.beginPath();
    ctx.rect(-21, 131, 42, 7);
    outline(ctx, '#22252e', 2);
  } else if (who === 'climber') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    line(ctx, 0, 90, 0, 138);
    ctx.strokeStyle = '#f28c28';
    ctx.lineWidth = 6;
    line(ctx, -13, 90, -13, 137);
    line(ctx, 13, 90, 13, 137);
    ctx.lineWidth = 4;
    line(ctx, -13, 108, 13, 108);
  }
}

// 手に持つもの
function drawHeld(ctx, who, x, y) {
  if (who === 'baseball') {
    ctx.beginPath();
    ctx.ellipse(x + 2, y, 14, 15, 0.2, 0, Math.PI * 2);
    outline(ctx, '#b5652b');
    ctx.lineWidth = 2;
    line(ctx, x - 3, y - 12, x - 2, y - 2);
    line(ctx, x + 5, y - 12, x + 4, y - 2);
  } else if (who === 'climber') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    line(ctx, x, y - 12, x + 6, y + 44);
    ctx.strokeStyle = '#d9dee5';
    ctx.lineWidth = 3;
    line(ctx, x, y - 12, x + 6, y + 44);
    circle(ctx, x, y, 5.5, '#ffd2a6');
  }
}

// 頭頂は左を向いている。つばが鼻先より上に出ると、うんちに触れて見えるので注意
function drawHeadwear(ctx, who) {
  if (who === 'baseball') {
    shape(ctx, '#d63a3a', 3, [-29, 24], [-37, 3, -45, 5], [-51, 14, -38, 38]);
    shape(ctx, '#2456a6', 3, [-27, 21], [-16, 42, -17, 72], [-50, 72, -46, 40], [-42, 24, -27, 21]);
    circle(ctx, -46, 47, 4, '#d63a3a');
  } else if (who === 'climber') {
    shape(ctx, '#ffd23f', 3, [-26, 19], [-14, 44, -15, 74], [-56, 76, -52, 42], [-46, 20, -26, 19]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    line(ctx, -44, 34, -26, 38, -22, 38);
    line(ctx, -47, 52, -28, 54, -18, 54);
    ctx.beginPath();
    ctx.roundRect(-43, 13, 13, 12, 4);
    outline(ctx, '#fff', 2.5);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    line(ctx, -15, 66, 10, 72, 29, 63);
  }
}

/** 横向きに立って真上を見上げる人。mood: wait / relief / hit */
export function drawPerson(ctx, who, { x = 0, y = 0, scale = 1, mood = 'wait', time = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const skin = '#ffd2a6';
  const wear = OUTFITS[who];
  drawBehind(ctx, who, wear.hair);

  // 脚と靴
  ctx.strokeStyle = INK;
  for (const lx of [-9, 10]) {
    ctx.beginPath();
    ctx.rect(lx - 7, 132, 14, 34);
    outline(ctx, wear.legs);
    ctx.beginPath();
    ctx.roundRect(lx - 8, 163, 23, 12, 6);
    outline(ctx, wear.shoes);
  }
  // 首
  ctx.beginPath();
  ctx.rect(-8, 72, 16, 22);
  outline(ctx, skin);
  // 胴
  ctx.beginPath();
  ctx.roundRect(-23, 87, 46, 53, 15);
  outline(ctx, wear.top);
  drawClothes(ctx, who);

  // 腕：待つ間は体の横、ほっとしたら上げる
  const arm = (path, width) => {
    ctx.beginPath();
    path();
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = width + 6;
    ctx.stroke();
    ctx.strokeStyle = wear.sleeve ?? skin;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  const wave = Math.sin(time * 10) * 3;
  if (mood === 'relief') {
    arm(() => { ctx.moveTo(-18, 101); ctx.quadraticCurveTo(-46, 98, -50 + wave, 70); }, 9);
    arm(() => { ctx.moveTo(18, 101); ctx.quadraticCurveTo(46, 98, 50 + wave, 70); }, 9);
  } else if (mood === 'hit') {
    arm(() => { ctx.moveTo(-18, 101); ctx.lineTo(-48, 96 + wave); }, 9);
    arm(() => { ctx.moveTo(18, 101); ctx.lineTo(48, 96 - wave); }, 9);
  } else {
    arm(() => { ctx.moveTo(-18, 102); ctx.lineTo(-27, 130); }, 9);
    arm(() => { ctx.moveTo(18, 102); ctx.lineTo(27, 130); }, 9);
  }

  const [handX, handY] = { relief: [50 + wave, 70], hit: [48, 96 - wave], wait: [27, 130] }[mood];
  if (wear.sleeve) {
    circle(ctx, handX, handY, 4.5, skin);
    circle(ctx, mood === 'relief' ? -50 + wave : -handX, mood === 'hit' ? 96 + wave : handY, 4.5, skin);
  }
  drawHeld(ctx, who, handX, handY);

  // 鼻（先端が原点）
  ctx.beginPath();
  ctx.moveTo(-9, 16);
  ctx.quadraticCurveTo(-7, 1.5, 0, 1.5);
  ctx.quadraticCurveTo(7, 1.5, 9, 16);
  outline(ctx, skin);
  // 頭。顔は真上を向き、後頭部が下、頭頂が左、あごが右
  ctx.beginPath();
  ctx.ellipse(0, 45, 38, 34, 0, 0, Math.PI * 2);
  outline(ctx, skin);
  // 鼻と顔の境目を消す
  ctx.beginPath();
  ctx.rect(-7, 11, 14, 8);
  ctx.fillStyle = skin;
  ctx.fill();
  // 髪
  ctx.beginPath();
  ctx.moveTo(-28, 21);
  ctx.quadraticCurveTo(-18, 34, -12, 47);
  ctx.quadraticCurveTo(4, 56, 12, 77);
  ctx.quadraticCurveTo(-22, 86, -39, 58);
  ctx.quadraticCurveTo(-46, 34, -28, 21);
  outline(ctx, wear.hair);
  drawHeadwear(ctx, who);
  // 耳
  ctx.beginPath();
  ctx.ellipse(2, 53, 7, 6, 0, 0, Math.PI * 2);
  outline(ctx, skin, 2.5);

  // 目
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.5;
  if (mood === 'relief') {
    line(ctx, -19, 25, -10, 32, -10, 22);
  } else if (mood === 'hit') {
    line(ctx, -20, 23, -11, 32);
    line(ctx, -11, 23, -20, 32);
  } else {
    circle(ctx, -14, 25, 6.5, '#fff');
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(ctx, -14, 22.5, 3, INK);
  }
  // 口
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  if (mood === 'relief') {
    line(ctx, 17, 22, 17, 34, 27, 32);
  } else {
    ctx.beginPath();
    ctx.ellipse(22, 25, 4, mood === 'hit' ? 7 : 5, 0.6, 0, Math.PI * 2);
    outline(ctx, '#9c3b32', 2.5);
  }
  circle(ctx, 13, 37, 5, '#ffab91');

  if (mood === 'wait') {
    const drip = (time * 0.8) % 1;
    ctx.globalAlpha = 1 - drip;
    ctx.beginPath();
    ctx.ellipse(45, 38 + drip * 20, 4, 6, 0, 0, Math.PI * 2);
    outline(ctx, '#8fdcff', 2);
  }
  ctx.restore();
}
