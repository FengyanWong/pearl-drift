'use strict';

// Run with Node.js 18 or later. No installation, server or network required.
const test = require('node:test');
const assert = require('node:assert/strict');
const game = require('./dist/engine.js');
require('./dist/finds.js');

const opening = () => game.start('lagoon-65');
const ids = ['chest', 'crab', 'eel', 'jelly', 'pearl', 'shell'];

function play(state, ...actions) {
  for (const move of actions) {
    assert.equal(game.act(state, move), true, move + ' in ' + state.phase);
  }
}

function descend(state, steps) {
  play(state, ...Array(steps).fill('dive'));
}

function reject(state, ...moves) {
  const before = structuredClone(state);
  for (const move of moves) {
    assert.equal(game.act(state, move), false);
    assert.deepEqual(state, before);
  }
}

function checkSave(state) {
  const record = JSON.parse(JSON.stringify({seed:state.seed, moves:state.moves}));
  const restored = game.restore(record);
  assert.deepEqual(restored, state);
  assert.notEqual(restored.deck, state.deck);
  assert.notEqual(restored.moves, record.moves);
}

test('each find has a distinct, self-contained drawing for the scene and log', () => {
  assert.deepEqual(Object.keys(game.names).sort(), ids);
  const art = ids.map(id => globalThis.DriftArt.icon(id));
  assert.equal(new Set(art).size, 6);
  for (const svg of art) {
    assert.match(svg, /^<svg [^>]*viewBox="0 0 120 120"[^>]*>.*<\/svg>$/s);
    assert.match(svg, /<path /);
    assert.doesNotMatch(svg, /<script|<image|\b(?:href|id)=|url\(|NaN|undefined/i);
  }
});

test('three reproducible decks per seed, with three copies of each find', () => {
  const sorted = ids.flatMap(id => [id, id, id]);
  for (let i = 0; i < 250; i++) {
    const seed = 'ocean-' + i;
    const decks = [1,2,3].map(n => game.shuffle(seed, n));
    assert.equal(new Set(decks.map(deck => deck.join())).size, 3);
    decks.forEach((deck, index) => {
      assert.deepEqual(deck, game.shuffle(seed, index + 1));
      assert.deepEqual([...deck].sort(), sorted);
    });
  }
  assert.deepEqual(opening().deck.slice(0,7),
    ['pearl','crab','chest','eel','shell','eel','chest']);
});

test('treasure doubles at 60 m and creatures never pay', () => {
  const values = {shell:2, pearl:4, chest:6, crab:0, jelly:0, eel:0};
  for (const [id, base] of Object.entries(values)) {
    for (let step = 1; step <= 10; step++) {
      assert.equal(game.points(id, step), step <= 5 ? base : base * 2);
    }
  }
});

test('risk counts the remaining copies of previously seen creatures', () => {
  const s = opening();
  const expected = [[0,18,0], [0,17,0], [2,16,13], [2,15,13], [4,14,29], [4,13,31]];
  expected.forEach(([bad, total, percent], step) => {
    if (step) play(s,'dive');
    assert.deepEqual(game.risk(s), {bad,total,percent});
  });
  assert.equal(game.cargo(s), 12);
  assert.equal(game.bank(s), 0);
  assert.equal(game.repeats(s,'chest'), false);
  assert.equal(game.repeats(s,'crab'), true);
  assert.equal(game.repeats(s,'jelly'), false);
  play(s,'surface');
  assert.deepEqual(s.log, [{depth:50, reason:'surface', points:12}]);
  assert.equal(game.risk(s), null);
  assert.equal(game.bank(s), 12);
});

test('sonar reveals two, discards the unchosen find and can save a dive', () => {
  const s = opening();
  descend(s,5);
  const deck = [...s.deck];
  play(s,'sonar');
  assert.equal(s.phase, 'scan');
  assert.deepEqual(s.deck, deck);
  assert.deepEqual(game.risk(s), {bad:1, total:2, percent:50});
  reject(s,'dive','sonar','next');
  checkSave(s);
  const lost = structuredClone(s);
  play(lost,'left');
  assert.deepEqual(lost.log, [{depth:60, reason:'repeat', points:0}]);
  play(s,'right');
  assert.equal(s.line.at(-1), 'chest');
  assert.deepEqual(s.deck, deck.slice(2));
  assert.equal(game.cargo(s), 24);
  assert.deepEqual(game.risk(s), {bad:3, total:11, percent:27});
  reject(s,'sonar','left','right');
  play(s,'surface');
  assert.equal(game.bank(s), 24);
  checkSave(s);
});

test('surface is available when both sonar choices would cost the cargo', () => {
  const s = game.start('test-0');
  descend(s,6);
  play(s,'sonar');
  assert.deepEqual(game.risk(s), {bad:2, total:2, percent:100});
  play(s,'surface');
  assert.deepEqual(s.log, [{depth:60, reason:'surface', points:20}]);
});

test('100 m automatically banks cargo and the ten-point reef bonus', () => {
  const s = game.start('test-16');
  descend(s,10);
  assert.equal(game.cargo(s), 44);
  assert.deepEqual(s.log, [{depth:100, reason:'reef', points:54}]);
  assert.equal(game.bank(s), 54);
  reject(s,'surface','dive','sonar');
  checkSave(s);
});

test('a repeated creature at 100 m forfeits the cargo before the reef bonus', () => {
  const s = game.start('test-39');
  descend(s,9);
  assert.equal(game.cargo(s), 36);
  play(s,'dive');
  assert.deepEqual(s.log, [{depth:100, reason:'repeat', points:0}]);
  assert.equal(game.bank(s), 0);
  checkSave(s);
});

test('later decks ignore previous decisions, with sonar reset on each dive', () => {
  const a = opening(), b = opening();
  play(a,'sonar','left','surface','next');
  descend(b,6);
  play(b,'next');
  assert.deepEqual(a.deck, b.deck);
  assert.deepEqual(a.line, []);
  assert.equal(game.bank(a), 4);
  assert.equal(game.bank(b), 0);
  assert.equal(a.used, false);
  play(a,'sonar','right','surface','next');
  assert.equal(a.dive, 3);
  assert.equal(a.used, false);
  play(a,'sonar','left','surface');
  assert.equal(a.phase, 'finish');
  assert.equal(a.log.length, 3);
  reject(a,'next','sonar','surface','dive','left','right');
  checkSave(a);
});

test('invalid moves and malformed saved histories cannot alter a game', () => {
  const s = opening();
  reject(s,'next','surface','left','right','skip',undefined,null,42,{});
  play(s,'sonar');
  reject(s,'surface','sonar','dive');
  play(s,'left','surface');
  reject(s,'dive','surface','sonar','right');
  for (const record of [null, {}, {seed:2, moves:[]}, {seed:'x'.repeat(81), moves:[]},
    {seed:'x', moves:'dive'}, {seed:'x', moves:['surface']},
    {seed:'x', moves:['sonar','dive']}, {seed:'x', moves:Array(40).fill('dive')}]) {
    assert.equal(game.restore(record), null);
  }
  assert.deepEqual(game.restore({...s, log:[], deck:[], dive:99}), s);
});

test('200 complete expeditions replay, retaining earlier deposits even after a loss', () => {
  const outcomes = new Set();
  for (let n = 0; n < 200; n++) {
    const s = game.start('drift-' + n);
    let banked = 0;
    for (let dive = 1; dive <= 3; dive++) {
      if (dive > 1) play(s,'next');
      assert.equal(s.dive, dive);
      for (let step = 1; !game.over(s); step++) {
        assert.ok(step <= 10);
        if (step === 4 && n % 3 === 0) play(s,'surface');
        else if (step === 2 && n % 2) play(s,'sonar', n % 4 === 1 ? 'left' : 'right');
        else play(s,'dive');
      }
      const result = s.log.at(-1);
      outcomes.add(result.reason);
      assert.equal(result.depth, s.line.length * 10);
      banked += result.reason === 'repeat' ? 0 : game.cargo(s) + (result.reason === 'reef' ? 10 : 0);
      assert.equal(game.bank(s), banked);
      assert.equal(s.phase, dive < 3 ? 'rest' : 'finish');
      checkSave(s);
    }
  }
  assert.deepEqual([...outcomes].sort(), ['reef','repeat','surface']);
});
