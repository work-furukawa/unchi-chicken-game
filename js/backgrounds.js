// 地面の y 座標を基準に背景を描く。lift は、カメラが上がって地面が下へずれた量(px)

const SKY = {
  plain: ['#4db8ee', '#d9f5ff'],
  mountain: ['#3a86d6', '#ffe9d2'],
  rooftop: ['#ff8a5c', '#ffe3a3'],
  stadium: ['#2f9be0', '#c8efff'],
};

function polygon(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
}

function ellipse(ctx, color, x, y, rx, ry) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSky(ctx, id, w, h, altitude = 0) {
  const [top, bottom] = SKY[id];
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  // 高いところほど宇宙に近づく
  const space = Math.min(1, Math.max(0, (altitude - 80) / 700));
  if (space > 0) {
    ctx.globalAlpha = space * 0.9;
    ctx.fillStyle = '#17204d';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 50; i++) {
      const size = 1 + (i % 3);
      ctx.fillRect(((i * 0.618) % 1) * w, ((i * i * 0.137) % 1) * h, size, size);
    }
    ctx.globalAlpha = 1;
  }
}

export function drawClouds(ctx, w, h, scroll) {
  const span = h + 240;
  for (let i = 0; i < 5; i++) {
    const y = ((((i * 233 + scroll * (0.7 + (i % 3) * 0.15)) % span) + span) % span) - 120;
    const x = w * ((i * 0.37 + 0.12) % 1);
    const s = 0.7 + (i % 3) * 0.25;
    for (const [dx, dy, r] of [[-30, 4, 18], [0, -6, 27], [30, 4, 19]]) {
      ellipse(ctx, 'rgba(255,255,255,.72)', x + dx * s, y + dy * s, r * s * 1.2, r * s * 0.8);
    }
  }
}

