import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, formatDistance, judge, wrap } from '../js/physics.js';
import { DIFFICULTIES, POOPS } from '../js/config.js';

const sequence = (...values) => () => values.shift() ?? 0.5;
const make = (difficulty, poop, rng = () => 0.1) => createRun({ ...DIFFICULTIES[difficulty], poop, rng });

test('通常のうんちは設計書どおりの時間で落ちる', () => {
  const expected = { easy: 2.47, normal: 3.19, hard: 4.12, super: 8.25, hell: 7.14 };
  for (const [id, seconds] of Object.entries(expected)) {
    assert.ok(Math.abs(make(id, 'normal').duration - seconds) < 0.01, id);
  }
});

test('全組み合わせで、開始の高さから戻らずに落ち、顔の真上に着く', () => {
  for (const difficulty of Object.keys(DIFFICULTIES)) {
    for (const poop of Object.keys(POOPS)) {
      for (const seed of [0.01, 0.3, 0.7, 0.99]) {
        const run = make(difficulty, poop, sequence(seed, seed / 3, seed));
        assert.equal(run.at(0).distance, run.height);
        let previous = run.height;
        for (let i = 1; i <= 500; i++) {
          const s = run.at((run.duration * i) / 500);
          assert.ok(s.distance <= previous, `${difficulty}/${poop} が上に戻った`);
          assert.ok(s.x >= -1 && s.x <= 1);
          previous = s.distance;
        }
        const end = run.at(run.duration);
        assert.equal(end.distance, 0);
        assert.ok(Math.abs(end.x) < 1e-9);
        assert.ok(run.at(run.duration - 1e-6).distance < 0.01, '着地直前に飛ばない');
      }
    }
  }
});

test('速い順は 隕石 > 尖った > 通常 > 羽', () => {
  const d = (poop) => make('normal', poop, () => 0.9).duration;
  assert.ok(d('meteor') < d('pointy') && d('pointy') < d('normal') && d('normal') < d('feather'));
});

test('隕石は画面端で逆サイドに現れる', () => {
  assert.ok(Math.abs(wrap(1.1) + 0.9) < 1e-9);
  assert.ok(Math.abs(wrap(-1.1) - 0.9) < 1e-9);
  for (const difficulty of Object.keys(DIFFICULTIES)) {
    const run = make(difficulty, 'meteor');
    let jumps = 0;
    for (let i = 1; i <= 5000; i++) {
      const step = run.at((run.duration * i) / 5000).x - run.at((run.duration * (i - 1)) / 5000).x;
      if (Math.abs(step) > 1) jumps++;
    }
    assert.ok(jumps >= 1, difficulty);
  }
});

test('羽はたまに急降下し、その前に予告する', () => {
  const calm = make('normal', 'feather', sequence(0.5, 0.99));
  const diver = make('normal', 'feather', sequence(0.5, 0, 0.5));
  assert.equal(calm.dive, null);
  const { start, length } = diver.dive;
  assert.ok(diver.at(start - 0.1).warning);
  assert.ok(diver.at(start + length / 2).diving);
  assert.ok(diver.at(start + length / 2).speed > calm.at(start + length / 2).speed * 1.3);
  assert.ok(start + length < diver.duration);
});

test('衝突の瞬間以降はミス、直前なら距離が残る', () => {
  const run = make('hell', 'normal');
  assert.deepEqual(judge(run, run.duration), { miss: true, distance: 0 });
  assert.equal(judge(run, run.duration + 1).miss, true);
  const close = judge(run, run.duration - 0.001);
  assert.equal(close.miss, false);
  assert.ok(Math.abs(close.distance - 0.28) < 0.001);
  assert.equal(judge(run, run.duration - 1e-9).distance, 0.001);
});

test('距離の表示', () => {
  assert.equal(formatDistance(0.123), '12.3 cm');
  assert.equal(formatDistance(0.001), '0.1 cm');
  assert.equal(formatDistance(0.999), '99.9 cm');
  assert.equal(formatDistance(0.9999), '1.00 m');
  assert.equal(formatDistance(12.345), '12.35 m');
});
