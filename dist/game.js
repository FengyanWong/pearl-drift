(() => {
  'use strict';
  const G = Drift, art = DriftArt.icon;
  const $ = id => document.getElementById(id);
  const modal = document.querySelector('dialog');
  const key = 'pearl-drift.save.v1';
  const paths = {
    compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 8l-2.5 5.5L8 16l2.5-5.5Z',
    scan:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-9M6 8l.1 0',
    depth:'M12 3v11m-5-5 5 5 5-5M2 18q3-3 6 0t6 0 7 0',
    down:'M5 5l7 7 7-7M5 12l7 7 7-7',
    up:'M5 12l7-7 7 7M5 19l7-7 7 7',
    cargo:'M3 11V8q0-3 3-3h12q3 0 3 3v3m-18 0v8h18v-8H3m5-6v14m8-14v14m-4-8v3',
    off:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
    on:'M3 9h4l5-5v16l-5-5H3ZM15 8q4 4 0 8M18 5q7 7 0 14'
  };
  function glyph(id) {
    const inner = id === 'coin'
      ? '<circle cx="12" cy="12" r="10" fill="#ffbd32" stroke="#ffe891"/><path fill="#a4611d" stroke="none" d="M12 4q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Z"/>'
      : '<path d="'+paths[id]+'"/>';
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+inner+'</svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(span => span.innerHTML = glyph(span.dataset.icon));
  $('values').innerHTML = Object.entries(G.treasure).map(([id,n]) =>
    '<span title="'+G.names[id]+'" aria-label="'+G.names[id]+', '+n+' points">'+art(id)+'+'+n+'</span>').join('');

  const today = () => new Date().toISOString().slice(0,10);
  function freeSeed() {
    return 'reef-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  }
  let state, audio;
  let saved = {best:0, date:'', daily:0, sound:false};
  try {
    const old = JSON.parse(localStorage.getItem(key));
    if (old) {
      for (const name of Object.keys(saved)) {
        if (typeof old[name] === typeof saved[name]) saved[name] = old[name];
      }
      state = G.restore(old.game);
    }
  } catch { /* A new game also works without storage. */ }
  state ||= G.start('lagoon-65');
  const daily = () => /^\d{4}-\d\d-\d\d$/.test(state.seed);
  const best = () => daily() ? (saved.date === state.seed ? saved.daily : 0) : saved.best;
  function save() {
    if (state.phase === 'finish') {
      if (daily()) {
        saved.daily = Math.max(best(),G.bank(state));
        saved.date = state.seed;
      } else saved.best = Math.max(saved.best,G.bank(state));
    }
    saved.game = {seed:state.seed,moves:state.moves};
    try {
      localStorage.setItem(key,JSON.stringify(saved));
      $('saved').textContent = 'Saved on this device';
    } catch { $('saved').textContent = 'Playing without autosave'; }
  }
  function chime(...notes) {
    if (!saved.sound || !window.AudioContext) return;
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      notes.forEach((hz,i) => {
        const osc = audio.createOscillator(), gain = audio.createGain();
        const t = audio.currentTime + i*.12;
        osc.type = 'sine';
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(.08,t+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.52);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t+.53);
      });
    } catch { /* Optional audio. */ }
  }
  function soundIcon() {
    $('sound').innerHTML = glyph(saved.sound ? 'on' : 'off');
    $('sound').setAttribute('aria-pressed',saved.sound);
  }
  $('sound').onclick = () => {
    saved.sound = !saved.sound;
    soundIcon();
    chime(523,784);
    save();
  };

  function lineText() {
    const depth = state.line.length;
    const last = state.line.at(-1);
    const amount = G.points(last,depth);
    const name = G.names[last];
    if (G.over(state)) {
      const result = state.log.at(-1);
      if (result.reason === 'repeat') return ['Second '+name.toLowerCase()+'!', G.cargo(state)+' points lost. The bank is safe.'];
      if (result.reason === 'reef') return ['Reef reached!',result.points+' banked, including the 10-point bonus.'];
      return ['Safely aboard',result.points+' points added to your bank.'];
    }
    if (state.phase === 'scan') return ['Choose a find','Take one signal and leave the other behind.'];
    if (!last) return [state.dive === 1 ? 'Dive for treasure' : 'Back at the surface',
      'Bank your cargo before a creature repeats.'];
    const next = depth === 5 ? 'Treasure doubles on the next dive step!' :
      depth === 9 ? 'One safe step to the 10-point bonus.' :
      G.risk(state).bad ? 'Keep diving or surface to bank your cargo.' : 'No repeats possible on the next step.';
    if (amount) return [name+'  +'+amount, next];
    return [name+' spotted','A second '+name.toLowerCase()+' will cost you this cargo.'];
  }

  function deckPanel() {
    const closed = G.over(state);
    const scanning = state.phase === 'scan';
    const risk = G.risk(state);
    $('diveNumber').textContent = 'Dive '+state.dive+' of 3';
    $('mode').textContent = daily() ? 'Daily reef' : 'Free play';
    $('bank').textContent = G.bank(state);
    $('log').innerHTML = Array.from({length:G.dives},(_,i) => {
      const entry = state.log[i], active = !closed && state.dive === i+1;
      const lost = entry?.reason === 'repeat';
      const value = entry ? (lost ? 'Lost' : '+'+entry.points) : (active ? 'Diving' : '—');
      return '<div class="'+(active?'active':lost?'lost':'')+'">Dive '+(i+1)+'<b>'+value+'</b></div>';
    }).join('');
    $('seen').innerHTML = G.creatures.map(id => {
      const seen = G.repeats(state,id);
      return '<div class="'+(seen?'marked':'')+'" role="img" aria-label="'+G.names[id]+(seen?', encountered':', not yet seen')+'">'+art(id)+G.names[id]+'</div>';
    }).join('');
    $('riskLabel').textContent = scanning ? 'Bad signals' : closed ? 'Dive result' : 'Repeat risk';
    $('risk').textContent = scanning ? risk.bad+' of 2' : closed ?
      (state.log.at(-1).reason === 'repeat' ? 'Lost' : 'Safe') : risk.percent+'%';
    $('risk').title = risk ? risk.bad+' of '+risk.total+' possible encounters are repeats' : '';
    const warning = closed ? state.log.at(-1).reason === 'repeat' : risk.percent >= 30;
    document.querySelector('.watch').style.setProperty('--tone',warning?'var(--red)':risk?.bad?'var(--gold)':'var(--mint)');
    $('level').style.width = (closed ? 100 : risk.percent)+'%';
    $('rule').textContent = closed ? 'Every new dive starts with fresh creatures and one sonar scan.' :
      scanning ? 'A repeat loses your cargo. Choose a safe find or surface.' :
      'See the same creature twice and lose this dive’s cargo.';
    $('record').textContent = (daily() ? 'Daily best · '+state.seed+' · ' : 'Best voyage · ')+best()+' pts';
  }

  function controls() {
    const scan = state.phase === 'scan';
    const closed = G.over(state);
    const div = document.querySelector('.actions');
    div.classList.toggle('scanning',scan);
    div.classList.toggle('between',closed);
    $('go').hidden = scan;
    $('goText').textContent = state.phase === 'finish' ? 'Voyage results' : closed ? 'Start dive '+(state.dive+1) : 'Dive deeper';
    $('sonar').hidden = scan || closed;
    $('sonar').disabled = state.used;
    $('scanText').textContent = state.used ? 'Used' : 'Sonar';
    $('sonar').title = 'Once per dive, choose between two finds';
    $('surface').hidden = closed;
    $('surface').disabled = !state.line.length;
    $('surfaceText').textContent = !state.line.length ? 'Surface' : 'Surface +'+G.cargo(state);
    ['left','right'].forEach((key,i) => {
      const button = $(key);
      button.hidden = !scan;
      if (!scan) return;
      const id = state.deck[i], bad = G.repeats(state,id);
      const amount = G.points(id,state.line.length+1);
      const caption = G.names[id]+(bad?' · Repeat':amount?' +'+amount:'');
      button.classList.toggle('danger',bad);
      button.innerHTML = art(id)+'<span>'+caption+'</span><kbd>'+(i+1)+'</kbd>';
      button.setAttribute('aria-label','Signal '+(i+1)+', '+caption);
    });
  }

  function draw() {
    const depth = state.line.length, last = state.line.at(-1);
    const busted = G.over(state) && state.log.at(-1).reason === 'repeat';
    const scan = state.phase === 'scan';
    $('depth').textContent = (depth * 10)+' m';
    $('cargo').textContent = G.over(state) ? 0 : G.cargo(state);
    $('water').style.setProperty('--shade',depth/10);
    $('signal').className = scan ? 'pair' : busted ? 'repeat' : '';
    $('signal').innerHTML = scan ? art(state.deck[0])+art(state.deck[1]) : last ? art(last) : '<strong>?</strong>';
    const [title,hint] = lineText();
    $('headline').textContent = title;
    $('hint').textContent = hint;
    $('path').innerHTML = Array.from({length:G.limit},(_,i) => {
      const id = state.line[i], next = !G.over(state) && i === depth;
      const score = G.points(id,i+1);
      const note = id ? G.names[id]+(score ? ' +'+score : '') : next ? 'Next' : 'Unknown';
      const style = id ? (busted && i+1===depth ? 'busted found' : 'found') : next ? 'current' : '';
      return '<li class="'+style+'" title="'+note+'" aria-label="'+((i+1)*10)+' metres, '+note+'"><span>'+
        (id ? art(id) : next ? '?' : '·')+'</span>'+((i+1)*10)+' m</li>';
    }).join('');
    deckPanel();
    controls();
  }

  function doMove(move) {
    if (modal.open) return;
    if (move === 'go') {
      if (state.phase === 'finish') return result();
      move = state.phase === 'rest' ? 'next' : 'dive';
    }
    if (!G.act(state,move)) return;
    const lost = G.over(state) && state.log.at(-1).reason === 'repeat';
    if (lost) chime(294,220,147);
    else if (G.over(state)) chime(523,659,784,1046);
    else if (move === 'sonar') chime(988,988);
    else if (move === 'next') chime(392,523);
    else if (G.treasure[state.line.at(-1)]) chime(660,880);
    else chime(220,330);
    save();
    draw();
    if (state.phase === 'finish') result();
  }
  function start(seed) {
    state = G.start(seed);
    modal.close();
    save();
    draw();
  }
  function show(title,copy,choices) {
    const area = $('panel');
    area.innerHTML = '<h2 id="dialogTitle">'+title+'</h2>'+copy;
    for (const [label,detail,action] of choices) {
      const button = document.createElement('button');
      if (!detail) button.className = 'primary';
      button.textContent = label;
      if (detail) {
        const note = document.createElement('small');
        note.textContent = detail;
        button.append(note);
      }
      button.onclick = action;
      area.append(button);
    }
    if (!modal.open) modal.showModal();
    area.querySelector('.primary').focus({preventScroll:true});
  }
  function result() {
    const score = G.bank(state);
    const badge = score >= 50 ? 'Gold compass' : score >= 30 ? 'Silver compass' : score >= 16 ? 'Bronze compass' : 'Voyage complete';
    const list = state.log.map((e,i) => 'Dive '+(i+1)+' · '+e.points).join(' &nbsp; ');
    show(badge,'<div class="result"><img src="sub.svg" alt=""><h2>'+score+' points</h2><p>'+list+'</p><p>'+
      (daily()?'Daily best ':'Best voyage ')+best()+'</p></div>',[
      ['View dive log','Return to your final dive.',() => modal.close()],
      ['Choose a voyage','Visit the daily reef or start free play.',voyages],
      [daily()?'Retry daily reef':'Play again',null,() => start(daily()?state.seed:freeSeed())]
    ]);
  }
  function voyages() {
    show('Choose a voyage','<p>Starting a voyage replaces your current three dives. Best scores stay on this device.</p>',[
      ['Free play','A freshly shuffled reef for each voyage.',() => start(freeSeed())],
      ['Daily reef · '+today(),'The same three decks for everyone until midnight UTC.',() => start(today())],
      ['Go back',null,() => modal.close()]
    ]);
  }
  function help() {
    show('How to play',
      '<p>Bank as many points as you can in <b>three dives</b>. Each dive has three of every treasure and creature, shuffled together.</p>'+
      '<p><b>Dive deeper (D)</b> to draw a find. The first encounter with each creature is safe. A repeat ends the dive and loses its cargo.</p>'+
      '<p><b>Surface (B)</b> to bank your cargo. Banked points are safe. Treasure is worth double from 60 m. Reach 100 m safely to bank automatically with 10 extra points.</p>'+
      '<p><b>Sonar (S)</b> reveals two finds once per dive. Pick one with 1 or 2, or surface. The other find is discarded.</p>'+
      '<p>Earn a bronze compass at 16 points, silver at 30 and gold at 50.</p>',[['Got it',null,() => modal.close()]]);
  }
  $('help').onclick = help;
  $('voyages').onclick = voyages;
  for (const command of ['go','surface','sonar','left','right']) $(command).onclick = () => doMove(command);
  document.addEventListener('keydown',event => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || modal.open) return;
    const move = {d:'go',s:'sonar',b:'surface','1':'left','2':'right'}[event.key.toLowerCase()];
    if (move) {
      event.preventDefault();
      doMove(move);
    }
    if (event.key === '?') help();
  });
  soundIcon();
  draw();
  if (saved.game) $('saved').textContent = 'Saved on this device';
  if (state.phase === 'finish') result();
})();
