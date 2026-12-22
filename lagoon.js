/* Lagoon: shared progress, weekly goal and question engine for the P2 games in Mermaid Times.
   Saved on the phone only (localStorage). */
(function(){
const KEY = 'lagoon-v1', MT_KEY = 'mermaid-times-v1', GOAL_DAYS = 4, DAY_PRACTICE = 20;
const TOPICS = {
  tables:{name:'Times tables', page:'index.html'},
  numbers:{name:'Numbers to 1000', page:'numbers.html'},
  sums:{name:'Shell Sums', page:'sums.html'},
  words:{name:'Word problems', page:'words.html'},
  money:{name:'Money', page:'money.html'},
  time:{name:'Time', page:'clock.html'},
  measure:{name:'Measuring', page:'measure.html'},
  fractions:{name:'Fractions', page:'fractions.html'},
  shapes:{name:'Shapes & graphs', page:'shapes.html'},
  english:{name:'English spelling', page:'english.html'}
};

/* ---------- storage ---------- */
function load(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
let L = load(KEY); if (!L || typeof L !== 'object') L = {};
L.days = L.days || {}; L.topics = L.topics || {}; L.tricky = L.tricky || {};
function save(){ try { localStorage.setItem(KEY, JSON.stringify(L)); } catch(e){} }

/* ---------- dates ---------- */
function dayKey(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
function monday(d){ d = new Date(d || new Date()); d.setHours(12,0,0,0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }
function weekDays(d){ const m = monday(d); return [0,1,2,3,4,5,6].map(i => { const x = new Date(m); x.setDate(m.getDate() + i); return x; }); }

/* ---------- weekly goal: any finished maths game or English spelling round ---------- */
function mtDone(k){ const mt = load(MT_KEY); const r = mt && mt.days && mt.days[k]; return !!r && ((r.races || 0) >= 1 || (r.pq || 0) >= DAY_PRACTICE); }
function dayDone(k){ const r = L.days[k]; return mtDone(k) || !!(r && r.sessions && r.sessions.length); }
function weekCount(d){ return weekDays(d).filter(x => dayDone(dayKey(x))).length; }
function session(topic){
  const k = dayKey(), wasDone = dayDone(k), before = weekCount();
  const r = L.days[k] || (L.days[k] = {sessions:[]});
  r.sessions.push(topic); save();
  return {dayNew: !wasDone, week: weekCount(), goalNow: before < GOAL_DAYS && weekCount() >= GOAL_DAYS};
}

/* ---------- per-topic tallies and tricky items ---------- */
function topic(t){ return L.topics[t] || (L.topics[t] = {q:0, first:0, days:{}}); }
function tally(t, firstTry){
  const s = topic(t), k = dayKey(); s.q++; if (firstTry) s.first++;
  const d = s.days[k] || (s.days[k] = [0, 0]); d[0]++; if (firstTry) d[1]++;
  save();
}
/* a tricky item is set free after 2 right first time in a row, on 2 different days */
function answer(t, key, label, firstTry){
  tally(t, firstTry);
  const tt = L.tricky[t] || (L.tricky[t] = {}), it = tt[key], k = dayKey();
  if (!firstTry){ tt[key] = {label, streak:0, days:[], last:Date.now(), misses:(it ? it.misses : 0) + 1}; }
  else if (it){ it.streak++; if (!it.days.includes(k)) it.days.push(k); if (it.streak >= 2 && it.days.length >= 2) delete tt[key]; }
  save();
}
function trickyList(t){ return Object.entries(L.tricky[t] || {}).map(([key, v]) => Object.assign({key}, v)).sort((a, b) => b.last - a.last); }
function weekStats(t, d){
  const s = L.topics[t]; let q = 0, first = 0;
  if (s) weekDays(d).forEach(x => { const r = s.days[dayKey(x)]; if (r){ q += r[0]; first += r[1]; } });
  return {q, first};
}

/* ---------- small helpers for games ---------- */
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let enVoice = null;
function pickVoice(){ try { const vs = speechSynthesis.getVoices(); enVoice = vs.find(v => /en[-_]GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; } catch(e){} }
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch(e){}
function say(text){ try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = enVoice ? enVoice.lang : 'en-GB'; if (enVoice) u.voice = enVoice; u.rate = 0.85; speechSynthesis.speak(u); } catch(e){} }

const I = {
  back:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  close:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  del:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8C2F5A" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="M12 9l5 6M17 9l-5 6"/></svg>',
  star:(on, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${on ? '#F2B630' : '#E3EAEE'}" stroke="${on ? '#B98A15' : '#C9D5DC'}" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`
};
const PRAISE = ['Fin-tastic!','Shell yes!','Splash-tastic!','Whale done!','Spot on!','Sea-riously good!'];

/* ---------- question engine ----------
   A game is {topic, title, sub, brand (svg), modes:[{id, name, desc, icon, make(params?) -> question}]}.
   A question: {key, label, ask, story?, speak?, art?, type:'boxes'|'choice'|'custom',
     boxes:[{pre, post, max, ans, alt:[...], frac:'top'|'bottom', step}], choices:[{html, ok}], cols, small,
     custom:{html(q), act(q, arg), check(q) -> true|false|null, reveal(q)}, hint, explain}.
   mode.make(params) must rebuild the same question when given q.params (for tricky items). */
function game(G){
  const N = G.count || 10;
  let screen = 'home', S = null, Q = null;
  const $ = id => document.getElementById(id);

  function build(modeId, fixed){
    if (fixed) return fixed;
    const modes = modeId === 'mix' ? G.modes : [G.modes.find(m => m.id === modeId)];
    const tricky = shuffle(trickyList(G.topic)).filter(t => !modeId || modeId === 'mix' || t.key.startsWith(modeId + '|'));
    const qs = [], seen = new Set();
    tricky.slice(0, 3).forEach(t => { const [mid, ...rest] = t.key.split('|'), m = G.modes.find(x => x.id === mid); if (m){ const q = make(m, JSON.parse(rest.join('|'))); if (q){ q.wasTricky = true; qs.push(q); seen.add(q.key); } } });
    let guard = 0;
    while (qs.length < N && guard++ < 400){
      const m = modeId === 'mix' ? modes[(qs.length + guard) % modes.length] : modes[0];
      const q = make(m); if (!q || seen.has(q.key)) continue;
      seen.add(q.key); qs.push(q);
    }
    return shuffle(qs);
  }
  function make(m, params){
    const q = m.make(params); if (!q) return null;
    q.mode = m.id; q.key = m.id + '|' + JSON.stringify(q.params);
    return q;
  }
  function start(modeId, list, title){
    S = {modeId, title: title || (modeId === 'mix' ? 'Mixed' : (G.modes.find(m => m.id === modeId) || {}).name || 'Practice'), qs: list || build(modeId), i:0, res:[]};
    open();
  }
  function open(){
    Q = S.qs[S.i]; Q.tries = 0; Q.status = 'todo'; Q.vals = (Q.boxes || []).map(() => ''); Q.cur = 0; Q.bad = []; Q.msg = ''; Q.picked = [];
    if (Q.custom && Q.custom.init) Q.custom.init(Q);
    go('q');
  }

  /* views */
  function homeView(){
    const tr = trickyList(G.topic).length, ws = weekStats(G.topic);
    return `<div class="top"><a class="icon-btn" href="./" aria-label="Back to Mermaid Times">${I.back}</a><span style="flex:1"></span><span class="pill">${weekCount()} of ${GOAL_DAYS} days</span></div>
    <div class="brand">${G.brand || ''}<h1>${esc(G.title)}</h1><p>${esc(G.sub || '')}</p></div>
    <button class="menu hero" data-act="start" data-arg="mix"><span class="ico">${G.mixIcon || '★'}</span><span class="txt"><span class="name">Mix of everything</span><span class="desc">${N} questions · counts as today</span></span></button>
    ${G.modes.map(m => `<button class="menu" data-act="start" data-arg="${m.id}"><span class="ico">${m.icon || ''}</span><span class="txt"><span class="name">${esc(m.name)}</span><span class="desc">${esc(m.desc || '')}</span></span></button>`).join('')}
    ${tr ? `<button class="menu pink" data-act="tricky"><span class="ico">!</span><span class="txt"><span class="name">Tricky ones</span><span class="desc">${tr} to practise again</span></span></button>` : ''}
    <p class="muted" style="text-align:center;font-size:13px">${ws.q ? `This week: ${ws.q} questions, ${Math.round(100 * ws.first / ws.q)}% right first time` : 'Every page of ' + N + ' questions counts towards this week’s swim.'}</p>
    <a class="link-btn" href="./">Mermaid Times</a>`;
  }
  function header(){
    const prog = S.qs.map((_, k) => `<i class="${k < S.res.length ? S.res[k].mark : k === S.i ? 'now' : ''}"></i>`).join('');
    return `<div class="top"><button class="icon-btn" data-act="quit" aria-label="Stop">${I.close}</button><h1>${esc(S.title)}</h1><span class="pill">${S.i + 1} / ${S.qs.length}</span></div><div class="prog" aria-hidden="true">${prog}</div>`;
  }
  function boxHtml(k){
    const b = Q.boxes[k], v = Q.vals[k];
    let cls = '';
    if (Q.status === 'shown') cls = 'shown';
    else if (Q.status !== 'todo') cls = 'ok';
    else if (Q.bad.includes(k)) cls = 'bad';
    else if (k === Q.cur) cls = 'now';
    const shown = Q.status === 'shown' ? String(b.ans) : v;
    return `<button class="box ${cls}" data-act="box" data-arg="${k}" aria-label="Answer box ${k + 1}">${esc(shown)}${Q.status === 'todo' && k === Q.cur && !Q.bad.includes(k) ? '<span class="caret"></span>' : ''}</button>`;
  }
  function answerArea(){
    if (Q.type === 'boxes'){
      if (Q.frac) return `<div class="boxes">${Q.fracPre || ''}<span class="frac">${boxHtml(0)}<span class="line"></span>${boxHtml(1)}</span>${Q.fracPost || ''}</div>`;
      return `<div class="boxes">${Q.boxes.map((b, k) => `${b.step ? `<span class="step">${b.step}</span>` : ''}${b.pre ? `<span class="lbl">${b.pre}</span>` : ''}${boxHtml(k)}${b.post ? `<span class="lbl">${b.post}</span>` : ''}`).join('')}</div>`;
    }
    if (Q.type === 'choice'){
      if (!Q.order) Q.order = Q.keep ? Q.choices.map((_, i) => i) : shuffle(Q.choices.map((_, i) => i));
      return `<div class="choices ${Q.cols === 1 ? 'one' : Q.cols === 3 ? 'three' : ''}">${Q.order.map(i => { const c = Q.choices[i];
        let cls = ''; if (Q.status !== 'todo'){ cls = c.ok ? 'ok' : Q.picked.includes(i) ? 'bad' : 'dim'; } else if (Q.picked.includes(i)) cls = 'bad';
        return `<button class="choice ${Q.small ? 'small' : ''} ${cls}" data-act="pick" data-arg="${i}" ${Q.status !== 'todo' || Q.picked.includes(i) ? 'disabled' : ''}>${c.html}</button>`; }).join('')}</div>`;
    }
    return Q.custom.html(Q);
  }
  function qView(){
    let fb = '';
    if (Q.status === 'right') fb = `<div class="fb ok"><b>${PRAISE[S.i % PRAISE.length]}</b> ${Q.explainRight || ''}</div>`;
    else if (Q.status === 'fixed') fb = `<div class="fb ok"><b>You fixed it!</b> ${Q.explainRight || ''}</div>`;
    else if (Q.status === 'shown') fb = `<div class="fb tip"><b>Here’s how.</b> ${Q.explain || ''}</div>`;
    else if (Q.msg) fb = `<div class="fb no">${Q.msg}</div>`;
    const done = Q.status !== 'todo', last = S.i === S.qs.length - 1;
    let controls;
    if (done) controls = `<div class="btn-row" style="margin-top:auto"><button class="btn coral" data-act="next">${last ? 'See my stars' : 'Next'}</button></div>`;
    else if (Q.type === 'boxes') controls = `<div class="pad" role="group" aria-label="Number pad">${[1,2,3,4,5,6,7,8,9].map(n => `<button data-act="key" data-arg="${n}">${n}</button>`).join('')}
      <button class="del" data-act="key" data-arg="del" aria-label="Delete">${I.del}</button><button data-act="key" data-arg="0">0</button><button class="go" data-act="check">Check</button></div>`;
    else if (Q.type === 'custom') controls = `<div class="btn-row" style="margin-top:auto"><button class="btn main" data-act="check">Check</button></div>`;
    else controls = '';
    return `${header()}
    <div class="qcard">
      ${Q.speak ? `<button class="readme" data-act="speak">Read it to me</button>` : ''}
      ${Q.story ? `<div class="story">${Q.story}</div>` : ''}
      ${Q.art ? `<div class="art">${typeof Q.art === 'function' ? Q.art(Q) : Q.art}</div>` : ''}
      ${Q.ask ? `<div class="ask">${Q.ask}</div>` : ''}
    </div>
    ${answerArea()}
    ${fb}
    ${controls}`;
  }
  function resultsView(){
    const r = S.res, ok = r.filter(x => x.mark === 'ok').length, n = r.length, stars = ok >= n - 1 ? 3 : ok >= Math.ceil(n * 0.7) ? 2 : 1;
    const g = S.goal;
    let banner = '';
    if (g){
      if (g.goalNow) banner = `<a class="banner gold" href="./">4 days this week! Tap to go to Mermaid Times and claim your treasure.</a>`;
      else banner = `<div class="banner ${g.week >= GOAL_DAYS ? '' : 'soft'}">${g.dayNew ? 'Today counts!' : 'Today already counts.'} ${g.week >= GOAL_DAYS ? 'This week’s goal is done. Keep swimming!' : `${g.week} of ${GOAL_DAYS} days this week.`}</div>`;
    }
    return `<div class="app res" style="padding:8px 0 0;flex:1;gap:12px">
      ${G.brand || ''}
      <h1>${stars === 3 ? 'Shell-ebration!' : stars === 2 ? 'Lovely work!' : 'Good practice!'}</h1>
      <div class="stars" aria-label="${stars} of 3 stars">${I.star(stars >= 1, 46)}${I.star(stars >= 2, 60)}${I.star(stars >= 3, 46)}</div>
      <div class="big">${ok} / ${n}</div><p class="muted">right first time</p>
      ${banner}
      <div class="list">${r.map(x => `<div class="li"><span class="w">${esc(x.label)}</span><span class="m ${x.mark}">${x.mark === 'ok' ? 'Right' : x.mark === 'fix' ? 'Fixed' : 'Learning'}</span></div>`).join('')}</div>
      <div class="btn-row" style="width:100%;margin-top:auto"><button class="btn" data-act="home">Home</button>
      ${r.some(x => x.mark !== 'ok') ? `<button class="btn coral" data-act="redo" style="flex:1.4">Try the misses again</button>` : `<button class="btn coral" data-act="start" data-arg="${S.modeId === 'tricky' || S.modeId === 'redo' ? 'mix' : S.modeId}" style="flex:1.4">Another page</button>`}</div>
    </div>`;
  }

  /* answering */
  function keyPress(k){
    if (Q.status !== 'todo' || Q.type !== 'boxes') return;
    Q.msg = ''; Q.bad = Q.bad.filter(x => x !== Q.cur);
    const b = Q.boxes[Q.cur];
    if (k === 'del'){
      if (Q.vals[Q.cur] === '' && Q.cur > 0) Q.cur--;
      else Q.vals[Q.cur] = Q.vals[Q.cur].slice(0, -1);
    } else {
      if (Q.vals[Q.cur].length >= (b.max || 4)) { if (Q.cur < Q.boxes.length - 1) Q.cur++; else return; }
      Q.vals[Q.cur] += k;
      if (Q.vals[Q.cur].length >= (b.max || 4) && Q.cur < Q.boxes.length - 1) Q.cur++;
    }
    render();
  }
  function boxOk(k){
    const b = Q.boxes[k], v = Q.vals[k];
    if (v === '') return false;
    const want = [b.ans].concat(b.alt || []);
    return want.some(w => Number(v) === Number(w) && String(Number(v)) === String(Number(w)) && (b.exact ? v === String(w) : true));
  }
  function check(){
    if (Q.status !== 'todo') return;
    let ok;
    if (Q.type === 'boxes'){
      const empty = Q.vals.findIndex(v => v === '');
      if (empty >= 0){ Q.cur = empty; Q.msg = '<b>Fill in every box first.</b>'; render(); return; }
      if (Q.checkAll){ ok = Q.checkAll(Q.vals); Q.bad = ok ? [] : Q.boxes.map((_, k) => k); }
      else { Q.bad = Q.boxes.map((_, k) => k).filter(k => !boxOk(k)); ok = !Q.bad.length; }
      if (!ok) Q.cur = Q.bad[0] || 0;
    } else if (Q.type === 'custom'){
      ok = Q.custom.check(Q);
      if (ok === null){ Q.msg = Q.custom.incomplete || '<b>Finish it first, then check.</b>'; render(); return; }
    }
    result(ok);
  }
  function result(ok){
    Q.tries++;
    if (ok){ finish(Q.tries === 1 ? 'right' : 'fixed'); return; }
    if (Q.tries >= 2){ if (Q.custom && Q.custom.reveal) Q.custom.reveal(Q); finish('shown'); return; }
    Q.msg = `<b>Not quite. Have another go.</b> ${Q.hint || ''}`;
    render();
  }
  function finish(status){
    Q.status = status; Q.msg = '';
    answer(G.topic, Q.key, Q.label, status === 'right');
    S.res.push({label:Q.label, mark: status === 'right' ? 'ok' : status === 'fixed' ? 'fix' : 'miss', q:Q});
    render();
  }
  function next(){
    if (S.i < S.qs.length - 1){ S.i++; open(); return; }
    S.goal = S.qs.length >= Math.min(N, 5) ? session(G.topic) : null;
    go('res');
  }

  function render(){
    const v = screen === 'home' ? homeView() : screen === 'q' ? qView() : resultsView();
    $('app').innerHTML = v;
    if (screen === 'q' && Q.custom && Q.custom.mount) Q.custom.mount(Q, $('app'));
  }
  function go(s){ const c = s !== screen; screen = s; render(); if (c) window.scrollTo(0, 0); }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
    const a = t.dataset.act, arg = t.dataset.arg;
    switch (a){
      case 'start': start(arg); break;
      case 'tricky': {
        const qs = shuffle(trickyList(G.topic)).slice(0, N).map(tk => { const [mid, ...rest] = tk.key.split('|'), m = G.modes.find(x => x.id === mid); return m ? make(m, JSON.parse(rest.join('|'))) : null; }).filter(Boolean);
        if (qs.length) start('tricky', qs, 'Tricky ones'); break;
      }
      case 'redo': { const qs = S.res.filter(x => x.mark !== 'ok').map(x => { const m = G.modes.find(mm => mm.id === x.q.mode); return make(m, x.q.params); }); start('redo', qs, 'Try again'); break; }
      case 'quit': case 'home': try { speechSynthesis.cancel(); } catch(_){} go('home'); break;
      case 'key': keyPress(arg); break;
      case 'box': if (Q.status === 'todo'){ Q.cur = +arg; render(); } break;
      case 'check': check(); break;
      case 'pick': {
        if (Q.status !== 'todo') break; const i = +arg;
        if (Q.choices[i].ok){ Q.tries++; finish(Q.tries === 1 ? 'right' : 'fixed'); }
        else { Q.picked.push(i); Q.tries++; if (Q.tries >= 2){ finish('shown'); } else { Q.msg = `<b>Not quite. Have another go.</b> ${Q.hint || ''}`; render(); } }
        break;
      }
      case 'speak': say(Q.speak); break;
      case 'next': try { speechSynthesis.cancel(); } catch(_){} next(); break;
      case 'c': if (Q && Q.status === 'todo' && Q.custom && Q.custom.act){ Q.msg = ''; Q.custom.act(Q, arg); render(); } break;
    }
  });
  document.addEventListener('keydown', e => {
    if (screen !== 'q' || !Q || Q.status !== 'todo') return;
    if (Q.type === 'boxes'){
      if (/^[0-9]$/.test(e.key)){ e.preventDefault(); keyPress(e.key); }
      else if (e.key === 'Backspace'){ e.preventDefault(); keyPress('del'); }
      else if (e.key === 'Enter'){ e.preventDefault(); check(); }
      else if (e.key === 'Tab' || e.key === 'ArrowRight'){ e.preventDefault(); Q.cur = Math.min(Q.cur + 1, Q.boxes.length - 1); render(); }
    }
  });
  if (location.hash === '#tricky' && trickyList(G.topic).length){ screen = 'home'; render(); document.querySelector('[data-act=tricky]')?.click(); }
  else render();
}

/* ---------- shared drawing helpers ---------- */
const SEA = {teal:'#0E7480', foam:'#C6EEE8', coral:'#C9452F', coralT:'#FDE3DC', sand:'#FFF1D6', gold:'#F2B630', pearl:'#F7D6E0', lilac:'#6D4BB8', lilacT:'#EEE8FA', ink:'#123B57', soft:'#3F6178', line:'#B9CAD3'};

window.Lagoon = {TOPICS, GOAL_DAYS, DAY_PRACTICE, dayKey, monday, weekDays, dayDone, weekCount, session, tally, answer, trickyList, weekStats, data:() => L,
  reset(){ L = {days:{}, topics:{}, tricky:{}}; save(); },
  rint, pick, shuffle, esc, say, game, I, SEA};
})();
