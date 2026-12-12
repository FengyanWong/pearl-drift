(function(scope) {
  'use strict';
  const treasure = {shell:2, pearl:4, chest:6};
  const creatures = ['crab', 'jelly', 'eel'];
  const names = {shell:'Scallop', pearl:'Pearl', chest:'Gold chest', crab:'Crab', jelly:'Jellyfish', eel:'Eel'};
  const dives = 3, limit = 10, bonus = 10;

  // A fresh deck for each dive. Decisions on one dive never change the next.
  function shuffle(seed, dive) {
    let n = 2166136261;
    for (const c of seed + '/' + dive) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    const deck = Object.keys(names).flatMap(id => [id, id, id]);
    for (let i = deck.length - 1; i > 0; i--) {
      n = (Math.imul(1664525, n) + 1013904223) >>> 0;
      const j = Math.floor(n / 4294967296 * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }
  function prepare(s) {
    s.dive = s.log.length + 1;
    s.deck = shuffle(s.seed, s.dive);
    s.line = [];
    s.phase = 'dive';
    s.used = false;
  }
  function start(seed) {
    const s = {seed, log:[], moves:[]};
    prepare(s);
    return s;
  }
  const points = (id, step) => (treasure[id] || 0) * (step >= 6 ? 2 : 1);
  const cargo = s => s.line.reduce((total, id, i) => total + points(id, i+1), 0);
  const bank = s => s.log.reduce((total, entry) => total + entry.points, 0);
  const repeats = (s, id) => creatures.includes(id) && s.line.includes(id);
  const over = s => s.phase === 'rest' || s.phase === 'finish';
  function risk(s) {
    if (over(s)) return null;
    const pool = s.phase === 'scan' ? s.deck.slice(0,2) : s.deck;
    const bad = pool.filter(id => repeats(s,id)).length;
    return {bad, total:pool.length, percent:Math.round(100 * bad / pool.length)};
  }
  function close(s, reason) {
    const points = reason === 'repeat' ? 0 : cargo(s) + (reason === 'reef' ? bonus : 0);
    s.log.push({reason, points, depth:s.line.length * 10});
    s.phase = s.dive === dives ? 'finish' : 'rest';
  }
  function encounter(s, id) {
    const lost = repeats(s,id);
    s.line.push(id);
    s.phase = 'dive';
    if (lost) close(s,'repeat');
    else if (s.line.length === limit) close(s,'reef');
  }
  function act(s, move) {
    if (move === 'next' && s.phase === 'rest') {
      prepare(s);
    } else if (move === 'surface' && !over(s) && s.line.length) {
      close(s, 'surface');
    } else if (move === 'sonar' && s.phase === 'dive' && !s.used) {
      s.used = true;
      s.phase = 'scan';
    } else if (move === 'dive' && s.phase === 'dive') {
      encounter(s,s.deck.shift());
    } else if (s.phase === 'scan' && (move === 'left' || move === 'right')) {
      const pair = s.deck.splice(0,2);
      encounter(s,pair[move === 'left' ? 0 : 1]);
    } else {
      return false;
    }
    s.moves.push(move);
    return true;
  }
  function restore(record) {
    if (!record || typeof record.seed !== 'string' || record.seed.length > 80 ||
        !Array.isArray(record.moves) || record.moves.length > dives * (limit + 2)) return null;
    const s = start(record.seed);
    for (const action of record.moves) if (!act(s, action)) return null;
    return s;
  }
  const api = {treasure, creatures, names, dives, limit, bonus, shuffle, start, points,
    cargo, bank, repeats, over, risk, act, restore};
  scope.Drift = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
