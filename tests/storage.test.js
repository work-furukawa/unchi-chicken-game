import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/storage.js';

const memory = (initial = null) => {
  let value = initial;
  return { getItem: () => value, setItem: (_, v) => { value = v; } };
};

test('短い距離だけが記録になり、難易度とうんちごとに分かれる', () => {
  const backend = memory();
  const store = createStore(backend);
  assert.equal(store.best('easy', 'normal'), null);
  assert.equal(store.submit('easy', 'normal', 0.5), true);
  assert.equal(store.submit('easy', 'normal', 0.5), false);
  assert.equal(store.submit('easy', 'normal', 0.6), false);
  assert.equal(store.submit('easy', 'normal', 0.4), true);
  assert.equal(store.best('easy', 'meteor'), null);
  assert.equal(store.best('hard', 'normal'), null);
  assert.equal(createStore(backend).best('easy', 'normal'), 0.4);
});

test('設定が保存される', () => {
  const backend = memory();
  createStore(backend).updateSettings({ background: 'stadium', person: 'climber', poop: 'meteor', muted: true });
  assert.deepEqual(createStore(backend).settings, { background: 'stadium', person: 'climber', poop: 'meteor', muted: true });
});

test('壊れたデータや保存できない環境でも動く', () => {
  const defaults = { background: 'plain', person: 'casual', poop: 'normal', muted: false };
  for (const bad of ['{oops', 'null', '5', '{"settings":{"poop":"toString"},"records":{"easy:normal":"x"}}']) {
    const store = createStore(memory(bad));
    assert.deepEqual(store.settings, defaults);
    assert.equal(store.best('easy', 'normal'), null);
  }
  const broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  for (const backend of [null, broken]) {
    const store = createStore(backend);
    assert.equal(store.submit('easy', 'normal', 0.3), true);
    assert.equal(store.best('easy', 'normal'), 0.3);
  }
});

test('人の選択がない以前の保存データでも、設定と記録を引き継ぐ', () => {
  const old = { settings: { background: 'rooftop', poop: 'feather', muted: true }, records: { 'easy:feather': 0.2 } };
  const store = createStore(memory(JSON.stringify(old)));
  assert.deepEqual(store.settings, { background: 'rooftop', person: 'casual', poop: 'feather', muted: true });
  assert.equal(store.best('easy', 'feather'), 0.2);
});
