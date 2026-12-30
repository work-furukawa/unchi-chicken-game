// 音はすべて Web Audio で合成する

const midi = (n) => 440 * 2 ** ((n - 69) / 12);

const STEP = 60 / 138 / 2; // 8分音符の長さ(秒)
// 4小節のループ。null は休符
const MELODY = [
  72, null, 76, 79, null, 76, 72, null,
  74, null, 77, 81, null, 77, 74, null,
  76, 79, 84, null, 83, null, 79, 76,
  77, 76, 74, null, 67, null, 71, null,
];
const BASS = [48, 55, 48, 55, 50, 57, 50, 57, 52, 55, 52, 55, 53, 57, 43, 47]; // 4分音符

export function createAudio({ muted = false } = {}) {
  let ctx = null;
  let master;
  let bgm;
  let noise;
  let isMuted = muted;
  let step = 0;
  let nextTime = 0;

  function init() {
    const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Context) return false;
    ctx = new Context();
    master = ctx.createGain();
    master.gain.value = isMuted ? 0 : 0.8;
    master.connect(ctx.destination);
    bgm = ctx.createGain();
    bgm.gain.value = 0.32;
    bgm.connect(master);

    noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    nextTime = ctx.currentTime + 0.1;
    setInterval(schedule, 50);
    return true;
  }

  function tone({ type = 'square', from, to = from, at = ctx.currentTime, length, volume, out = master }) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  function burst({ at = ctx.currentTime, length, volume, from, to }) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(at);
    source.stop(at + length);
  }

  function schedule() {
    if (ctx.state !== 'running') return;
    // 長く止まっていた分をまとめて鳴らさない
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
    while (nextTime < ctx.currentTime + 0.2) {
      const note = MELODY[step % MELODY.length];
      if (note) tone({ from: midi(note), at: nextTime, length: STEP * 0.9, volume: 0.16, out: bgm });
      if (step % 2 === 0) {
        const bass = BASS[(step / 2) % BASS.length];
        tone({ type: 'triangle', from: midi(bass), at: nextTime, length: STEP * 1.6, volume: 0.45, out: bgm });
      }
      step++;
      nextTime += STEP;
    }
  }

  const play = (sound) => () => {
    if (ctx?.state === 'running') sound();
  };

  return {
    // ブラウザの制限で、音はユーザー操作の中から始める必要がある
    unlock() {
      if (!ctx && !init()) return;
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    pause() {
      if (ctx?.state === 'running') ctx.suspend().catch(() => {});
    },
    resume() {
      if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    setMuted(value) {
      isMuted = value;
      if (ctx) master.gain.setTargetAtTime(value ? 0 : 0.8, ctx.currentTime, 0.02);
    },
    count: play(() => tone({ from: 523, length: 0.18, volume: 0.3 })),
    start: play(() => {
      tone({ from: 1047, length: 0.5, volume: 0.3 });
      tone({ from: 1319, length: 0.5, volume: 0.2 });
    }),
    stop: play(() => {
      burst({ length: 0.06, volume: 0.5, from: 5000, to: 1500 });
      tone({ type: 'triangle', from: 1200, to: 500, length: 0.13, volume: 0.6 });
    }),
    record: play(() => {
      [72, 76, 79, 84].forEach((n, i) => {
        tone({ from: midi(n), at: ctx.currentTime + 0.18 + i * 0.09, length: 0.25, volume: 0.25 });
      });
    }),
    splat: play(() => {
      burst({ length: 0.4, volume: 1, from: 1800, to: 120 });
      tone({ type: 'sine', from: 260, to: 45, length: 0.4, volume: 0.9 });
      tone({ type: 'sawtooth', from: 190, to: 70, at: ctx.currentTime + 0.18, length: 0.45, volume: 0.22 });
    }),
  };
}
