# うんちチキンレース Implementation Plan

**Goal:** 設計書どおりのゲームをローカルで遊べる状態にする（push・公開はしない）
**Architecture:** 落下は「経過時間→状態」の純粋関数。Canvas が世界を、HTML がメニューを描く。
**Tech Stack:** 素の JavaScript (ES modules), Canvas, Web Audio, node --test。依存なし。
**Spec:** docs/superpowers/specs/2026-12-30-unchi-chicken-race-design.md

## Review Focus
1. 衝突直前のタップが描画後に届く → タップ時刻で判定する
2. 停止時の連打 → 「もう一度」が誤って押されない
3. localStorage が壊れている・使えない → 記録なしとして遊べる
4. プレイ中にタブが隠れる → 無効にしてタイトルへ
5. 横向きの低い画面 → メニューと結果のボタンに手が届く

## Tasks
- [x] 1. `js/config.js` 調整値、`js/physics.js` `createRun({height,poop,view,rng}) -> {duration, at(t)}`, `judge(run,t) -> {miss,distance}`, `formatDistance(m)`; `tests/physics.test.js`
- [x] 2. `js/storage.js` `createStore(backend) -> {best, submit, settings, saveSettings}`; `tests/storage.test.js`
- [x] 3. `js/audio.js` BGM と効果音
- [x] 4. `js/sprites.js` うんちと人、`js/backgrounds.js` 背景、`js/scene.js` カメラと目盛り
- [x] 5. `index.html`, `css/style.css`, `assets/logo.svg`, `js/main.js` 画面遷移と入力
- [x] 6. ブラウザで PC/スマホ、全難易度・全うんち・全背景を確認
