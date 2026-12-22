/* Pages and progress. English only; content files keep a second language that this version does not show. */
(function () {
'use strict';
const KEY = 'amper1', $ = s => document.querySelector(s), main = $('#main');
const blank = () => ({ done: {}, at: {}, quiz: {}, stamps: {}, bugs: {}, wear: [], solved: {}, said: {}, exam: {}, name: '', quiet: false, big: false, last: '' });
let store = blank(); try { store = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) { /* private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) { /* private mode */ } };
const App = window.App = { get store() { return store; }, save };
const L = window.L = p => typeof p === 'string' ? p : p[0];
const T = window.T = (k, v) => { let s = L(UI[k] || ['?' + k, '?' + k]); for (const n in v || {}) s = s.split('{' + n + '}').join(v[n]); return s; };
window.md = p => esc(L(p)).split(/\n\n/).map(x => x.replace(/`([^`]+)`/g, (_, c) => '<code>' + c.replace(/-&gt;/g, '-\u2060&gt;') + '</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')).join('<br><br>');
const LESSONS = ROOMS.flatMap(r => r.lessons.map(l => Object.assign(l, { room: r }))), byId = id => LESSONS.find(l => l.id === id);
const nStamps = () => Object.keys(store.stamps).length;
const roomDone = r => r.lessons.every(l => store.done[l.id]) && store.stamps[r.id];
const nextUp = () => { const l = LESSONS.find(l => !store.done[l.id]); if (l) return '#/lesson/' + l.id; const r = ROOMS.find(r => !store.stamps[r.id]); return r ? '#/quiz/' + r.id : '#/play'; };
const roomNow = () => { const l = LESSONS.find(l => !store.done[l.id]); return l ? l.room.id : -1; };
const toast = s => { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };
const live = s => { $('#live').textContent = s.replace(/<[^>]+>/g, ''); };
const addBug = e => { const first = !store.bugs[e.code]; store.bugs[e.code] = (store.bugs[e.code] || 0) + 1; save(); if (first) toast(T('bugSaved')); };
const bubble = (html, o = {}) => `<div class="talk ${o.cls || ''}">${store.quiet && !o.keep ? '' : `<div class="talk-fox" data-same="${esc(JSON.stringify([o.fox, store.wear]))}">${Fox.fox(Object.assign({ wear: store.wear }, o.fox))}</div>`}<div class="bubble">${html}</div></div>`;
/* the wolf: one short line when something goes right. The words are chosen once and then stay until the next step */
const wolfText = s => s.split('{a}').join(store.name || T('friend'));
const wolfSay = (kind, skip) => {
  const all = WOLF[kind], at = store.said = Object.assign({}, store.said); let i = at[kind] || 0, s;
  if (!at.hello) { at.hello = 1; s = WOLF.hello; } else { while (skip && skip.test(all[i % all.length])) i++; s = all[i % all.length]; at[kind] = i + 1; }
  save(); return { s: wolfText(s), mood: ['happy', 'wink', 'open'][i % 3] };
};
const wolfRow = w => w ? `<div class="wolf" data-k="wolf" data-same="${esc(w.s)}"><p><span class="sr">The wolf says: </span>${esc(w.s)}</p>${store.quiet ? '' : `<div class="wolf-peek">${Wolf.face(w.mood)}</div>`}</div>` : '';
const hasGift = r => r.lessons.every(l => store.done[l.id]);
let S = {}, route = '';

/* ---------------------------------------------------------------- frame */
function frame() {
  document.title = T('title'); $('.skip').textContent = T('skip');
  document.documentElement.className = M.calm() ? 'calm' : ''; document.body.className = store.big ? 'big' : '';
  const cur = route.split('/')[1] || '', on = k => (k === '' ? ['', 'map', 'lesson', 'quiz', 'exam'] : [k]).includes(cur) ? 'aria-current="page"' : '';
  const ic = { '': '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>', play: '<path d="M8 6l-5 6 5 6M16 6l5 6-5 6"/>', notes: '<path d="M5 3h11l3 3v15H5zM8 9h8M8 13h8M8 17h5"/>', errors: '<path d="M12 8c4 0 5 3 5 6s-2 6-5 6-5-3-5-6 1-6 5-6zM12 8v12M9 8c0-3 6-3 6 0M3 9l4 2M21 9l-4 2M3 19l4-2M21 19l-4-2"/>', pass: '<path d="M3 6h18v12H3zM8 10v4M12 10h6M12 14h4"/>' };
  const item = (k, t) => `<a href="#/${k}" data-k="${k || 'home'}" class="n-${k || 'home'}" ${on(k)}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic[k]}</svg><span>${T(t)}</span></a>`;
  M.morph($('#top'), `<a class="brand" data-k="brand" data-same="b" href="#/">${Fox.mark()}<span>Amper</span></a><nav data-k="nav" aria-label="${T('menu')}">${item('', 'learn')}${item('play', 'play')}${item('notes', 'notes')}${item('errors', 'errors')}${item('pass', 'pass')}</nav>`);
}

/* ---------------------------------------------------------------- home and map */
const HELLO = ['Hi!', 'Hee hee!', 'That tickles!', 'Ready when you are.', 'Down we go!', 'You smell like berries.'];
function home() {
  S.n = S.n || 3; const started = Object.keys(store.done).length > 0, now = roomNow(), wear = store.wear;
  main.innerHTML = `<section class="hero" data-scene>${Art.sun()}${Art.cloud(1)}${Art.cloud(2)}${Art.cloud(3)}<div class="hero-in"><h1><span data-l>${T('h1a')}</span><br><span data-l>${T('h1b')}</span></h1><p>${T('lead')}</p><a class="btn pri xl" href="${nextUp()}">${started ? T('goon') : T('start')}</a></div>
      <div class="scene">${Art.hill()}<button type="button" class="hero-fox" aria-label="Say hi to Amper"><span class="say" aria-live="polite"></span><span class="fx-body">${Fox.fox({ wear })}</span></button></div></section>
    ${Exam.door()}<section class="try lip" data-paste="0"><div class="try-text"><h2>${T('tryT')}</h2><p>${T('tryB')}</p>
        <div class="try-code"><code><i class="k-type">int</i> berries = </code><span class="spin"><button type="button" data-n="-1" aria-label="-1">−</button><output>${S.n}</output><button type="button" data-n="1" aria-label="+1">+</button></span><code>;</code><button type="button" class="btn pri" data-go>${T('run')}</button></div><p class="try-ok" aria-live="polite">${S.tried ? T('tryAfter') : ''}</p></div>
        <div class="try-hill"><div class="hill"></div></div></section>
      <section class="map" aria-labelledby="mapT"><h2 id="mapT">${T('mapT')}</h2><p>${T('mapB')}</p><div class="rooms"><svg class="tunnel" aria-hidden="true"></svg><div class="runner" aria-hidden="true">${Fox.fox({ pose: 'run', mood: 'happy', wear: wear.filter(w => w !== 'scarf') })}</div>
      ${ROOMS.map((r, i) => `<article class="room ${i % 2 ? 'right' : 'left'} ${roomDone(r) ? 'lit' : ''} ${r.id === now ? 'now' : ''}" id="room${r.id}" data-scene><div class="cave">${Art.room(r.id)}<div class="visitor">${Fox.face('happy', wear)}</div>${store.stamps[r.id] ? Art.stamp(r.id, 1) : ''}${r.id === now ? `<span class="flag">${T('here')}</span>` : ''}</div>
        <div class="room-text"><h3><span class="num">${r.id}</span>${L(r.name)}</h3><p>${L(r.topic)}</p><ul>${r.lessons.map(l => `<li><a href="#/lesson/${l.id}"><b class="lamp ${store.done[l.id] ? 'on' : ''}"></b>${L(l.t)}</a></li>`).join('')}<li><a href="#/quiz/${r.id}"><b class="lamp q ${store.stamps[r.id] ? 'on' : ''}"></b>${T('quiz')}</a></li></ul></div></article>`).join('')}</div></section>
      <footer class="foot" data-scene><div class="foot-fox">${Fox.fox({ pose: 'curl', wear })}<i class="z">z</i><i class="z">z</i><i class="z">z</i></div><div><p class="bye">${T('tail', { a: esc(store.name || T('friend')) })}</p><p class="small">${T('about')}</p></div></footer>`;
  const box = main.querySelector('.try-hill .hill'), snap = () => hillHTML(CFox.runAll(`int main(void)\n{\n int berries = ${S.n};\n return 0;\n}`).vm.last, []);
  M.morph(box, snap());
  main.querySelector('.try').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) { S.n = Math.max(0, Math.min(99, S.n + +b.dataset.n)); const o = main.querySelector('.spin output'); o.textContent = S.n; M.anim(o, [{ transform: `translateY(${b.dataset.n > 0 ? 14 : -14}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 180); return; }
    S.tried = 1; M.morph(box, snap()); const den = box.querySelector('.den'), o = main.querySelector('.spin output').getBoundingClientRect(); den.classList.add('write'); for (let i = 0; i < Math.min(8, Math.max(1, S.n)); i++) M.fly({ x: o.left + o.width / 2, y: o.top + 10 }, den, S.n ? '●' : '0', i * 70); main.querySelector('.try-ok').textContent = T('tryAfter');
  };
  /* the opening: the hill unfolds, plants sprout, Amper drops in */
  if (!S.met) { S.met = 1; const q = x => main.querySelector(x);
    M.letters(q('.hero h1'), 60); M.anim(q('.hero-in p'), [{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, delay: 320 }); M.pop(q('.hero-in .btn'), 420);
    M.anim(q('.hill-back'), [{ transform: 'translateY(130px)' }, { transform: 'none' }], { duration: 640, delay: 60, easing: 'cubic-bezier(.2,1.25,.4,1)' }); M.anim(q('.hill-front'), [{ transform: 'translateY(190px)' }, { transform: 'none' }], { duration: 700, delay: 160, easing: 'cubic-bezier(.2,1.25,.4,1)' });
    M.anim(q('.sun'), [{ transform: 'translate(-260px,60px) rotate(-200deg)' }, { transform: 'none' }], { duration: 1000, delay: 120 }); [1, 2, 3].forEach(i => M.anim(q('.c' + i), [{ transform: `translateX(${i === 1 ? -400 : 400}px)` }, { transform: 'none' }], { duration: 900, delay: 80 * i }));
    main.querySelectorAll('.grow').forEach(g => M.anim(g, [{ transform: 'scale(.4,0)' }, { transform: 'scale(.9,1.2)', offset: .6 }, { transform: 'none' }], { duration: 420, delay: 880 + 500 * parseFloat(g.style.getPropertyValue('--x')), easing: 'ease-out' }));
    M.anim(q('.fx-body'), [{ transform: 'translateY(-1000px) rotate(-14deg)' }, { transform: 'translateY(0) scale(1.22,.72)', offset: .55, easing: 'ease-out' }, { transform: 'translateY(-46px) scale(.93,1.08)', offset: .74, easing: 'ease-in' }, { transform: 'scale(1.08,.93)', offset: .9 }, { transform: 'none' }], { duration: 900, delay: 420, easing: 'cubic-bezier(.5,0,.9,.6)' }); }
  let pats = 0, tm; const fx = main.querySelector('.hero-fox'), body = fx.querySelector('.fx-body'), sayEl = fx.querySelector('.say');
  fx.onclick = () => { pats++; sayEl.textContent = HELLO[(pats - 1) % HELLO.length]; M.pop(sayEl); M.heart(fx); body.innerHTML = Fox.fox({ mood: 'happy', pose: pats % 2 ? 'wave' : 'sit', wear }); if (pats % 4 === 0) M.anim(body, [{ transform: 'none' }, { transform: 'translateY(-70px) rotate(180deg)', offset: .5 }, { transform: 'rotate(360deg)' }], { duration: 620, easing: 'ease-in-out' }); else M.hop(body); clearTimeout(tm); tm = setTimeout(() => { sayEl.textContent = ''; body.innerHTML = Fox.fox({ wear }); }, 2200); };
  M.trail(main.querySelector('.rooms'), wear); M.watch(main);
}

