// 調整用の数値はこのファイルにまとめる

export const GRAVITY = 9.8;

// height: 開始の高さ(m) / view: 画面に映る縦の範囲の目安(m)
// accel: 重力にかける倍率（うんちの倍率とかけ合わせる）
export const DIFFICULTIES = {
  easy: { label: 'easy', height: 30, view: 15, accel: 1 },
  normal: { label: 'normal', height: 50, view: 20, accel: 1 },
  hard: { label: 'hard', height: 100, view: 30, accel: 1.2 },
  super: { label: 'super', height: 500, view: 55, accel: 1.5 },
  hell: { label: 'hell', height: 1000, view: 80, accel: 4 },
};

// accel: 重力にかける倍率
export const POOPS = {
  normal: { label: '通常のうんち', note: 'まっすぐ落ちる', accel: 1.0 },
  pointy: { label: '尖ったうんち', note: 'やや速い', accel: 1.2 },
  feather: { label: '羽のうんち', note: 'ゆっくり揺れて、たまに急降下', accel: 0.6 },
  meteor: { label: '隕石のうんち', note: 'かなり速い。斜めに落ちる', accel: 1.8 },
};

export const BACKGROUNDS = {
  plain: { label: '平原' },
  mountain: { label: '山の頂上' },
  rooftop: { label: 'ビルの屋上' },
  stadium: { label: '野球場' },
};

// 見た目だけの違い。難しさと記録には影響しない
export const PEOPLE = {
  casual: { label: 'ふつうの人' },
  office: { label: 'OL' },
  baseball: { label: 'プロ野球選手' },
  climber: { label: '登山家' },
};

export const FEATHER = {
  swayWidth: 0.6, // 揺れ幅（画面の半分の幅を 1 とする）
  swayPeriod: 1.5, // 揺れの周期(秒)
  settle: 0.25, // 残りがこの割合を切ると揺れが収まっていく
  diveChance: 0.45,
  diveFrom: 0.25, // 急降下が始まる時期（急降下なしの落下時間に対する割合）
  diveTo: 0.6,
  diveLength: 0.18, // 急降下の長さ（同上）
  diveDrop: 0.15, // 急降下で余分に落ちる距離（高さに対する割合）
  warning: 0.35, // 予告の長さ(秒)
};

export const METEOR = {
  slope: 1.7, // view 分落ちる間に横へ進む量（画面の半分の幅を 1 とする）
};

export const TIMING = {
  countStep: 0.8, // カウントダウン 1 つの長さ(秒)
  startLabel: 0.6, // Start! を残す長さ(秒)
  lateTap: 0.05, // 衝突前のタップが遅れて届くのを待つ長さ(秒)
  zoom: 0.45, // 停止後の拡大にかける長さ(秒)
  resultLock: 500, // 結果のボタンを押せるようにするまで(ミリ秒)
};
