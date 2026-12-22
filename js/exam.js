/* C++ exam practice: a tug-of-war with the wolf, programs to write, and a practice exam.
   Questions are in content/exam.js and the wolf's lines in content/wolf.js. */
(function () {
'use strict';
const main = document.querySelector('#main'), A = new Proxy({}, { get: (_, k) => window.App[k] }) /* app.js loads last */, X = s => md(String(s).replace(/\$([^$]+)\$/g, '`$1`')), { packs, tasks, program } = EXAM;
const ALL = packs.flatMap(p => p.q), byId = id => ALL.find(q => q.id === id), mine = () => { const e = A.store.exam || (A.store.exam = {}); for (const k of ['best', 'won', 'miss', 'task']) e[k] = e[k] || {}; e.mocks = e.mocks || []; return e; };
const say = (kind, i) => { const l = WOLF.exam[kind], at = A.store.said = Object.assign({}, A.store.said); if (i === undefined) { i = at['x' + kind] || 0; at['x' + kind] = i + 1; A.save(); } return { s: A.wolfText(l[i % l.length]), mood: ['wink', 'happy', 'open'][i % 3] }; };
const flat = s => String(s).trim().replace(/\s+/g, ' '), touch = () => !matchMedia('(hover:hover)').matches;
let S = null; const kept = {};

/* ---- the days ---- */
const days = () => { const d = mine().date, m = d && d.match(/^(\d{4})-(\d\d)-(\d\d)$/); if (!m) return null; const n = new Date(); return Math.round((new Date(+m[1], m[2] - 1, +m[3]) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const nice = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const nextPack = () => packs.find(p => !mine().won[p.id]);

/* ---- drawings ---- */
const MUD = `<svg class="mud" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true"><path d="M20 34c-14-14 14-26 40-22 20-14 60-12 74-3 26-8 70 0 72 14 22 6 14 26-14 26-20 10-60 8-76 3-24 8-62 6-70-3-18 1-28-6-26-15z" fill="#a07c5c" stroke="#202020" stroke-width="4" stroke-linejoin="round"/><path d="M66 26q18-8 40-2M140 36q22 4 44-3" fill="none" stroke="#7d5e44" stroke-width="4" stroke-linecap="round"/></svg>`;
const splats = `<svg class="splats" viewBox="0 0 100 100" aria-hidden="true"><g fill="#a07c5c" stroke="#202020" stroke-width="1.600"><circle cx="30" cy="40" r="6"/><circle cx="66" cy="30" r="4.500"/><circle cx="58" cy="66" r="8"/><circle cx="38" cy="78" r="5"/><circle cx="74" cy="56" r="3.500"/></g></svg>`;
/* pos: more than 0 means you are winning */
const tug = (pos, o = {}) => `<div class="tug ${o.cls || ''}" data-k="tug" style="--p:${Math.max(-8, Math.min(8, pos))}" role="img" aria-label="${pos > 0 ? 'You and Amper are ahead' : pos < 0 ? 'The wolf is ahead' : 'Nobody is ahead yet'}"><div class="ground" data-same="g"></div><div class="mudbox" data-same="m">${MUD}</div><div class="team"><span class="tug-fox" data-same="${esc(JSON.stringify(A.store.wear))}${o.foxy || ''}">${Fox.fox({ mood: o.foxy || 'happy', wear: A.store.wear })}${o.lost ? splats : ''}</span><span class="cord" data-same="c"><i></i><b></b></span><span class="tug-wolf" data-same="w${o.won ? 1 : 0}">${Wolf.sit(o.won ? 'open' : 'wink')}${o.won ? splats : ''}</span></div></div>`;
const splash = el => { if (!el || !M.on()) return; const r = el.getBoundingClientRect(); for (let i = 0; i < 18; i++) { const b = document.createElement('i'); b.className = 'blob'; const z = 8 + Math.random() * 20; b.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .4}px;width:${z}px;height:${z}px`; document.documentElement.append(b); const x = (Math.random() - .5) * 420, y = -80 - Math.random() * 200; b.animate([{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: `translate(${x * .7}px,${y}px)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${x}px,${240}px) scale(.8)`, opacity: 1, offset: .95 }, { transform: `translate(${x}px,260px)`, opacity: 0 }], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'both' }).onfinish = () => b.remove(); } };

/* ---- one question ---- */
const lines = (code, from, pick, gap) => `<div class="qcode ${pick ? 'pick' : ''}">${code.split('\n').map((l, i) => { const n = from + i, t = paint(l).replace('▢', `<mark class="gap ${gap ? 'full' : ''}">${gap ? esc(gap) : '?'}</mark>`) || ' '; return pick ? `<button type="button" data-l="${n}" class="${pick.val === n ? 'sel' : ''}" aria-pressed="${pick.val === n}"><span>${n}</span><code>${t}</code></button>` : `<div><span>${n}</span><code>${t}</code></div>`; }).join('')}</div>`;
const codeOf = (q, pick, gap) => { if (!q.c) return ''; const n = q.t ? q.t.split('\n').length : 0; return (q.t ? `<p class="where">Above main</p>${lines(q.t, 1, pick, gap)}<p class="where">Inside main</p>` : '') + lines(q.c, n + 1, pick, gap) + (q.in ? `<p class="where">Somebody types: ${q.in.slice(0, 1).map(x => `<code>${esc(x)}</code>`).join('')}</p>` : ''); };
const ask = q => q.q ? X(q.q) : q.k === 'duel' ? `The wolf says it prints <code>${esc(q.claim)}</code>. Is he right?` : 'What does it print?';
const zhAsk = { out: '写出程序的输出结果', gap: '程序填空', bug: '找出错误的一行', order: '把程序排好', pick: '选择题', duel: '他对吗？' };
function answerBox(q, val, open) {
  const id = 'a-' + q.id;
  if (q.k === 'out' || q.k === 'gap') return `<form class="say-it" data-form><label for="${id}">${q.k === 'out' ? 'It prints' : 'In the gap'}</label><input id="${id}" name="v" value="${esc(val || '')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${open ? '' : 'disabled'}>${open === 2 ? '' : open ? '<button class="btn pri">Pull!</button>' : ''}</form>`;
  if (q.k === 'pick') return `<div class="opts">${A.order(q.o, q.id).map(i => `<button type="button" class="opt ${!open && i === q.a ? 'right' : !open && val === i ? 'wrong' : open && val === i ? 'sel' : ''}" data-pick="${i}" ${open ? '' : 'disabled'} aria-pressed="${val === i}"><code>${esc(q.o[i])}</code>${!open && i === q.a ? '<span>✓</span>' : !open && val === i ? '<span>✗</span>' : ''}</button>`).join('')}</div>`;
  if (q.k === 'duel') return `<div class="opts two">${[['r', 'He\'s right'], ['w', 'He\'s wrong']].map(([k, t]) => { const good = (k === 'r') === (q.claim === q.a); return `<button type="button" class="opt ${!open && good ? 'right' : !open && val === k ? 'wrong' : open && val === k ? 'sel' : ''}" data-duel="${k}" ${open ? '' : 'disabled'} aria-pressed="${val === k}">${t}</button>`; }).join('')}</div>`;
  if (q.k === 'bug') return open ? '<p class="help">Tap the line.</p>' : '';
  const v = val || [], left = A.order(q.lines, q.id).filter(i => !v.includes(i)), row = (i, k) => `<button type="button" data-${k}="${i}" data-k="${k}${i}" ${open ? '' : 'disabled'}><code>${paint(q.lines[i])}</code></button>`;
  return `<div class="sorter"><div class="sheet"><p class="where">Your program, inside main</p>${v.map(i => row(i, 'off')).join('') || '<p class="empty">Tap the lines below in the right order.</p>'}</div>${left.length ? `<div class="pool">${left.map(i => row(i, 'on')).join('')}</div>` : open === 1 ? '<button type="button" class="btn pri" data-order>Pull!</button>' : ''}</div>`;
}
const RUN = { cpp: true, maxSteps: 60000 };
function judge(q, val) {
  if (val === undefined || val === null || val === '') return { ok: false, none: 1 };
  if (q.k === 'out') { const a = flat(val), ok = a === flat(q.a); if (ok || a.replace(/ /g, '') !== flat(q.a).replace(/ /g, '')) return { ok };
    const gaps = s => { const l = []; let n = 0; for (const c of s) c === ' ' ? l.push(n) : n++; return l; }, want = gaps(flat(q.a)); return gaps(a).some(x => !want.includes(x)) ? { ok: false, note: 'Close! But the program prints no space there.' } : { ok: true, note: `On paper, write the spaces too: \`${flat(q.a)}\`.` }; }
  if (q.k === 'pick') return { ok: val === q.a };
  if (q.k === 'duel') return { ok: (val === 'r') === (q.claim === q.a) };
  if (q.k === 'bug') return { ok: val === q.line };
  if (q.k === 'gap' && /[;{}#\n]/.test(val)) return { ok: false, note: 'Only the missing piece goes in the gap, without a `;`.' };
  const src = q.k === 'gap' ? program(q, val) : program({ lines: val.map(i => q.lines[i]) });
  if (q.k === 'order' && val.length < q.lines.length) return { ok: false };
  for (const i of q.in || ['']) { const r = CFox.runAll(src, i, RUN), w = CFox.runAll(program(q), i, RUN); if (r.err) return { ok: false, html: errText(r.err) }; if (flat(r.out) !== flat(w.out)) return { ok: false, html: (q.in ? `When somebody types <code>${esc(i)}</code>, yours` : 'Yours') + ` prints <code>${esc(flat(r.out)) || 'nothing'}</code>. It should be <code>${esc(flat(w.out))}</code>.` }; }
  return { ok: true };
}
const rightText = q => q.k === 'pick' ? q.o[q.a] : q.k === 'bug' ? 'line ' + q.line : q.k === 'duel' ? q.claim === q.a ? 'He\'s right' : 'He\'s wrong. It prints ' + q.a : q.k === 'order' ? q.lines.map(x => x.trim()).join('  ') : q.a;
const wolfSays = (q, val, ok) => {
  if (q.k === 'duel') return { s: A.wolfText(q.w), mood: q.claim === q.a ? 'happy' : 'wink' }; if (!q.w) return say(ok ? 'same' : 'help');
  const his = q.k === 'pick' ? q.o[q.w[0]] : q.w[0], twin = !ok && (q.k === 'pick' ? val === q.w[0] : flat(val || '') === flat(his)); return { s: (twin ? 'Ha, we both fell for it. ' : `I said ${his}. `) + A.wolfText(q.w[1]), mood: twin ? 'open' : 'wink' };
};

/* ---- the duel ---- */
function duel(p, list, title, again) {
  const key = again ? 'again' : p.id; S = kept[key] && !kept[key].over ? kept[key] : kept[key] = { key, list, i: 0, pos: 0, ok: 0, ans: null, val: undefined, warm: !again, p, missed: [] };
  main.innerHTML = '<div class="page wide duel"></div>'; const root = main.firstChild; S.root = root;
  if (S.warm) return warm(root, p, title); draw();
  root.onsubmit = e => { if (!e.target.hasAttribute('data-form')) return; e.preventDefault(); const v = e.target.elements.v.value; if (!v.trim()) return e.target.elements.v.focus(); answer(v); };
  root.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.go !== undefined) { S.i++; S.ans = null; S.val = undefined; S.lab = null; if (S.i >= S.list.length) return over(title, again); draw(); scrollTo(0, 0); const f = root.querySelector('.say-it input'); if (f && !touch()) f.focus({ preventScroll: true }); else root.querySelector('h1').focus({ preventScroll: true }); return; }
    if (d.watch !== undefined) { const q = S.list[S.i]; S.lab = new Lab({ code: program(q), cpp: true }); draw(); const box = root.querySelector('.watch'); box.innerHTML = '<div class="lab two"></div>'; S.lab.mount(box.firstChild); S.lab.step(); box.scrollIntoView({ block: 'nearest', behavior: M.on() ? 'smooth' : 'auto' }); return; }
    if (S.ans) return;
    if (d.pick !== undefined) answer(+d.pick); else if (d.duel) answer(d.duel); else if (d.l) answer(+d.l); else if (d.order !== undefined) answer(S.val);
    else if (d.on !== undefined) { S.val = (S.val || []).concat(+d.on); draw(); } else if (d.off !== undefined) { S.val = S.val.filter(x => x !== +d.off); draw(); }
  };
  function answer(v) {
    const q = S.list[S.i], r = judge(q, v), miss = mine().miss; S.val = v; S.ans = r; if (r.ok) { S.ok++; delete miss[q.id]; } else { miss[q.id] = 1; S.missed.push(q.id); } S.pos += r.ok ? 1 : -1; r.wolf = wolfSays(q, v, r.ok); r.head = say(r.ok ? 'pull' : 'slip').s; A.save(); draw();
    const t = root.querySelector('.tug'); M.anim(t.querySelector(r.ok ? '.tug-fox' : '.tug-wolf'), [{ transform: 'none' }, { transform: `translateX(${r.ok ? -16 : 16}px) rotate(${r.ok ? -10 : 10}deg)`, offset: .35 }, { transform: 'none' }], { duration: 520, easing: M.BACK }); if (r.ok) M.burst(root.querySelector('.verdict') || t, 14); else M.shake(root.querySelector('.verdict'));
    const g = root.querySelector('[data-go]'); g.focus({ preventScroll: true }); root.querySelector('.after').scrollIntoView({ block: 'nearest', behavior: M.on() ? 'smooth' : 'auto' });
  }
  function draw() {
    const q = S.list[S.i], a = S.ans, open = !a;
    M.morph(root, `<a class="up" data-k="up" href="#/exam">${title}</a><div class="dots" data-k="dots" aria-hidden="true">${S.list.map((_, i) => `<i class="${i < S.i ? 'on' : i === S.i ? 'cur' : ''}"></i>`).join('')}</div>${tug(S.pos, { cls: 'stay' })}
      <section class="ask-card" data-k="q-${q.id}"><p class="zh" lang="zh">${zhAsk[q.k]}</p><h1 tabindex="-1">${ask(q)}</h1>${codeOf(q, q.k === 'bug' && open ? { val: S.val } : null, q.k === 'gap' && a ? q.a : '')}${answerBox(q, S.val, open ? 1 : 0)}
      <div class="after" aria-live="polite">${a ? `<div class="verdict ${a.ok ? 'good' : 'bad'}"><strong>${a.ok ? '✓' : '✗'} ${esc(a.head)}</strong>${a.note ? `<p>${X(a.note)}</p>` : ''}${a.html ? `<p>${a.html}</p>` : ''}${a.ok || q.k === 'pick' || q.k === 'duel' ? '' : q.k === 'order' ? lines(q.lines.join('\n'), 1) : `<p>Right answer: <code>${esc(rightText(q))}</code></p>`}<p>${X(q.y)}</p></div>${A.wolfRow(a.wolf)}<div class="row"><button type="button" class="btn pri" data-go>${S.i + 1 < S.list.length ? 'Next question' : 'See who won'}</button>${(q.c || q.lines) && !S.lab ? `<button type="button" class="btn sec" data-watch>Watch it run</button>` : ''}</div>` : ''}</div></section><div class="watch" data-same="lab" data-k="lab-${q.id}"></div>`);
  }
  S.draw = draw;
}
/* before the pull: the rules on one card, and one program to step through */
function warm(root, p, title) {
  const code = program(p.see), from = p.see.t ? CFoxLine(code, p.see.t.split('\n')[0]) : 0, body = CFoxLine(code, 'int main()') + 2, notes = {};
  (p.see.tn || []).forEach((n, i) => { if (n) notes[from + i] = n; }); p.see.n.forEach((n, i) => { if (n) notes[body + i] = n; });
  root.innerHTML = `<a class="up" href="#/exam">C++ exam</a><p class="tag">Pull ${p.n + 1} of ${packs.length}</p><h1 tabindex="-1">${title}</h1><p>${esc(p.topic)}</p><ul class="terms">${p.zh.map(z => `<li><b lang="zh">${z[0]}</b> ${esc(z[1])}</li>`).join('')}</ul>
    <section class="card-tips"><h2>Know this first</h2><ul>${p.tips.map(t => `<li>${X(t)}</li>`).join('')}</ul><div class="row"><button type="button" class="btn pri xl" data-pull>Grab the rope</button></div></section>
    <section><h2>Or watch one first</h2><div class="hear">${A.bubble('<p>Press Step. I\'ll stand on the line that runs next.</p>', { fox: { mood: 'happy' } })}</div><div class="lab two"></div></section>`;
  const lab = new Lab({ code, notes, cpp: true }), talk = () => { const n = lab.look || lab.nowLine(), b = root.querySelector('.hear .bubble'), t = lab.state === 'done' && !lab.look ? '<p>That\'s all of it. Ready to pull?</p>' : n && notes[n] ? `<strong class="ln">Line ${n}</strong><p>${X(notes[n])}</p>` : n ? `<strong class="ln">Line ${n}</strong><p>${T('noNote')}</p>` : ''; if (t && b.innerHTML !== t) { b.innerHTML = t; M.anim(b, [{ transform: 'scale(.96) rotate(-.8deg)' }, { transform: 'none' }], { duration: 220, easing: M.BACK }); } };
  lab.onStep = lab.onEnd = talk; lab.mount(root.querySelector('.lab'));
  root.onclick = e => { if (e.target.closest('[data-pull]')) { S.warm = false; duel(p, S.list, title); scrollTo(0, 0); M.anim(main.querySelector('.tug'), [{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: M.BACK }); const f = main.querySelector('.say-it input'); if (f && !touch()) f.focus({ preventScroll: true }); } };
}
const CFoxLine = (code, l) => code.split('\n').indexOf(l) + 1;
function over(title, again) {
  const won = S.pos > 0, p = S.p, e = mine(), n = S.list.length, root = S.root, first = won && !again && !e.won[p.id], next = !again && packs[p.n + 1], w = again ? say(won ? 'wonAgain' : 'lost') : won ? say('won', p.n) : say('lost'); S.over = 1;
  if (!again) { e.best[p.id] = Math.max(e.best[p.id] || 0, S.ok); if (won) e.won[p.id] = 1; A.save(); }
  const mineT = again ? [] : tasks.filter(t => t.pack === p.n), all = first && packs.every(x => e.won[x.id]), left = Object.keys(e.miss).length;
  root.onclick = null; root.innerHTML = `<div class="finish duel-end">${tug(won ? 8 : -8, { won, lost: !won, cls: won ? 'won' : 'lost', foxy: won ? 'happy' : 'open' })}<h1 tabindex="-1">${all ? 'Ten pulls. Ten muddy wolves.' : won ? 'The wolf is in the mud!' : 'Splash. That was you.'}</h1><p>${S.ok} of ${n} right. ${S.missed.length ? `${S.missed.length === 1 ? 'The one you missed waits' : `The ${S.missed.length} you missed wait`} for you in Second chances.` : 'Not one mistake.'}</p>${A.wolfRow(all ? { s: A.wolfText(WOLF.exam.all), mood: 'happy' } : w)}
    <div class="row">${won ? next ? `<a class="btn pri" href="#/exam/pull/${next.id}">Next: ${esc(next.name)}</a>` : `<a class="btn pri" href="#/exam/mock">Try the practice exam</a>` : '<button type="button" class="btn pri" id="re">Pull again</button>'}${left ? '<a class="btn sec" href="#/exam/again">Second chances</a>' : ''}<a class="btn gho" href="#/exam">All pulls</a></div>${mineT.length ? `<p class="then">Now write one yourself: ${mineT.map(t => `<a href="#/exam/write/${t.id}">${esc(t.name)}</a>`).join(', ')}</p>` : ''}</div>`;
  scrollTo(0, 0); const loser = root.querySelector(won ? '.tug-wolf' : '.tug-fox'); if (won) M.burst(root.querySelector('h1'), 44);
  M.anim(loser, [{ transform: `translateX(${won ? 90 : -90}px)` }, { transform: `translateY(-50px) rotate(${won ? -25 : 25}deg)`, offset: .5 }, { transform: 'translateY(8px) scale(1.1,.85)', offset: .85 }, { transform: 'none' }], { duration: 640, easing: 'ease-in-out' }); setTimeout(() => { if (root.isConnected) splash(root.querySelector('.mudbox')); }, M.on() ? 520 : 0); M.hop(root.querySelector(won ? '.tug-fox' : '.tug-wolf'));
  root.querySelector('h1').focus({ preventScroll: true }); const re = root.querySelector('#re'); if (re) re.onclick = () => { delete kept[S.key]; S = null; page(again ? ['again'] : ['pull', p.id]); scrollTo(0, 0); };
}

/* ---- programs to write ---- */
const numsIn = s => (s.match(/-?\d+(\.\d+)?/g) || []).map(Number);
function check(t, code) {
  for (const i of t.in) {
    const r = CFox.runAll(code, i + '\n', { cpp: true }), want = CFox.runAll(t.sol, i + '\n', { cpp: true }).out; if (r.err) return { err: r.err, t: { in: i } };
    const tail = new TextDecoder().decode(new Uint8Array(r.vm.outBytes.slice(r.vm.mark || 0))); let ok;
    if (t.how === 'nums') { const g = numsIn(tail), w = numsIn(want); ok = w.length === 1 ? g.length && g[g.length - 1] === w[0] : g.join() === w.join(); }
    else if (t.how === 'text') ok = tail.trim().endsWith(want.trim());
    else { const g = (tail.match(/[A-Za-z]+/g) || []).pop() || '', w = want.trim(); ok = t.how === 'yes' ? g.toLowerCase() === w.toLowerCase() : g === w; }
    if (!ok) return { t: { in: i, out: want }, out: r.out };
  }
  const clean = code.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ''), miss = (t.must || []).filter(m => !clean.includes(m)); return miss.length ? { must: miss } : null;
}
function write(t) {
  const e = mine(), st = kept['w-' + t.id] = kept['w-' + t.id] || { hint: 0, lab: new Lab({ code: EXAM.start, editable: true, cpp: true }) }, lab = st.lab, i = tasks.indexOf(t), next = tasks[i + 1];
  main.innerHTML = `<div class="page wide post write"><a class="up" href="#/exam">C++ exam</a><p class="tag">Program ${i + 1} of ${tasks.length}</p><h1 tabindex="-1">${esc(t.name)}</h1>${A.bubble(`<p>${X(t.b)}</p>`, { fox: { pose: 'sit' } })}<p class="help">Writing it on paper first is the best practice for the paper half. Then type it here and see if it lives.</p><div class="ch-ctl"><button type="button" class="btn pri" data-check>Check my program</button><button type="button" class="btn gho" data-hint></button></div><div class="res" aria-live="polite"></div><div class="lab two"></div></div>`;
  const res = main.querySelector('.res'), hb = main.querySelector('[data-hint]');
  const show = () => { hb.textContent = st.hint >= t.h.length ? 'Show me the answer' : st.hint ? 'Another hint' : 'Hint'; hb.hidden = !!st.sol || !!(st.res && st.res.ok); res.innerHTML = t.h.slice(0, st.hint).map(h => `<p class="hint">${X(h)}</p>`).join('') + (st.sol && !(st.res && st.res.ok) ? `<p class="hint">${T('solSay')}</p>` : '') + (st.res ? st.res.ok ? `<div class="result good"><p>${T('yay')}</p></div>${A.wolfRow(st.wolf)}<div class="row">${next ? `<a class="btn pri" href="#/exam/write/${next.id}">Next: ${esc(next.name)}</a>` : '<a class="btn pri" href="#/exam/mock">Try the practice exam</a>'}<a class="btn gho" href="#/exam">Back</a></div>` : A.result(st.res) : ''); };
  lab.onEnd = b => { if (b.err) A.addBug(b.err); b.warnings.forEach(A.addBug); }; lab.onChange = () => { if (st.res) { st.res = null; show(); } }; lab.mount(main.querySelector('.lab')); show();
  main.querySelector('.ch-ctl').onclick = ev => { const b = ev.target.closest('button'); if (!b) return;
    if (b === hb) { if (st.hint >= t.h.length) { st.sol = 1; st.res = null; lab.reset(t.sol); } else st.hint++; return show(); }
    const r = check(t, lab.code); if (r && r.err) { st.res = null; show(); lab.runWith(r.t.in.replace(/ /g, t.how === 'text' ? ' ' : '\n')); return; }
    st.res = r || { ok: 1 }; if (!r) { e.task[t.id] = 1; st.wolf = st.sol ? A.wolfSay('peek') : say('wrote'); A.save(); M.burst(b, 40); } show(); const q = res.querySelector('.result'); if (r) M.shake(q); q.scrollIntoView({ block: 'nearest' }); };
}

/* ---- practice exam: paper first, then the computer. No help until the end ---- */
const mix = (list, seed) => A.order(list, seed).map(i => list[i]);
function mock() {
  let m = kept.mock; const e = mine();
  if (!m || m.over) { const seed = 'm' + (e.mocks.length + 1), one = packs.map(p => mix(p.q, seed + p.id)); m = kept.mock = { at: 'door', qs: mix(one.map(l => l[0]).concat(mix(one.map(l => l[1]), seed + 'x').slice(0, 2)), seed), ts: [mix(tasks.filter(t => t.pack < 5), seed)[0], mix(tasks.filter(t => t.pack >= 5), seed)[0]], i: 0, v: {}, labs: {} }; }
  main.innerHTML = '<div class="page wide duel mock"></div>'; const root = main.firstChild, clock = () => { const s = Math.floor((Date.now() - m.t0) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, n = m.qs.length + m.ts.length;
  clearInterval(mock.t); mock.t = setInterval(() => { const c = root.querySelector('.clock'); if (!root.isConnected || m.over) return clearInterval(mock.t); if (c && m.t0) c.textContent = clock(); }, 1000);
  const draw = () => {
    if (m.at === 'door') { root.innerHTML = `<a class="up" href="#/exam">C++ exam</a><h1 tabindex="-1">Practice exam</h1><p>${m.qs.length} questions on paper rules, then ${m.ts.length} programs to write. No hints and no answers until you hand it in. The clock only counts. It won't stop you.</p><p class="help">This is a mix of everything here, not your teacher's exam. The real one may have other kinds of questions.</p>${A.wolfRow(say('mock'))}<div class="row"><button type="button" class="btn pri xl" data-begin>Begin</button></div>`; return; }
    const q = m.qs[m.i], t = m.ts[m.i - m.qs.length];
    const top = `<div class="mock-top" data-k="top"><b>${q ? 'Paper' : 'Computer'}</b><span>${m.i + 1} of ${n}</span><span class="clock">${clock()}</span></div><div class="dots" data-k="dots">${[...m.qs, ...m.ts].map((x, i) => `<i class="${i === m.i ? 'cur' : done(i) ? 'on' : ''}"></i>`).join('')}</div>`, foot = `<div class="row" data-k="foot"><button type="button" class="btn sec" data-back ${m.i ? '' : 'disabled'}>Back</button><button type="button" class="btn pri" data-next>${m.i === n - 1 ? 'Hand it in' : 'Next'}</button></div>`;
    if (q) M.morph(root, `${top}<section class="ask-card" data-k="q-${q.id}"><p class="zh" lang="zh">${zhAsk[q.k]}</p><h1 tabindex="-1">${ask(q)}</h1>${codeOf(q, q.k === 'bug' ? { val: m.v[q.id] } : null)}${answerBox(q, m.v[q.id], 2)}</section>${foot}`);
    else { root.innerHTML = `${top}<h1 tabindex="-1">${esc(t.name)}</h1><p>${X(t.b)}</p><p class="help">Write the whole program, from the first <code>#include</code>. You can run it as often as you like.</p><div class="lab two"></div>${foot}`; const lab = m.labs[t.id] = m.labs[t.id] || new Lab({ code: '', editable: true, cpp: true }); lab.mount(root.querySelector('.lab')); }
  };
  const done = i => { const q = m.qs[i], t = m.ts[i - m.qs.length]; return q ? m.v[q.id] !== undefined && String(m.v[q.id]).length : m.labs[t.id] && m.labs[t.id].code.trim(); };
  const keep = () => { const f = root.querySelector('.say-it input'), q = m.qs[m.i]; if (f && q) m.v[q.id] = f.value; }, go = d => { keep(); m.i += d; draw(); scrollTo(0, 0); const f = root.querySelector('.say-it input'); if (f && !touch()) f.focus({ preventScroll: true }); else root.querySelector('h1').focus({ preventScroll: true }); };
  root.onsubmit = ev => { if (ev.target.hasAttribute('data-form')) { ev.preventDefault(); go(1); } };
  root.onclick = ev => { const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, q = m.qs[m.i];
    if (d.begin !== undefined) { m.at = 'on'; m.t0 = Date.now(); draw(); scrollTo(0, 0); return; } if (d.back !== undefined) return go(-1); if (d.next !== undefined) { if (m.i < n - 1) return go(1); keep(); return handIn(m, clock()); }
    if (!q) return; const v = m.v; if (d.pick !== undefined) v[q.id] = +d.pick; else if (d.duel) v[q.id] = d.duel; else if (d.l) v[q.id] = +d.l; else if (d.on !== undefined) v[q.id] = (v[q.id] || []).concat(+d.on); else if (d.off !== undefined) v[q.id] = v[q.id].filter(x => x !== +d.off); else return; draw(); };
  draw();
}
function handIn(m, time) {
  const e = mine(), r = m.qs.map(q => ({ q, v: m.v[q.id], r: judge(q, m.v[q.id]) })), c = m.ts.map(t => ({ t, r: m.labs[t.id] && m.labs[t.id].code.trim() ? check(t, m.labs[t.id].code) : { none: 1 } })), p = r.filter(x => x.r.ok).length, w = c.filter(x => !x.r).length, his = m.qs.filter(q => q.k === 'duel' ? q.claim === q.a : !q.w).length; m.over = 1;
  r.forEach(x => { if (x.r.ok) delete e.miss[x.q.id]; else e.miss[x.q.id] = 1; }); c.forEach(x => { if (!x.r) e.task[x.t.id] = 1; }); e.mocks.push([p, w]); A.save(); const weak = [...new Set(r.filter(x => !x.r.ok).map(x => x.q.pack))].sort((a, b) => a - b), won = p > his, last = e.mocks.slice(0, -1).pop();
  const shown = q => q.k === 'pick' ? i => q.o[i] : q.k === 'duel' ? v => v === 'r' ? 'He\'s right' : 'He\'s wrong' : q.k === 'bug' ? v => 'line ' + v : q.k === 'order' ? v => v.map(i => q.lines[i].trim()).join('  ') : v => v;
  main.innerHTML = `<div class="page wide duel mock"><div class="finish duel-end">${tug(won ? 8 : -8, { won, lost: !won, cls: won ? 'won' : 'lost', foxy: won ? 'happy' : 'open' })}<h1 tabindex="-1">${won ? 'You beat the wolf!' : 'The wolf got lucky.'}</h1><div class="nums"><p><b>${p}</b>/${m.qs.length} on paper</p><p><b>${w}</b>/${m.ts.length} programs</p><p><b>${his}</b>/${m.qs.length} for the wolf</p><p><b>${time}</b> minutes</p></div>${last ? `<p>Last time: ${last[0]} on paper and ${last[1]} program${last[1] === 1 ? '' : 's'}.</p>` : ''}${A.wolfRow(say(won ? 'mockWon' : 'lost'))}</div>
    ${weak.length ? `<section><h2>Look at these again</h2><p class="weak">${weak.map(i => `<a class="chip" href="#/exam/pull/${packs[i].id}">${esc(packs[i].name)}</a>`).join('')}</p></section>` : ''}<section><h2>Every answer</h2><div class="review">${r.map((x, i) => `<details class="err ${x.r.ok ? 'ok' : 'no'}"><summary><b>${x.r.ok ? '✓' : '✗'}</b> ${i + 1}. ${ask(x.q)}</summary><div>${codeOf(x.q)}${x.r.none ? '<p>You left it empty.</p>' : `<p>You: <code>${esc(shown(x.q)(x.v))}</code></p>`}<p>Right answer: <code>${esc(rightText(x.q))}</code></p><p>${X(x.q.y)}</p></div></details>`).join('')}${c.map(x => `<details class="err ${x.r ? 'no' : 'ok'}"><summary><b>${x.r ? '✗' : '✓'}</b> ${esc(x.t.name)}</summary><div>${!x.r ? '<p>It passed every test.</p>' : x.r.none ? '<p>You left it empty.</p>' : x.r.err ? `<p>It stopped: ${errText(x.r.err)}</p>` : A.result(x.r)}<h3>One way to write it</h3>${lines(x.t.sol.trimEnd(), 1)}</div></details>`).join('')}</div></section><div class="row"><a class="btn pri" href="#/exam${Object.keys(e.miss).length ? '/again' : ''}">${Object.keys(e.miss).length ? 'Second chances' : 'Back'}</a><button type="button" class="btn sec" id="re">Another practice exam</button></div></div>`;
  scrollTo(0, 0); if (won) M.burst(main.querySelector('h1'), 50); setTimeout(() => splash(main.querySelector('.mudbox')), M.on() ? 300 : 0); main.querySelector('#re').onclick = () => { page(['mock']); scrollTo(0, 0); }; main.querySelector('h1').focus({ preventScroll: true });
}

/* ---- one page to read the evening before ---- */
function sheet() { main.innerHTML = `<div class="page wide cheat"><a class="up" href="#/exam">C++ exam</a><h1 tabindex="-1">One page for the evening before</h1><p>All the rules in one place. Print it, or read it slowly on your phone.</p><div class="row"><button type="button" class="btn pri" id="pr">Print it</button></div><div class="cheats">${packs.map(p => `<section><h2>${esc(p.name)}</h2><p class="zh" lang="zh">${p.zh.map(z => z[0]).join('　')}</p><ul>${p.tips.map(t => `<li>${X(t)}</li>`).join('')}</ul></section>`).join('')}</div></div>`; main.querySelector('#pr').onclick = () => print(); }

/* ---- the front page ---- */
function hub() {
  const e = mine(), d = days(), np = nextPack(), wins = packs.filter(p => e.won[p.id]).length, miss = Object.keys(e.miss).filter(byId).length, nt = tasks.filter(t => e.task[t.id]).length, W = WOLF.exam;
  main.innerHTML = `<div class="page wide exam"><section class="ex-top" data-scene><p class="tag">C++ exam, paper and computer</p><h1 data-h><span data-l>Pull the wolf</span><br><span data-l>into the mud.</span></h1><p>He says he's ready for your C++ exam. He reads too fast and falls for every trick. Answer right, and you and Amper pull. Answer wrong, and he does.</p>${tug(Math.min(6, wins * .6), { cls: 'big' })}<a class="btn pri xl" href="#/exam/${np ? 'pull/' + np.id : 'mock'}">${np ? (wins ? 'Next pull: ' : 'First pull: ') + esc(np.name) : 'Try the practice exam'}</a></section>
    <section class="ex-day">${d === null || S && S.edit ? `<form class="day-form"><label for="day">When is your exam?</label><input type="date" id="day" name="d" value="${esc(e.date || '')}" required><button class="btn sec">Count the days</button></form>` : `<div class="count"><b>${d > 0 ? d : d === 0 ? '0' : '✓'}</b><span>${d > 1 ? 'days to go' : d === 1 ? 'day to go' : d === 0 ? 'It\'s today' : 'It\'s over'}<small>${nice(e.date)} <button type="button" class="lnk" id="chg">Change</button></small></span></div>`}${d === null ? '' : A.wolfRow({ s: A.wolfText(d < 0 ? W.after : W.days[Math.min(d, W.days.length - 1)]), mood: d === 0 ? 'happy' : 'wink' })}</section>
    <section><h2>On paper</h2><p>Ten pulls with 8 questions each. Win more than you lose, and he goes swimming. <b>${wins} of ${packs.length} won.</b></p><ol class="pulls">${packs.map(p => `<li><a href="#/exam/pull/${p.id}" class="pull ${e.won[p.id] ? 'won' : ''} ${p === np ? 'now' : ''}" data-paste="${p.n % 3}"><span class="num">${p.n + 1}</span><span><b>${esc(p.name)}</b><small>${esc(p.topic)}</small></span>${e.won[p.id] ? `<i class="muddy">${Wolf.face('open')}${splats}</i>` : ''}<em>${e.best[p.id] !== undefined ? e.best[p.id] + ' / 8' : p === np ? 'Next' : ''}</em></a></li>`).join('')}</ol></section>
    <section><h2>On the computer</h2><p>Programs to write yourself, from easy to hard. <b>${nt} of ${tasks.length} written.</b></p><ul class="writes">${tasks.map(t => `<li><a href="#/exam/write/${t.id}"><b class="lamp ${e.task[t.id] ? 'on' : ''}"></b>${esc(t.name)}</a></li>`).join('')}</ul></section>
    <section class="ex-more"><a class="big-card" href="#/exam/mock" data-paste="0"><h2>Practice exam</h2><p>Paper and computer in one go, with a clock and no help. A new mix every time.</p>${e.mocks.length ? `<span class="tag ok">Last: ${e.mocks[e.mocks.length - 1][0]}/12 and ${e.mocks[e.mocks.length - 1][1]}/2</span>` : ''}</a><a class="big-card" href="#/exam/again" data-paste="1"><h2>Second chances</h2><p>${miss ? `${miss} question${miss === 1 ? '' : 's'} you missed ${miss === 1 ? 'wants' : 'want'} another try.` : 'Questions you miss wait here until you get them right.'}</p></a><a class="big-card" href="#/exam/sheet" data-paste="2"><h2>One page</h2><p>All the rules on one page, with the Chinese words. For the evening before.</p></a></section>
    <section class="odd"><h2>Where books and computers disagree</h2><p>If one of these is in your notes, ask your teacher which answer counts.</p><dl>${EXAM.odd.map(o => `<div><dt>${X(o[0])}</dt><dd>${X(o[1])}</dd></div>`).join('')}</dl><p class="small">These questions were written with AI, and every answer was tested with a real compiler. No teacher has checked them. <a href="#/errors">What error messages mean</a></p></section></div>`;
  M.letters(main.querySelector('[data-h]')); M.watch(main); const f = main.querySelector('.day-form'), c = main.querySelector('#chg'); if (f) f.onsubmit = ev => { ev.preventDefault(); e.date = f.elements.d.value; A.save(); S = null; hub(); }; if (c) c.onclick = () => { S = { edit: 1 }; hub(); main.querySelector('#day').focus(); };
  const t = main.querySelector('.tug'); let tm; t.onclick = () => { clearTimeout(tm); t.style.setProperty('--p', 5); tm = setTimeout(() => t.style.setProperty('--p', Math.min(6, wins * .6)), 700); M.hop(t.querySelector('.tug-wolf')); };
}
function page(a) {
  const [w, x] = a; S = null; if (!w) return hub(); if (w === 'day') { if (/^\d{4}-\d\d-\d\d$/.test(x || '')) { mine().date = x; A.save(); } return location.replace('#/exam'); }
  if (w === 'pull') { const p = packs.find(p => p.id === x); return p ? duel(p, p.q, esc(p.name)) : A.lost(); } if (w === 'write') { const t = tasks.find(t => t.id === x); return t ? write(t) : A.lost(); }
  if (w === 'mock') return mock(); if (w === 'sheet') return sheet();
  if (w === 'again') { const l = Object.keys(mine().miss).map(byId).filter(Boolean).slice(0, 8); if (l.length || kept.again && !kept.again.over) return duel(null, l, 'Second chances', true); main.innerHTML = `<div class="finish">${Fox.fox({ mood: 'happy', pose: 'wave', wear: A.store.wear })}<h1 tabindex="-1">Nothing is waiting here.</h1><p>When you miss a question, it comes here and waits for you.</p><div class="row"><a class="btn pri" href="#/exam">Back to the pulls</a></div></div>`; return; }
  A.lost();
}
/* the door on the first page */
const door = () => { const d = days(), n = nextPack(); return `<section class="door-wrap"><a class="door" href="#/exam">${tug(Math.min(6, packs.filter(p => mine().won[p.id]).length * .6))}<span><b>C++ exam? Pull the wolf into the mud.</b><small>${d > 0 ? `${d} day${d === 1 ? '' : 's'} to go. ` : d === 0 ? 'It\'s today. You\'re ready. ' : ''}${n ? 'Paper questions, programs to write and a practice exam.' : 'All ten pulls won. The practice exam is waiting.'}</small></span></a></section>`; };
window.Exam = { page, door, check, judge };
})();