/* ---------------------------------------------------------------- lesson */
const STEPS = ['see', 'guess', 'brk', 'fix', 'make'];
function lesson(id) {
  const l = byId(id); if (!l) return lost(); store.last = id; if (l.guide) return guide(l);
  if (S.id !== id) { S = { id, step: Math.min(store.at[id] || 0, 4), labs: {}, st: {} }; }
  const k = STEPS[S.step], names = UI.steps, st = S.st[k] = S.st[k] || {};
  main.innerHTML = `<div class="lesson ${k} ${S.dir > 0 ? 'fwd' : S.dir < 0 ? 'rev' : ''}"><header class="les-head"><a class="up" href="#/map/${l.room.id}">${l.room.id}. ${L(l.room.name)}</a><h1>${L(l.t)}</h1><ol class="steps" aria-label="${T('stepN', { a: S.step + 1, b: 5 })}">${STEPS.map((x, i) => `<li><button type="button" data-step="${i}" class="${i === S.step ? 'cur' : ''} ${S.st[x] && S.st[x].ok || store.done[id] ? 'ok' : ''}" ${i === S.step ? 'aria-current="step"' : ''}>${L(names[i])}</button></li>`).join('')}</ol></header>
    <div class="stage"><section class="tutor" aria-live="polite"></section><div class="lab"></div></div>
    <footer class="les-foot"><button type="button" class="btn gho" data-step="${S.step - 1}" ${S.step ? '' : 'disabled'}>${T('back')}</button><button type="button" class="btn ${st.ok ? 'pri' : 'sec'}" data-next>${S.step === 4 ? T('finish') : T('next')}</button></footer></div>`;
  const tutor = main.querySelector('.tutor'), D = l[k];
  const lab = S.labs[k] = S.labs[k] || new Lab({ code: D.code || l.see.code, editable: k !== 'see' && k !== 'guess', notes: k === 'see' ? D.notes : null });
  const talk = () => {
    const wrongFox = { mood: 'open', pose: 'tilt' }, happy = { mood: 'happy', pose: 'wave' }; let h = '';
    if (k === 'see') {
      const ln = lab.look || lab.nowLine(), note = ln && D.notes[ln];
      if (lab.state === 'done' && !lab.look) h = bubble(`<p>${T('watchEnd')}</p>`, { fox: happy });
      else if (ln) h = bubble(`<strong class="ln">${T('line', { n: ln })}</strong><p>${note ? md(note) : ln && /^return/.test(lab.code.split('\n')[ln - 1].trim()) ? md(ROOMS[0].lessons[0].see.notes[6]) : T('noNote')}</p>`);
      else h = bubble(`<p>${md(l.say)}</p>`, { fox: { mood: 'happy' } }) + `<p class="help">${T('watchHint')}</p>`;
    } else if (k === 'guess') {
      const pick = st.pick, o = pick === undefined ? null : D.opts[pick];
      h = bubble(o ? `<p>${md(o[1])}</p>` : `<p>${md(D.q)}</p>`, { fox: o ? o[2] ? happy : wrongFox : { pose: 'tilt' } }) + (o && o[2] ? wolfRow(st.wolf) : '') + (o ? `<p class="help">${md(D.q)}</p>` : '') + `<div class="opts">${order(D.opts, id).map(i => { const x = D.opts[i]; return `<button type="button" class="opt ${pick === i ? x[2] ? 'right' : 'wrong' : ''}" data-pick="${i}" aria-pressed="${pick === i}">${typeof x[0] === 'string' ? `<code>${esc(x[0]).replace(/`/g, '')}</code>` : md(x[0])}${pick === i ? `<span>${x[2] ? '✓' : '✗'}</span>` : ''}</button>`; }).join('')}</div>${o ? '' : `<p class="help">${T('guessFree')}</p>`}`;
    } else if (k === 'brk') {
      h = st.ok ? bubble(`<p>${md(D.after)}</p>`, { fox: happy }) + wolfRow(st.wolf) + `<p class="help">${md(D.task)}</p>` : bubble(`<p>${md(D.task)}</p>`, { fox: { mood: 'happy' } }) + (st.msg ? `<p class="help strong">${T(st.msg)}</p>` : '');
    } else {
      const hints = D.hints.slice(0, st.hint || 0); h = (st.ok ? bubble(`<p><strong>${T('yay')}</strong></p>`, { fox: happy }) + wolfRow(st.wolf) + `<p class="help">${md(D.task)}</p>` : bubble(`<p>${md(D.task)}</p>`, { fox: { pose: 'sit' } })) + (st.res && !st.ok ? result(st.res) : '');
      h += `<button type="button" class="btn pri wide" data-check>${T('check')}</button>`;
      if (!st.ok) h += hints.map(x => `<p class="hint">${md(x)}</p>`).join('') + (st.sol ? `<p class="hint">${T('solSay')}</p>` : `<button type="button" class="btn gho" data-hint>${(st.hint || 0) >= D.hints.length ? T('showSol') : st.hint ? T('hintNext') : T('hint')}</button>`);
      if (st.ok && k === 'make') h += `<details class="real" open><summary>${T('real')}</summary><p>${md(l.real)}</p></details>`;
    }
    const b0 = tutor.querySelector('.bubble'), t0 = b0 && b0.textContent; M.morph(tutor, h); const b1 = tutor.querySelector('.bubble'); if (t0 && b1 && b1.textContent !== t0) M.anim(b1, [{ transform: 'scale(.96) rotate(-.8deg)' }, { transform: 'none' }], { duration: 220, easing: M.BACK }); const nx = main.querySelector('[data-next]'); nx.className = 'btn ' + (st.ok ? 'pri' : 'sec');
  };
  lab.onStep = talk;
  lab.onEnd = b => {
    if (k === 'see' && b.state === 'done') st.ok = 1;
    if (k === 'brk') { const codes = [b.err && b.err.code, ...b.warnings.map(w => w.code)]; if (b.code !== lab.start0 && codes.includes(D.want)) { if (!st.ok) { st.wolf = wolfSay('broke'); setTimeout(() => M.burst(main.querySelector('.lab-msg') || main, 16), 260); } st.ok = 1; st.msg = ''; } else if (!st.ok) st.msg = b.err || b.warnings.length ? 'otherErr' : 'tryBreak'; }
    if (lab.editable) { if (b.err) addBug(b.err); b.warnings.forEach(addBug); }
    talk();
  };
  lab.onChange = () => { if (st.res) { st.res = null; talk(); } };
  const checkIt = () => {
    const src = lab.code, tests = D.tests || [{ in: '', out: D.out }]; st.res = null;
    if (!D.lines) for (const t of tests) { const r = CFox.runAll(src, t.in); if (r.err) { st.res = { err: r.err, t }; break; } if (norm(r.out) !== norm(t.out)) { st.res = { t, out: r.out }; break; } if (D.noLeak && r.leaks) { st.res = { leak: 1 }; break; } }
    else { const r = CFox.runAll(src, ''); if (r.err) st.res = { err: r.err, t: { in: '' } }; else if (r.out.trim().split('\n').filter(x => x.trim()).length < D.lines) st.res = { lines: D.lines }; }
    if (!st.res && D.must) { const clean = src.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ''), miss = D.must.filter(m => m === '*' ? !/(^|[\s;{(])\*\s*\w+\s*(=|\+=|\+\+)/m.test(clean) : !clean.includes(m)); if (miss.length) st.res = { must: miss.map(m => m === '*' ? '*p' : m) }; }
    if (st.res && st.res.err) { const inp = st.res.t.in; st.res = null; lab.runWith(inp); } else if (!st.res) { if (!st.ok) { st.wolf = wolfSay(st.sol ? 'peek' : k === 'fix' ? 'fixed' : 'made'); M.burst(main.querySelector('[data-check]'), 34); } st.ok = 1; }
    talk(); if (tutor.querySelector('.result')) M.shake(tutor.querySelector('.result')); const r = tutor.querySelector('.result') || lab.err && main.querySelector('.lab-msg') || tutor.querySelector('.bubble'); if (r) r.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  };
  main.querySelector('.lesson').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.step !== undefined) return go(+b.dataset.step);
    if (b.hasAttribute('data-next')) { store.at[id] = Math.max(store.at[id] || 0, S.step + 1); save(); if (S.step < 4) return go(S.step + 1); return st.ok || store.done[id] ? finish(l) : checkIt(); }
    if (b.dataset.pick !== undefined) { const i = +b.dataset.pick; st.pick = i; st.ok = 1; if (!D.opts[i][2]) st.miss = 1; else if (!st.wolf) st.wolf = wolfSay(st.miss ? 'again' : 'first'); talk(); const pb = tutor.querySelector(`[data-pick="${i}"]`); pb.focus({ preventScroll: true }); if (D.opts[i][2]) { pb.scrollIntoView({ block: 'nearest', behavior: M.on() ? 'smooth' : 'auto' }); M.hop(pb); M.burst(pb, 14); } else M.shake(pb); return; }
    if (b.hasAttribute('data-hint')) { if ((st.hint || 0) >= D.hints.length) { st.sol = 1; lab.reset(D.sol); } else st.hint = (st.hint || 0) + 1; return talk(); }
    if (b.hasAttribute('data-check')) checkIt();
  };
  const go = n => { if (n < 0 || n > 4) return; S.dir = Math.sign(n - S.step); S.step = n; lesson(id); S.dir = 0; frameTop(); main.querySelector('.steps .cur').focus({ preventScroll: true }); };
  lab.mount(main.querySelector('.lab')); talk();
}
const norm = s => s.split('\n').map(x => x.trimEnd()).join('\n').trimEnd();
const order = (o, seed) => { const r = o.map((_, i) => i); let h = 7; for (const c of String(seed)) h = h * 31 + c.charCodeAt(0) >>> 0; for (let i = r.length - 1; i > 0; i--) { h = h * 1103515245 + 12345 >>> 0; const j = (h >>> 8) % (i + 1);[r[i], r[j]] = [r[j], r[i]]; } return r; };
function result(r) {
  if (r.leak) return `<div class="result"><p>${md(UI.leakMsg)}</p></div>`; if (r.lines) return `<div class="result"><p>${T('needLines', { n: r.lines })}</p></div>`;
  if (r.must) return `<div class="result"><p>${T('mustUse', { a: r.must.map(m => `<code>${esc(m)}</code>`).join(', ') })}</p></div>`;
  return `<div class="result"><p>${T('notYet')}</p>${r.t.in ? `<h4>${T('whenTyped')}</h4><pre>${esc(r.t.in.trimEnd())}</pre>` : ''}<h4>${T('wanted')}</h4><pre>${esc(r.t.out)}</pre><h4>${T('got')}</h4><pre>${esc(r.out) || T('nothing')}</pre></div>`;
}
function finish(l) {
  const first = !store.done[l.id]; store.done[l.id] = 1; delete store.at[l.id]; save(); const i = LESSONS.indexOf(l), nx = LESSONS[i + 1], same = nx && nx.room === l.room, peeked = ['fix', 'make'].some(k => S.st && S.st[k] && S.st[k].sol), w = first && wolfSay('lesson', peeked && /yourself/), g = first && hasGift(l.room) && WOLF.gifts[l.room.id]; S = { fin: l.id };
  const draw = () => { main.innerHTML = `<div class="finish ${w ? 'duo' : ''}">${w ? `<p class="wolf-say"><span class="sr">The wolf says: </span>${esc(w.s)}</p><div class="fin-row">${Wolf.sit()}` : ''}${Fox.fox({ mood: 'happy', pose: 'wave', wear: store.wear })}${w ? '</div>' : ''}<h1 tabindex="-1">${T('doneT')}</h1><p>${T('doneB')}</p><div class="lamps">${l.room.lessons.map(x => `<b class="lamp big ${store.done[x.id] ? 'on' : ''} ${x === l && first ? 'fresh' : ''}"></b>`).join('')}</div>${g ? `<div class="present">${Wolf.gift(l.room.id)}<p><b>${esc(WOLF.left.replace('{x}', g.t))}</b> “${esc(wolfText(g.b))}” <a href="#/pass">${esc(WOLF.onPass)}</a></p></div>` : ''}<div class="row">${same ? `<a class="btn pri" href="#/lesson/${nx.id}">${T('nextLesson')}: ${L(nx.t)}</a>` : `<a class="btn pri" href="#/quiz/${l.room.id}">${T('toQuiz')}</a>`}<a class="btn gho" href="#/map/${l.room.id}">${T('toMap')}</a></div><p class="small">${T('rest')}</p></div>`; };
  S.draw = draw; draw(); party(first); if (w) wolfIn(); frameTop(); main.querySelector('h1').focus({ preventScroll: true });
}
function party(big) { const f = main.querySelector('.fox'); M.anim(f, [{ transform: 'translateY(60vh) scale(.8,1.2)' }, { transform: 'translateY(-34px) scale(.96,1.06)', offset: .6 }, { transform: 'scale(1.08,.9)', offset: .82 }, { transform: 'none' }], { duration: 640, easing: 'ease-out' }); if (big) setTimeout(() => { if (main.contains(f)) M.burst(f, 46); }, 380); }
/* he trots in after the fox has landed, speaks, then puts down what he brought */
function wolfIn() {
  const w = main.querySelector('.wolf-sit'), hop = (x, y, o) => ({ transform: `translate(${x}vw,${y}px)`, offset: o });
  M.anim(w, [hop(-70, 0, 0), hop(-52, -30, .17), hop(-35, 0, .34), hop(-22, -24, .5), hop(-10, 0, .67), hop(-4, -14, .82), { transform: 'none' }], { duration: 900, delay: 420, easing: 'linear' });
  M.pop(main.querySelector('.wolf-say'), 1240); const p = main.querySelector('.present'); if (p) M.anim(p, [{ transform: 'translateY(-70px) rotate(-5deg)', opacity: 0 }, { transform: 'translateY(6px)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 420, delay: 1500, easing: 'ease-out' });
}
function guide(l) {
  main.innerHTML = `<div class="page guide"><a class="up" href="#/map/${l.room.id}">${l.room.id}. ${L(l.room.name)}</a><h1>${L(l.t)}</h1>${bubble(`<p>${md(l.say)}</p>`, { fox: { mood: 'happy', pose: 'wave' } })}<ol class="big-steps">${l.steps.map(s => `<li><h2>${L(s.t)}</h2><p>${md(s.b)}</p></li>`).join('')}</ol><button type="button" class="btn pri" id="gd">${T('guideDone')}</button></div>`;
  $('#gd').onclick = () => finish(l);
}

/* ---------------------------------------------------------------- quiz */
function codeLines(code, pick) { return `<div class="qcode ${pick ? 'pick' : ''}">${code.split('\n').map((x, i) => pick ? `<button type="button" data-l="${i + 1}"><span>${i + 1}</span><code>${paint(x) || ' '}</code></button>` : `<div><span>${i + 1}</span><code>${paint(x) || ' '}</code></div>`).join('')}</div>`; }
function quiz(rid) {
  const r = ROOMS[rid]; if (!r) return lost(); if (S.q !== rid) S = { q: rid, i: 0, ok: 0, pick: null, tries: 0 };
  const n = r.quiz.length, q = r.quiz[S.i];
  if (S.i >= n) return quizEnd(r, n);
  const ord = q.opts && order(q.opts, rid + '-' + S.i + '-' + S.tries), isLine = !!q.line, right = isLine ? S.pick === q.line : S.pick !== null && q.opts[S.pick][2], answered = isLine ? right || S.miss >= 2 : S.pick !== null;
  main.innerHTML = `<div class="page quiz ${S.pick === null ? 'ask' : ''}"><a class="up" href="#/map/${r.id}">${r.id}. ${L(r.name)}</a><div class="dots" aria-hidden="true">${r.quiz.map((_, i) => `<i class="${i < S.i ? 'on' : i === S.i ? 'cur' : ''}"></i>`).join('')}</div><p class="sr">${T('qOf', { a: S.i + 1, b: n })}</p><h1 tabindex="-1">${md(q.q)}</h1>${q.code ? codeLines(q.code, isLine && !answered) : ''}
    ${isLine ? '' : `<div class="opts">${ord.map(i => { const o = q.opts[i], s = S.pick === i; return `<button type="button" class="opt ${answered && o[2] ? 'right' : s ? 'wrong' : ''}" data-pick="${i}" ${answered ? 'disabled' : ''}>${typeof o[0] === 'string' ? `<code>${esc(o[0]).replace(/`/g, '')}</code>` : md(o[0])}${answered && o[2] ? '<span>✓</span>' : s ? '<span>✗</span>' : ''}</button>`; }).join('')}</div>`}
    <div class="after" aria-live="polite">${isLine ? answered ? bubble(`<p>${md(q.reply)}</p>`, { fox: right ? { mood: 'happy', pose: 'wave' } : { pose: 'tilt' } }) : S.miss ? bubble(`<p>${T('thatLine')}</p>`, { fox: { pose: 'tilt' } }) : `<p class="help">${T('tapLine')}</p>` : answered ? bubble(`<p>${md(q.opts[S.pick][1])}</p>`, { fox: right ? { mood: 'happy', pose: 'wave' } : { pose: 'tilt' } }) : ''}${answered && right ? wolfRow(S.wolf) : ''}${answered ? `<button type="button" class="btn pri" data-go>${T('next')}</button>` : ''}</div></div>`;
  main.querySelector('.quiz').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pick !== undefined) { S.pick = +b.dataset.pick; const hit = q.opts[S.pick][2]; if (hit) { S.ok++; S.wolf = wolfSay('first'); } quiz(rid); cheer(main.querySelector(`[data-pick="${S.pick}"]`), hit); main.querySelector('[data-go]').focus({ preventScroll: true }); main.querySelector('.after').scrollIntoView({ block: 'nearest' }); }
    else if (b.dataset.l) { S.pick = +b.dataset.l; if (S.pick === q.line) { if (!S.miss) S.ok++; S.wolf = wolfSay(S.miss ? 'again' : 'first'); } else S.miss = (S.miss || 0) + 1; quiz(rid); cheer(main.querySelector('.qcode'), S.pick === q.line); const g = main.querySelector('[data-go]'); if (g) { g.focus({ preventScroll: true }); main.querySelector('.after').scrollIntoView({ block: 'nearest' }); } }
    else if (b.hasAttribute('data-go')) { S.i++; S.pick = null; S.miss = 0; quiz(rid); frameTop(); main.querySelector('h1').focus({ preventScroll: true }); }
  };
}
const cheer = (el, ok) => { if (ok) { M.hop(el); M.burst(el, 18); M.hop(main.querySelector('.talk-fox')); } else M.shake(el); };
function quizEnd(r, n) {
  const need = n - 1, pass = S.ok >= need; if (S.fresh === undefined) { const b = nStamps(); S.fresh = pass && !store.stamps[r.id]; if (pass) store.stamps[r.id] = 1; store.quiz[r.id] = Math.max(store.quiz[r.id] || 0, S.ok); save(); S.gift = S.fresh && WEARS.find(w => w.need === b + 1); if (S.gift && !store.wear.includes(S.gift.id)) { store.wear.push(S.gift.id); save(); } S.wolf = S.fresh ? nStamps() === ROOMS.length ? { s: wolfText(WOLF.end), mood: 'happy' } : r.id === 7 ? { s: wolfText(WOLF.stamp[6]), mood: 'happy' } : wolfSay('stamp', /afraid of/) : null; }
  const nr = ROOMS[r.id + 1], big = r.id === 7 && pass;
  main.innerHTML = `<div class="finish ${big ? 'wash' : ''}"><div class="fin-row">${Fox.fox({ mood: pass ? 'happy' : 'open', pose: pass ? 'wave' : 'tilt', wear: store.wear })}${pass ? `<div class="thump">${Art.stamp(r.id, 1)}</div>` : ''}</div><h1 tabindex="-1">${big ? T('bigT') : T(pass ? 'qPassT' : 'qAgainT')}</h1><p>${T('qRight', { a: S.ok, b: n })}. ${big ? T('bigB') : pass ? T('qPassB') : T('qAgainB', { n: need })}</p>${S.gift ? `<p class="gift">${T('newWear', { a: L(S.gift.t) })}</p>` : ''}${wolfRow(S.wolf)}<div class="row">${pass ? nr ? `<a class="btn pri" href="#/lesson/${nr.lessons[0].id}">${T('nextLesson')}: ${L(nr.lessons[0].t)}</a>` : `<a class="btn pri" href="#/pass">${T('pass')}</a>` : `<button type="button" class="btn pri" id="again">${T('retry')}</button>`}<a class="btn gho" href="#/map/${r.id}">${T('toMap')}</a></div></div>`;
  if (!S.shown) { S.shown = 1; const th = main.querySelector('.thump'); M.hop(main.querySelector('.fin-row .fox'));
    if (th) { M.anim(th, [{ transform: 'translateY(-160px) scale(3) rotate(24deg)', opacity: 0 }, { transform: 'translateY(-60px) scale(2.1) rotate(14deg)', opacity: 1, offset: .4, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'scale(.86) rotate(-11deg)', offset: .72 }, { transform: 'rotate(-9deg)' }], { duration: 620, delay: 260 });
      setTimeout(() => { if (!main.contains(th)) return; M.anim(main.querySelector('.finish'), [0, 7, -6, 4, -2, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 260 }); M.burst(th, 50); }, M.on() ? 700 : 0); } }
  const a = $('#again'); if (a) a.onclick = () => { S = { q: r.id, i: 0, ok: 0, pick: null, tries: S.tries + 1 }; quiz(r.id); };
}