const SCENES = {
  plain(ctx, w, y, far, m) {
    ellipse(ctx, '#a9dc83', w * 0.15, far + 40, w * 0.6, 120);
    ellipse(ctx, '#8fcf6e', w * 0.9, far + 50, w * 0.65, 100);
    for (const [px, s] of [[0.08, 1], [0.9, 0.8]]) {
      ctx.fillStyle = '#8a5a35';
      ctx.fillRect(w * px - 5 * s, y - 45 * s, 10 * s, 50 * s);
      ellipse(ctx, '#3f9d4c', w * px, y - 68 * s, 30 * s, 36 * s);
    }
    ctx.fillStyle = '#62b947';
    ctx.fillRect(-m, y, w + m * 2, 2000);
    ctx.fillStyle = '#4c9f38';
    for (let i = 0; i < 24; i++) {
      const gx = (i * 71.3) % w;
      const gy = y + 14 + ((i * 37) % 90);
      polygon(ctx, '#4c9f38', [[gx - 5, gy], [gx - 3, gy - 9], [gx, gy - 2], [gx + 4, gy - 10], [gx + 5, gy]]);
    }
  },
  mountain(ctx, w, y, far, m) {
    for (const [px, height, half, color] of [[0.1, 190, 0.5, '#8fa7cf'], [0.88, 230, 0.55, '#7b95c2']]) {
      const cx = w * px;
      const base = far + 60;
      const hw = w * half;
      polygon(ctx, color, [[cx - hw, base], [cx, base - height], [cx + hw, base]]);
      const k = 0.28;
      polygon(ctx, '#fff', [
        [cx, base - height], [cx + hw * k, base - height * (1 - k)], [cx + hw * 0.1, base - height * 0.79],
        [cx, base - height * 0.69], [cx - hw * 0.1, base - height * 0.79], [cx - hw * k, base - height * (1 - k)],
      ]);
    }
    for (let i = 0; i < 6; i++) ellipse(ctx, 'rgba(255,255,255,.85)', (w * i) / 5, far + 50, w * 0.17, 28);
    polygon(ctx, '#8d8078', [[w * 0.18, y], [w * 0.82, y], [w + m, y + 150], [w + m, y + 2000], [-m, y + 2000], [-m, y + 150]]);
    polygon(ctx, '#a5988e', [[w * 0.18, y], [w * 0.82, y], [w * 0.7, y + 24], [w * 0.55, y + 12], [w * 0.4, y + 30], [w * 0.3, y + 12]]);
    ctx.fillStyle = '#6b4a32';
    ctx.fillRect(w * 0.25, y - 62, 6, 66);
    polygon(ctx, '#ef4e4e', [[w * 0.25 + 6, y - 62], [w * 0.25 + 42, y - 50], [w * 0.25 + 6, y - 38]]);
  },
  rooftop(ctx, w, y, far, m) {
    const colors = ['#b7698a', '#9c5a86', '#c97c84'];
    for (let i = -1; i < 8; i++) {
      const bw = w / 6.5;
      const bh = 60 + ((i + 3) * 67) % 130;
      const bx = i * bw;
      ctx.fillStyle = colors[(i + 3) % 3];
      ctx.fillRect(bx, far - bh, bw + 1, bh + 2000);
      ctx.fillStyle = '#ffe08a';
      for (let row = 0; row < Math.floor(bh / 24); row++) {
        for (let col = 0; col < 3; col++) {
          if ((row * 3 + col + i) % 4) ctx.fillRect(bx + bw * (0.18 + col * 0.25), far - bh + 12 + row * 24, bw * 0.14, 10);
        }
      }
    }
    ctx.strokeStyle = '#7d8a99';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (const dy of [44, 24]) {
      ctx.moveTo(-m, y - dy);
      ctx.lineTo(w + m, y - dy);
    }
    for (let x = 12; x < w; x += 34) {
      ctx.moveTo(x, y - 44);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#c9ced6';
    ctx.fillRect(-m, y, w + m * 2, 16);
    ctx.fillStyle = '#9aa3b0';
    ctx.fillRect(-m, y + 16, w + m * 2, 2000);
    ctx.fillStyle = '#87909e';
    for (let row = 0; row < 5; row++) ctx.fillRect(-m, y + 42 + row * 28, w + m * 2, 3);
  },
  stadium(ctx, w, y, far, m) {
    for (const px of [0.1, 0.9]) {
      ctx.fillStyle = '#75828f';
      ctx.fillRect(w * px - 4, far - 215, 8, 230);
      ctx.fillStyle = '#4e5a66';
      ctx.fillRect(w * px - 28, far - 238, 56, 34);
      for (let i = 0; i < 6; i++) ellipse(ctx, '#fff7c2', w * px - 18 + (i % 3) * 18, far - 229 + Math.floor(i / 3) * 16, 6, 6);
    }
    ctx.fillStyle = '#5b6f95';
    ctx.fillRect(-m, far - 105, w + m * 2, 2000);
    const crowd = ['#ff6f59', '#ffd23f', '#fff', '#5bc0eb', '#9bc53d'];
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i * 16 < w + 16; i++) {
        ellipse(ctx, crowd[(i * 7 + row * 3) % 5], i * 16 + (row % 2) * 8, far - 92 + row * 16, 5.5, 5.5);
      }
    }
    ctx.fillStyle = '#1f6d4a';
    ctx.fillRect(-m, y - 38, w + m * 2, 40);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-m, y - 38, w + m * 2, 4);
    ctx.fillStyle = '#5cb85c';
    ctx.fillRect(-m, y, w + m * 2, 2000);
    ellipse(ctx, '#c98a55', w / 2, y + 30, w * 0.42, 32);
    polygon(ctx, '#fff', [[w / 2 - 14, y + 34], [w / 2 + 14, y + 34], [w / 2 + 14, y + 40], [w / 2, y + 47], [w / 2 - 14, y + 40]]);
  },
};

export function drawGround(ctx, id, w, groundY, lift = 0) {
  // 遠景は地面よりゆっくり動かす。左右は拡大時に端が見えないよう余分に塗る
  SCENES[id](ctx, w, groundY, groundY - lift * 0.35, w);
}