/* ---------------------------------------------------------------- playground */
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
let CC = null;
function play(arg) {
  if (!S.play || S.arg !== arg) { let code = App.keep || SAMPLES.find(x => !x.cpp).code; if (arg) { const n = NOTES.find(x => 'n-' + x.id === arg); if (n) code = n.code; else try { code = unb64(arg); } catch (_) { /* a broken link: keep the default */ } } S = { play: new Lab({ code, editable: true }), arg, cl: null, input: '' }; }
  main.innerHTML = `<div class="page wide playg"><h1>${T('playT')}</h1><p>${T('playB')}</p><div class="samples" role="group" aria-label="${T('samples')}"><span class="lead">${T('samples')}:</span>${SAMPLES.map((s, i) => [i, s]).sort((a, b) => !!a[1].cpp - !!b[1].cpp).map(([i, s]) => `<button type="button" class="chip" data-s="${i}">${L(s.t)}</button>`).join('')}<button type="button" class="chip share">${T('share')}</button></div><div class="lab two"></div>
    <section class="clang panel"><h2>${T('clang')}</h2><p>${T('clangB')}</p><label for="cin">${T('clangIn')}</label><textarea id="cin" rows="2" spellcheck="false">${esc(S.input)}</textarea><button type="button" class="btn sec" id="cgo">${T('clang')}</button><div id="cout" aria-live="polite"></div></section></div>`;
  const lab = S.play; lab.onChange = v => { App.keep = v; }; lab.onEnd = b => { App.keep = b.code; if (b.err) addBug(b.err); b.warnings.forEach(addBug); }; lab.mount(main.querySelector('.lab'));
  main.querySelector('.samples').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { lab.reset(SAMPLES[b.dataset.s].code); lab.start0 = lab.code; App.keep = lab.code; } else { const u = location.href.split('#')[0] + '#/play/' + b64(lab.code); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast(T('copied')), () => prompt(T('share'), u)); } };
  $('#cin').oninput = e => { S.input = e.target.value; };
  const show = () => { const o = $('#cout'), c = S.cl; if (!o) return; $('#cgo').disabled = !!(c && c.busy); o.innerHTML = !c ? '' : c.no ? `<p class="hint">${T('clangNo')}</p>` : c.busy ? `<p>${c.p !== undefined && c.p < 100 ? T('clangLoad', { n: c.p }) : T('clangWork')}</p>${c.p !== undefined && c.p < 100 ? `<progress max="100" value="${c.p}"></progress>` : ''}` : `${c.diag ? `<h3>${T('clangSaid')}</h3><pre class="diag">${esc(c.diag)}</pre>` : `<p class="good">${T('clangOk')}</p>`}${c.ran ? `<h3>${T('clangOut')}</h3><pre>${esc(c.out) || T('nothing')}</pre>${c.stop ? `<p class="hint">${T('clangStop')}</p>` : ''}${c.crash ? `<p class="hint">${T('clangCrash')}</p>` : ''}` : ''}`; };
  S.show = show; show();
  $('#cgo').onclick = () => { const me = S, c = S.cl = { busy: 1 }; show(); clang(lab.code, S.input + (S.input && !S.input.endsWith('\n') ? '\n' : ''), c, () => { if (S === me && S.show) S.show(); }); };
}
function clang(code, input, c, upd) {
  const no = () => { c.busy = 0; c.no = 1; if (CC) { CC.terminate(); CC = null; } upd(); };
  if (location.protocol === 'file:') return no();
  try { CC = CC || new Worker('js/compile-worker.js?v=a1d67f50', { type: 'module' }); } catch (_) { return no(); }
  const id = Math.random(); CC.onerror = no;
  CC.onmessage = e => {
    const m = e.data; if (m.id !== id) return; if (m.progress !== undefined) { c.p = m.progress; return upd(); } if (m.failed) return no(); c.diag = m.diag; c.p = 100;
    if (!m.wasm) { c.busy = 0; return upd(); }
    const w = new Worker('js/run-worker.js?v=b777223e'), dec = new TextDecoder(); c.out = ''; c.ran = 1; const end = () => { clearTimeout(tm); w.terminate(); c.busy = 0; upd(); };
    const tm = setTimeout(() => { c.stop = 1; end(); }, 3000);
    w.onerror = () => { c.crash = 1; end(); }; w.onmessage = e => { const m = e.data; if (m.out) c.out += dec.decode(m.out, { stream: true }); if (m.flood) { c.stop = 1; } if (m.crash) c.crash = 1; if (m.end) end(); };
    w.postMessage({ wasm: m.wasm, input });
  };
  CC.postMessage({ id, code, cpp: CFox.isCpp(code) });
}

/* ---------------------------------------------------------------- notes, errors, pass */
function notes(id) {
  if (id) return note(NOTES.find(n => n.id === id));
  S.f = S.f || 'all'; main.innerHTML = `<div class="page wide"><h1>${T('notesT')}</h1><p>${T('notesB')}</p><div class="samples" role="group" aria-label="${T('notesT')}">${['all', 'tip', 'story', 'challenge'].map(f => `<button type="button" class="chip" data-f="${f}" aria-pressed="${S.f === f}">${T(f)}</button>`).join('')}</div><div class="notes">${NOTES.filter(n => S.f === 'all' || n.kind === S.f).map(n => `<a class="note ${n.kind}" data-scene data-paste="${NOTES.indexOf(n) % 3}" href="#/notes/${n.id}"><span class="tag">${T(n.kind)}${n.size ? ': ' + T(n.size) : ''}</span><h2>${md(n.t)}</h2>${store.solved[n.id] ? `<span class="tag ok">${T('solved')}</span>` : ''}${Art.room(n.room)}</a>`).join('')}</div></div>`;
  main.querySelector('.samples').onclick = e => { const b = e.target.closest('button'); if (b) { S.f = b.dataset.f; notes(); $(`[data-f=${S.f}]`).focus(); } }; M.watch(main);
}
function note(n) {
  if (!n) return lost(); const r = ROOMS[n.room], ch = n.kind === 'challenge';
  main.innerHTML = `<div class="page ${ch ? 'wide' : ''} post"><a class="up" href="#/notes">${T('backNotes')}</a><span class="tag">${T(n.kind)}${n.size ? ': ' + T(n.size) : ''}</span><h1>${md(n.t)}</h1>${n.body.map((b, i) => ch && !i ? bubble(`<p>${md(b)}</p>`, { fox: { pose: 'sit' } }) : `<p>${md(b)}</p>`).join('')}${ch ? `<div class="ch-ctl"><button type="button" class="btn pri" data-check>${T('check')}</button><button type="button" class="btn gho" data-sol>${T('showSol')}</button></div><div class="res"></div><div class="lab two"></div>` : n.code ? `${codeLines(n.code)}<a class="btn sec" href="#/play/n-${n.id}">${T('tryCode')}</a>` : ''}<p class="rel"><a href="#/map/${r.id}">${T('related', { n: r.id, a: L(r.name) })}</a></p></div>`;
  if (!ch) return; if (S.note !== n.id) S = { note: n.id, lab: new Lab({ code: n.code, editable: true }) };
  const lab = S.lab, res = main.querySelector('.res'), show = () => { res.innerHTML = S.res ? S.res.ok ? `<div class="result good"><p>${T('yay')}</p></div>${wolfRow(S.wolf)}` : result(S.res) : ''; }; lab.onEnd = b => { if (b.err) addBug(b.err); b.warnings.forEach(addBug); }; lab.onChange = () => { S.res = null; show(); }; lab.mount(main.querySelector('.lab')); show();
  main.querySelector('.ch-ctl').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-sol')) { S.sol = 1; S.res = null; lab.reset(n.sol); return show(); } S.res = { ok: 1 }; for (const t of n.tests) { const x = CFox.runAll(lab.code, t.in); if (x.err) { S.res = null; lab.runWith(t.in); break; } if (norm(x.out) !== norm(t.out)) { S.res = { t, out: x.out }; break; } } if (S.res && S.res.ok) { store.solved[n.id] = 1; save(); S.wolf = S.wolf || wolfSay(S.sol ? 'peek' : 'made'); M.burst(b, 40); } show(); };
}
function errors(id) {
  S.find = S.find || ''; const M = window.CLANG_MSG || {}, card = e => `<details class="err" id="e-${e.id}" ${e.id === id ? 'open' : ''}><summary><h2>${md(e.t)}</h2><code>${esc(shortMsg(M[e.id]))}</code></summary><div class="err-in"><div><h3>${T('errClang')}</h3>${M[e.id] ? `<pre class="diag">${esc(M[e.id])}</pre>` : `<p>${T('errQuiet')}</p>`}<h3>${T('errMeans')}</h3><p>${plainErr(e.id)}</p></div><div><h3>${T('errBad')}</h3>${codeLines(e.code)}</div><div><h3>${T('errGood')}</h3>${codeLines(e.fixed)}</div></div></details>`;
  const list = () => { const w = S.find.toLowerCase().trim(), words = w.split(/\s+/).filter(x => x.length > 2 && !/^\w+\.c:/.test(x)); const sc = e => { const h = ((M[e.id] || '') + ' ' + e.t.join(' ') + ' ' + ERRS[e.id].join(' ') + ' ' + e.id).toLowerCase(); return words.length ? words.filter(x => h.includes(x.replace(/[^\p{L}\d]/gu, '') || x)).length / words.length : 1; }; const r = ERRLIB.map(e => [sc(e), e]).filter(x => x[0] >= .5).sort((a, b) => b[0] - a[0]); $('#errs').innerHTML = r.map(x => card(x[1])).join('') || `<p class="hint">${T('errNone')}</p>`; };
  main.innerHTML = `<div class="page wide errors"><h1>${T('errT')}</h1><p>${T('errB')}</p><label class="find"><span class="sr">${T('errFind')}</span><input type="search" value="${esc(S.find)}" placeholder="${T('errFind')}"></label><div id="errs"></div><h2>${T('glossT')}</h2><dl class="gloss">${GLOSS.map(g => `<div><dt>${L(g.t)}</dt><dd>${md(g.d)}</dd></div>`).join('')}</dl></div>`;
  main.querySelector('.find input').oninput = e => { S.find = e.target.value; list(); }; list(); if (id) { const d = document.getElementById('e-' + id); if (d) setTimeout(() => d.scrollIntoView({ block: 'start' }), 0); }
}
const shortMsg = m => { const x = m && m.match(/(error|warning): ([^\n]*)/); return x ? x[0].replace(/ \[-W[^\]]*\]$/, '') : ''; };
const plainErr = id => { const g = { undeclared: ['cooky'], no_include: ['printf', 'stdio.h'], format_type: ['%d', 'double'], index_range: ['3', '3'], semi_after: ['if'], type: ['int *', 'int'] }[id] || []; return errText({ code: id, a: g[0], b: g[1] }); };
const bugSvg = i => `<svg class="bug" viewBox="0 0 48 44" aria-hidden="true"><g stroke="#202020" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path class="legs" d="M11 22l-7-3M11 30l-7 3M37 22l7-3M37 30l7 3M20 8l-4-5M28 8l4-5" fill="none"/><ellipse cx="24" cy="26" rx="14" ry="13" fill="${['#aac9f7', '#fff', '#e9dfd2', '#72a4f2'][i % 4]}"/><path d="M24 14v25"/><circle cx="24" cy="13" r="7" fill="#202020"/></g><circle cx="17.500" cy="24" r="2.500" fill="#202020"/><circle cx="30" cy="30" r="2.500" fill="#202020"/><circle cx="21.500" cy="12" r="1.600" fill="#fff"/><circle cx="26.500" cy="12" r="1.600" fill="#fff"/></svg>`;
let crawlT = 0;
/* the bugs in the jar wander about */
function crawl() {
  clearInterval(crawlT); const all = [...main.querySelectorAll('.crawl')]; if (!all.length) return;
  const move = b => { const x = 6 + Math.random() * 78, y = 14 + Math.random() * 68, ox = b._x === undefined ? x : b._x, oy = b._y === undefined ? y : b._y; b._x = x; b._y = y; b.style.left = x + '%'; b.style.top = y + '%'; b.firstChild.style.transform = `rotate(${(Math.atan2(y - oy, (x - ox) * 1.6) * 180 / Math.PI + 90).toFixed(0)}deg)`; };
  all.forEach(move); if (M.on()) setTimeout(() => all.forEach(move), 60); crawlT = setInterval(() => { if (!all[0].isConnected) return clearInterval(crawlT); if (M.on()) all.forEach(b => Math.random() < .6 && move(b)); }, 1300);
}
function pass() {
  const st = nStamps(), lit = Object.keys(store.done).length, bugs = Object.keys(store.bugs).filter(b => ERRS[b]);
  main.innerHTML = `<div class="page wide pass"><h1 class="sr">${T('passT')}</h1><section class="ticket"><div class="tk-l"><h2>${T('passT')}</h2><dl><div><dt>${T('passFrom')}</dt><dd>${T('zero')}</dd></div><div><dt>${T('passTo')}</dt><dd>${T('pointersW')}</dd></div><div><dt>${T('guide')}</dt><dd>Amper</dd></div></dl><label>${T('nameL')}<input id="nm" maxlength="24" value="${esc(store.name)}" placeholder="${T('nameP')}"></label><div class="nums"><p><b>${lit}</b>/${LESSONS.length} ${T('lights')}</p><p><b>${st}</b>/${ROOMS.length} ${T('stamps')}</p><p><b>${bugs.length}</b> ${T('bugs')}</p></div></div><div class="tk-r">${Fox.fox({ mood: 'happy', wear: store.wear })}</div></section>
    <section><h2>${T('stamps')}</h2><ul class="stamps">${ROOMS.map(r => `<li><a href="#/quiz/${r.id}">${Art.stamp(r.id, store.stamps[r.id])}<span>${L(r.name)}</span></a></li>`).join('')}</ul></section>
    ${ROOMS.some(hasGift) ? `<section><h2>${esc(WOLF.shelfT)}</h2><p>${esc(WOLF.shelfB)} ${WOLF.shelfN.replace('{n}', ROOMS.filter(hasGift).length).replace('{m}', ROOMS.length)}.</p><ul class="shelf">${ROOMS.filter(hasGift).map(r => `<li>${Wolf.gift(r.id)}<b>${esc(WOLF.gifts[r.id].t.replace(/^(an?|some) /, '').replace(/^./, c => c.toUpperCase()))}</b><span>“${esc(wolfText(WOLF.gifts[r.id].b))}”</span></li>`).join('')}</ul></section>` : ''}
    <section><h2>${T('wardT')}</h2><p>${T('wardB')}</p><div class="ward">${WEARS.map(w => { const ok = st >= w.need, on = store.wear.includes(w.id); return `<button type="button" data-w="${w.id}" ${ok ? '' : 'disabled'} aria-pressed="${on}">${Fox.face('open', [w.id])}<b>${L(w.t)}</b>${ok ? '' : `<small>${w.need === 1 ? T('needS1') : T('needS', { n: w.need })}</small>`}</button>`; }).join('')}</div></section>
    <section><h2>${T('jarT')}</h2><p>${T('jarB')}</p>${bugs.length ? `<div class="jar-box" aria-hidden="true"><div class="glass">${bugs.map((b, i) => `<button type="button" tabindex="-1" class="crawl" data-bug="${i}">${bugSvg(i)}</button>`).join('')}</div></div><ul class="jar">${bugs.map((b, i) => `<li data-bugline="${i}">${bugSvg(i)}<p>${errText({ code: b, a: '…', b: '…' })}</p><b>×${store.bugs[b]}</b></li>`).join('')}</ul>` : `<p class="hint">${T('jarEmpty')}</p>`}</section>
    <section class="set"><h2>${T('setT')}</h2>${['quiet', 'still', 'big'].map(k => `<label class="sw"><input type="checkbox" data-set="${k}" ${(k === 'still' ? M.calm() : store[k]) ? 'checked' : ''}><i></i>${T(k === 'still' ? 'calm' : k)}</label>`).join('')}<p class="small">${T('saved')}</p><div id="wp">${S.wipe ? `<p>${T('wipeQ')}</p><button type="button" class="btn sec" data-wipe="y">${T('wipeY')}</button> <button type="button" class="btn pri" data-wipe="n">${T('wipeN')}</button>` : `<button type="button" class="btn gho" data-wipe="a">${T('wipe')}</button>`}</div></section></div>`;
  M.watch(main); crawl(); if (!S.printed) { S.printed = 1; M.anim(main.querySelector('.ticket'), [{ transform: 'translateY(-40px) rotate(-3deg) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: M.BACK }); main.querySelectorAll('.stamps .on').forEach((x, i) => M.anim(x, [{ transform: 'scale(2.200) rotate(20deg)', opacity: 0 }, { transform: 'scale(.9) rotate(-9deg)', opacity: 1, offset: .7 }, { transform: 'rotate(-7deg)' }], { duration: 340, delay: 240 + i * 70, easing: 'ease-out' })); }
  main.querySelector('.pass').addEventListener('click', e => { const c = e.target.closest('.crawl'); if (c) { const l = main.querySelector(`[data-bugline="${c.dataset.bug}"]`); M.hop(c.firstChild); l.scrollIntoView({ block: 'nearest', behavior: M.on() ? 'smooth' : 'auto' }); M.hop(l); } });
  $('#nm').oninput = e => { store.name = e.target.value; save(); };
  const root = main.querySelector('.pass'), again = q => { const y = scrollY; pass(); scrollTo(0, y); const f = main.querySelector(q); if (f) f.focus({ preventScroll: true }); };
  root.onchange = e => { const k = e.target.dataset.set; if (k) { store[k] = e.target.checked; save(); frame(); } };
  root.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) { const w = b.dataset.w; store.wear = store.wear.includes(w) ? store.wear.filter(x => x !== w) : store.wear.concat(w); save(); again(`[data-w=${w}]`); const f = main.querySelector('.tk-r .fox'); if (store.wear.includes(w)) { M.anim(f.querySelector('.w-' + w), [{ transform: 'translateY(-150px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.5,0,.8,.6)' }); setTimeout(() => { M.hop(f); M.heart(f); }, 260); } else M.shake(f); } if (b.dataset.wipe) { S.wipe = b.dataset.wipe === 'a'; if (b.dataset.wipe === 'y') { store = Object.assign(blank(), { lang: store.lang, quiet: store.quiet, calm: store.calm, still: store.still, big: store.big }); save(); } again('[data-wipe]'); } };
}
function lost() { main.innerHTML = `<div class="finish">${Fox.fox({ pose: 'tilt', wear: store.wear })}<h1>${T('notFound')}</h1><a class="btn pri" href="#/">${T('toMap')}</a></div>`; }

/* ---------------------------------------------------------------- routes */
const frameTop = () => scrollTo(0, 0);
function render() {
  const [, p = '', a, ...more] = route.split('/'); frame();
  ({ '': home, map: home, lesson: () => lesson(a), quiz: () => quiz(+a), play: () => play(a), notes: () => notes(a), errors: () => errors(a), pass, exam: () => Exam.page([a, ...more]) }[p] || lost)();
}
function nav() {
  const before = route; route = location.hash.replace(/^#/, '') || '/'; if (location.hash === '#main') { route = before; main.focus(); return; }
  const go = () => { S = {}; if (/^\/map/.test(route)) S.met = 1; render(); main.dataset.route = route; const m = route.match(/^\/map\/(\d+)/), el = m && document.getElementById('room' + m[1]);
    if (el) el.scrollIntoView({ block: 'center' }); else if (!/^\/errors\/./.test(route)) frameTop(); if (before) main.focus({ preventScroll: true }); };
  if (before && before.split('/')[1] !== route.split('/')[1]) M.turn(go); else go();
}
Object.assign(App, { bubble, wolfText, wolfRow, wolfSay, order, result, addBug, lost });
addEventListener('hashchange', nav); nav();
})();
