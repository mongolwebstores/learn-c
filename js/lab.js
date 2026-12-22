/* The lab: code, output and the hill, all driven by one program. It keeps its own state,
   so switching language in the middle of a program loses nothing. */
(function () {
'use strict';
const { VM, CErr } = CFox;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TYPES = /^(int|char|double|float|void|long|unsigned|signed|short|struct|enum|size_t|FILE|bool|const)$/;
function paint(code) {
  return code.replace(/(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*#[^\n]*)|([A-Za-z_]\w*)|(\b\d[\w.]*)|([&<>])|([^])/gm, (m, com, str, pre, id, num, sp, any) => {
    const w = (c, s) => `<i class="${c}">${esc(s)}</i>`;
    if (com) return w('k-com', com); if (str) return w('k-str', str); if (pre) return w('k-pre', pre); if (num) return w('k-num', num);
    if (id) return TYPES.test(id) ? w('k-type', id) : /^(if|else|while|for|do|return|break|continue|switch|case|default|sizeof|typedef|NULL|using|namespace|true|false)$/.test(id) ? w('k-key', id) : esc(id);
    return esc(sp || any);
  });
}

class Lab {
  constructor(o) { Object.assign(this, { code: o.code, start0: o.code, editable: !!o.editable, notes: o.notes || null, cpp: !!o.cpp, onEnd: o.onEnd, onChange: o.onChange, onStep: o.onStep, count: 0, inputs: [], log: [], vm: null, state: 'idle', err: null, warnings: [], mode: null, look: null, tail: false, files: null }); }
  /* ---- program ---- */
  boot() {
    this.count = 0; this.log = []; this.err = null; this.state = 'ready'; this.look = null; this.snap = null; this.warnings = [];
    try { this.vm = new VM(this.code, { cpp: this.cpp }); } catch (e) { if (!(e instanceof CErr)) throw e; this.vm = null; this.fail(e); return false; }
    this.warnings = this.vm.warnings; return true;
  }
  fail(e) { this.err = e; this.state = 'error'; if (this.vm) this.snap = this.vm.snapshot(); }
  flush() { if (!this.vm) return; const o = this.vm.out(), had = this.log.filter(x => x.k === 'out').reduce((a, x) => a + x.s.length, 0); if (o.length > had) { const add = o.slice(had), l = this.log[this.log.length - 1]; if (l && l.k === 'out') l.s += add; else this.log.push({ k: 'out', s: add }); } }
  one() { // one move of the machine; true when it should go on
    let r; try { r = this.vm.next(); } catch (e) { if (!(e instanceof CErr)) throw e; this.flush(); this.fail(e); return false; }
    this.flush();
    if (r === 'input') { const i = this.used || 0; if (this.replay && i < this.inputs.length) { this.used = i + 1; this.give(this.inputs[i]); return true; } this.state = 'input'; return false; }
    if (r === 'done') { this.state = 'done'; return false; }
    this.count++; this.state = 'ready'; return true;
  }
  give(s) { this.log.push({ k: 'in', s: s + '\n' }); this.vm.feed(s + '\n'); }
  end() { if (this.ended) return; this.ended = true; if (this.onEnd) this.onEnd(this); }
  step() {
    if (this.state === 'input') return this.focusInput();
    this.mode = 'step'; this.look = null;
    if (!this.vm || this.state === 'done' || this.state === 'error') { this.inputs = []; this.used = 0; this.ended = false; if (!this.boot()) { this.draw(); return this.end(); } }
    this.replay = false; this.one(); this.draw(true);
    if (this.state === 'done' || this.state === 'error') this.end(); else if (this.onStep) this.onStep(this);
    if (this.state === 'error' || this.state === 'input') this.reveal();
  }
  back() {
    const target = this.state === 'done' || this.state === 'error' ? this.count : this.state === 'input' ? this.count : this.count - 1;
    if (target < 0) return; const inputs = this.inputs; if (!this.boot()) return; this.inputs = inputs; this.used = 0; this.replay = true; this.mode = 'step'; this.look = null;
    while (this.count < target && this.one()); this.inputs = inputs.slice(0, this.used); this.replay = false; if (!target) { this.vm = null; this.state = 'idle'; this.log = []; } this.ended = true; this.draw(true); if (this.onStep) this.onStep(this);
  }
  run() {
    if (this.state === 'input') return this.focusInput();
    this.msgHTML = null; this.shown = 0; this.mode = 'run'; this.inputs = []; this.used = 0; this.ended = false; this.replay = false;
    if (this.boot()) while (this.one()); this.draw(); if (this.state !== 'input') this.end(); this.reveal();
  }
  /* run again with the same input a check used, so the learner sees the error it found */
  runWith(input) { this.run(); for (const l of input.split('\n')) if (this.state === 'input') this.answer(l); }
  answer(s) { this.inputs.push(s); this.used = this.inputs.length; this.give(s); this.state = 'ready'; if (this.mode === 'run') while (this.one()); else this.one(); this.draw(true); if (this.state === 'done' || this.state === 'error') this.end(); this.reveal(); }
  /* bring what just happened out from behind the bottom bar */
  reveal() { const m = this.root.querySelector('.lab-msg'); (this.state !== 'input' && m.firstChild ? m : this.root.querySelector('.out')).scrollIntoView({ block: 'nearest' }); }
  reset(code) { this.code = code === undefined ? this.start0 : code; this.vm = null; this.state = 'idle'; this.err = null; this.log = []; this.count = 0; this.warnings = []; this.look = null; this.snap = null; if (this.ta) this.ta.value = this.code; this.draw(); }
  edited(v) { this.code = v; const was = this.state !== 'idle'; this.vm = null; this.state = 'idle'; this.err = null; this.warnings = []; this.snap = null; this.count = 0; if (was) this.log = []; this.drawCode(); this.drawOut(); this.drawHill(); this.drawMsg(); this.drawCtl(); if (this.onChange) this.onChange(v); }

  /* ---- page ---- */
  mount(root) {
    this.root = root; const S = T;
    root.innerHTML = ''; this.sig = this.hopAt = this.msgHTML = null; this.shown = this.log.reduce((a, x) => a + x.s.length, 0); this.links = new Set(); root.innerHTML = `<section class="panel code-panel" aria-label="${S('code')}"><div class="code-box ${this.editable ? 'editable' : ''}"><div class="gut"><div class="nums"></div><span class="hopper" aria-hidden="true">${Fox.face('happy', [])}</span></div><div class="code-scroll"><b class="nowband" aria-hidden="true"></b><pre class="code-pre" aria-hidden="${this.editable}"></pre>${this.editable ? `<textarea class="code-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${S('editorHelp')}"></textarea>` : ''}</div></div>
      ${this.editable ? `<div class="keys" role="group" aria-label="${S('keys')}">${['{', '}', '(', ')', ';', '"', "'", '&', '*', '<', '>', '=', '%', '\\', '[', ']'].map(k => `<button type="button" data-key="${esc(k)}">${esc(k)}</button>`).join('')}</div>` : ''}
      <div class="ctl"></div><div class="lab-msg" aria-live="polite"></div>
      <div class="out"><h3>${S('output')}</h3><div class="out-body" role="log"></div></div></section>
      <section class="panel hill-panel" aria-label="${S('hill')}"><h3>${S('hill')}</h3><div class="hill"></div></section>`;
    const q = s => root.querySelector(s); this.ta = q('.code-ta');
    if (this.ta) {
      const ta = this.ta; ta.value = this.code; let leave = false;
      ta.addEventListener('input', () => this.edited(ta.value));
      ta.addEventListener('keydown', e => {
        if (e.key === 'Escape') { leave = true; return; }
        if (e.key === 'Tab' && !leave && !e.shiftKey) { e.preventDefault(); this.insert('    '); }
        else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.run(); }
        else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const b = ta.value.slice(0, ta.selectionStart), ind = b.slice(b.lastIndexOf('\n') + 1).match(/^ */)[0]; this.insert('\n' + ind + (/\{\s*$/.test(b) ? '    ' : '')); }
        else if (e.key === '}') { const s = ta.selectionStart, b = ta.value.slice(0, s), l = b.slice(b.lastIndexOf('\n') + 1); if (/^ {4,}$/.test(l)) { e.preventDefault(); ta.setSelectionRange(s - 4, ta.selectionEnd); this.insert('}'); } }
        if (e.key !== 'Escape') leave = false;
      });
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.key) { this.insert(b.dataset.key); this.ta.focus({ preventScroll: true }); }
      else if (b.dataset.line) { this.look = +b.dataset.line; this.drawCode(); if (this.onStep) this.onStep(this); }
      else if (b.dataset.do) this[b.dataset.do]();
    });
    root.addEventListener('submit', e => { e.preventDefault(); this.answer(e.target.elements.v.value); });
    if (window.ResizeObserver) { this.ro && this.ro.disconnect(); let w = 0; this.ro = new ResizeObserver(e => { const n = Math.round(e[0].contentRect.width); if (w && n !== w) this.arrows(); w = n; }); this.ro.observe(q('.hill')); }
    this.draw();
  }
  insert(s) { const t = this.ta, a = t.selectionStart, b = t.selectionEnd; t.focus({ preventScroll: true }); if (!document.execCommand || !document.execCommand('insertText', false, s)) { t.setRangeText(s, a, b, 'end'); this.edited(t.value); } }
  start() { this.reset(); }
  focusInput() { const i = this.root.querySelector('.out input'); if (i) { i.focus(); i.classList.remove('nudge'); void i.offsetWidth; i.classList.add('nudge'); } }
  draw(scroll) { if (!this.root) return; this.drawCode(scroll); this.drawCtl(); this.drawMsg(); this.drawOut(); this.drawHill(); }
  nowLine() { return this.state === 'error' ? null : this.state === 'ready' || this.state === 'input' ? this.vm && this.count ? this.vm.line : null : null; }
  drawCode(scroll) {
    const n = this.code.split('\n').length, now = this.nowLine(), bad = this.err && this.err.line, warn = this.warnings.map(w => w.line);
    let g = ''; for (let i = 1; i <= n; i++) { const c = [i === now ? 'now' : '', i === bad ? 'bad' : '', warn.includes(i) ? 'warn' : '', this.look === i ? 'look' : ''].join(' '); g += this.notes ? `<button type="button" class="${c}" data-line="${i}" aria-label="${T('line', { n: i })}">${i}</button>` : `<span class="${c}">${i}</span>`; }
    const r = this.root; M.morph(r.querySelector('.nums'), g);
    const band = (l, c) => l ? `<b class="band ${c}" style="--l:${l - 1}"></b>` : '', sig = [this.look, bad, this.code].join('|');
    if (sig !== this.sig) { this.sig = sig; r.querySelector('.code-pre').innerHTML = band(this.look, 'look') + band(bad, 'bad') + paint(this.code) + '\n'; }
    this.hop(now);
    if (this.ta) { this.ta.style.height = 'auto'; const p = r.querySelector('.code-pre'); this.ta.style.width = '100%'; this.ta.style.width = Math.max(p.scrollWidth, p.parentNode.clientWidth) + 'px'; this.ta.style.height = p.offsetHeight + 'px'; }
    if (scroll && now) { const box = r.querySelector('.code-box'), y = (now - 1) * 28; if (y < box.scrollTop + 28 || y > box.scrollTop + box.clientHeight - 70) box.scrollTop = y - 90; }
  }
  /* the little fox stands on the line that runs next */
  hop(now) {
    const h = this.root.querySelector('.hopper'), b = this.root.querySelector('.nowband'), was = this.hopAt; if (was === now) return; this.hopAt = now; const y = n => (n - 1) * 28;
    h.classList.toggle('on', !!now); b.classList.toggle('on', !!now); if (!now) return; b.style.transform = `translateY(${y(now)}px)`; h.style.transform = `translateY(${y(now)}px)`; h.getAnimations().forEach(a => a.cancel());
    if (was) M.anim(h, [{ transform: `translateY(${y(was)}px)` }, { transform: `translate(5px,${(y(was) + y(now)) / 2 - 12}px) scale(1.12,.94)`, offset: .5 }, { transform: `translateY(${y(now) + 3}px) scale(1.12,.86)`, offset: .82 }, { transform: `translateY(${y(now)}px)` }], { duration: 230, easing: 'ease-out' }); else M.pop(h);
  }
  drawCtl() {
    const b = (d, t, c, dis) => `<button type="button" class="btn ${c}" data-k="${d}" data-do="${d}" ${dis ? 'disabled' : ''}>${t}</button>`;
    const el = this.root.querySelector('.ctl'), had = el.contains(document.activeElement) && document.activeElement.dataset.do;
    M.morph(el, this.editable ? b('run', T('run'), 'pri') + b('step', T('step'), 'sec') + b('back', T('stepBack'), 'gho', !this.count) + b('start', T('reset'), 'gho') : b('step', T('step'), 'pri') + b('back', T('stepBack'), 'sec', !this.count) + b('run', T('run'), 'gho'));
    if (had) { const f = el.querySelector(`[data-do=${had}]:not(:disabled)`) || el.querySelector('button'); f.focus({ preventScroll: true }); }
  }
  drawMsg() {
    const m = this.root.querySelector('.lab-msg'); let h = '';
    const say = (e, c) => `<div class="msg ${c}">${Fox.face(c === 'bad' ? 'wow' : 'open', App.store.wear)}<div><strong>${T('line', { n: e.line })}</strong><p>${errText(e)}</p>${ERRLIB.some(x => x.id === e.code) ? `<a href="#/errors/${e.code}">${T('errMeans')}</a>` : ''}</div></div>`;
    this.warnings.forEach(w => { h += say(w, 'warn'); }); if (this.err) h += say(this.err, 'bad');
    if (this.state === 'done' && this.vm.leaks()) h += `<div class="msg warn">${Fox.face('open', App.store.wear)}<p>${T('leaksEnd', { n: this.vm.leaks() })}</p></div>`;
    if (h === this.msgHTML) return; this.msgHTML = h; m.innerHTML = h; m.querySelectorAll('.msg').forEach(M.slap); if (this.err) M.shake(this.root.querySelector('.code-box'));
  }
  drawOut() {
    const o = this.root.querySelector('.out-body');
    const total = this.log.reduce((a, x) => a + x.s.length, 0), old = total < this.shown ? 0 : this.shown; let seen = 0; this.shown = total;
    let h = this.log.map(x => { const k = Math.max(0, Math.min(x.s.length, old - seen)); seen += x.s.length; return `<span class="${x.k}">${esc(x.s.slice(0, k))}${k < x.s.length ? `<span class="fresh">${esc(x.s.slice(k))}</span>` : ''}</span>`; }).join('');
    if (this.state === 'input') h += `<form><label><span class="sr">${T('typeHere')}</span><input name="v" autocomplete="off" autocapitalize="off" placeholder="${T('typeHere')}"></label><button class="btn sec">${T('send')}</button></form><p class="wait">${T('waiting')}</p>`;
    o.innerHTML = h || `<p class="empty">${T('outEmpty')}</p>`; if (this.state === 'input') this.root.querySelector('.out input').focus({ preventScroll: false });
  }
  drawHill() {
    const el = this.root.querySelector('.hill');
    const s = this.state === 'done' ? this.vm.last : this.state === 'error' ? this.snap : this.vm && this.count ? this.vm.snapshot() : null;
    const old = new Map([...el.querySelectorAll('.den')].map(d => [d.dataset.k, d.querySelector('b').textContent])), had = el.querySelector('.burrow');
    M.morph(el, s && (s.frames.length || s.heap.length) ? hillHTML(s, this.state === 'done' ? [] : s.touched) : `<div class="hill-empty" data-k="none"><div data-same="curl">${Fox.fox({ pose: 'curl', wear: App.store.wear })}</div><p>${T('hillEmpty')}</p></div>`, {
      enter: n => { if (n.classList.contains('burrow') && had) M.anim(n, n.classList.contains('heap') ? [{ transform: 'translateY(40px) scale(.9,.5)', opacity: 0 }, { transform: 'none', opacity: 1 }] : [{ transform: 'translateX(70px) rotate(2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: M.BACK }); else if (!n.classList.contains('burrow')) M.anim(n, [{ transform: 'translateY(30px) scale(.7,.3)', opacity: 0 }, { transform: 'scale(.95,1.1)', opacity: 1, offset: .65 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); },
      leave: n => { if (!n.classList.contains('burrow')) return n.remove(); n.style.cssText += `;position:absolute;left:${n.offsetLeft}px;top:${n.offsetTop}px;width:${n.offsetWidth}px;pointer-events:none`; const a = M.anim(n, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(80px) rotate(3deg)', opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'both' }); if (a) a.onfinish = () => n.remove(); else n.remove(); } });
    document.querySelectorAll('.chip-fly').forEach(c => c.remove());
    /* what was just written jumps from the code into its den */
    if (this.mode === 'step' && this.lastLine && s && M.on()) { const row = this.root.querySelector('.code-pre').getBoundingClientRect(), box = this.root.querySelector('.code-box').getBoundingClientRect(), len = (this.code.split('\n')[this.lastLine - 1] || '').length, y = Math.max(box.top + 20, Math.min(box.bottom - 16, row.top + 26 + (this.lastLine - 1) * 28)), x = Math.min(box.right - 24, row.left + 16 + len * 9.02); let i = 0;
      el.querySelectorAll('.den').forEach(d => { const t = d.querySelector('b').textContent; if (d.closest('.burrow') && !d.classList.contains('none') && old.get(d.dataset.k) !== t && i < 6) M.fly({ x, y }, d, t, i++ * 40); }); }
    this.lastLine = this.nowLine(); this.arrows();
  }
  arrows() { const el = this.root && this.root.querySelector('.hill'); if (el) drawArrows(el, this.links || (this.links = new Set())); }
}

function hillHTML(s, touched) {
  const hit = c => { let m = ''; for (const t of touched) if (t.addr < c.addr + c.size && t.addr + t.size > c.addr) m = t.mode === 'write' ? 'write' : m || 'read'; return m; };
  const kindOf = k => k === 'long' || k === 'size_t' ? 'int' : k === 'float' ? 'double' : k;
  let fr = '';
  const tile = (c, label) => { const h = hit(c); return `<div class="den t-${kindOf(c.kind)} ${h} ${c.init ? '' : 'none'}" data-k="${fr + c.addr}" data-addr="${c.addr}" ${c.kind === 'ptr' && c.v ? `data-to="${c.v}" ${/^struct/.test(c.ty || '') ? 'data-fam="1"' : ''}` : ''} role="img" aria-label="${esc(`${c.addr}, ${label}, ${c.init ? c.kind === 'ptr' ? c.v ? T('leads') + ' ' + c.v : T('nowhere') : T('holds') + ' ' + c.text : T('empty')}`)}"><span class="eyes"><i></i><i></i></span><b>${esc(c.text)}</b><small class="addr">${c.addr}</small></div>`; };
  const cell = (c, name) => {
    if (c.kind === 'arr') {
      const simple = c.items.every(x => x.kind !== 'arr' && x.kind !== 'struct');
      if (simple) return `<div class="group arr" data-addr="${c.addr}">${c.items.slice(0, 40).map((x, i) => `<div class="slot">${tile(x, `${name}[${i}]`)}<span class="ix">${i}</span></div>`).join('')}${c.items.length > 40 ? '<span class="ix">...</span>' : ''}</div>`;
      return `<div class="group rows">${c.items.slice(0, 12).map((x, i) => `<div class="named"><span class="nm">[${i}]</span>${cell(x, `${name}[${i}]`)}</div>`).join('')}</div>`;
    }
    if (c.kind === 'struct') return `<div class="group fam" data-addr="${c.addr}">${c.items.map(x => `<div class="named"><span class="nm">${esc(x.name)}</span>${cell(x, name + '.' + x.name)}</div>`).join('')}</div>`;
    return tile(c, name);
  };
  const v = c => `<div data-k="${fr + c.name + c.addr}" class="named ${c.kind === 'arr' || c.kind === 'struct' ? 'wide' : ''}"><span class="nm">${esc(c.name)} <em>${c.stat ? 'static ' : ''}${esc(c.ty)}${c.ref ? ' &amp;' : ''}</em></span>${cell(c, c.name)}${c.ref ? '<small class="twin">second name, same den</small>' : ''}</div>`;
  const last = s.frames.length - 1;
  let h = s.frames.map((f, i) => { fr = i + (f.fn || 'g') + '-'; return `<div class="burrow ${i === last ? 'cur' : ''}" data-k="${fr}" style="--d:${Math.min(i, 4)}"><h4>${f.fn ? `<code>${esc(f.fn)}</code> <span>${f.fn === 'main' ? '' : T('tunnel')}</span>` : T('globals')}</h4><div class="vars">${f.vars.map(v).join('') || `<p class="empty">${T('empty')}</p>`}</div></div>`; }).join(''); fr = 'h-';
  const hp = s.heap.filter(x => x.live || s.heap.length < 6);
  if (hp.length) h += `<div class="burrow heap" data-k="heap"><h4>${T('heap')}</h4><div class="vars">${hp.map(b => `<div data-k="h${b.addr}" class="named wide ${b.live ? '' : 'gone'}">${b.live ? b.cell ? cell(b.cell, 'malloc') : `<div class="den t-raw none" data-k="r${b.addr}" data-addr="${b.addr}"><span class="eyes"><i></i><i></i></span><b>?</b><small class="addr">${b.addr}</small></div><span class="nm">${T('unknown', { n: b.size })}</span>` : `<div class="den t-raw none" data-k="r${b.addr}" data-addr="${b.addr}"><span class="eyes"><i></i><i></i></span><b>·</b><small class="addr">${b.addr}</small></div><span class="nm">${T('freed')}</span>`}</div>`).join('')}</div></div>`;
  return h + '<svg class="arrows" data-same="1" aria-hidden="true"></svg>';
}
function drawArrows(el, seen = new Set()) {
  const svg = el.querySelector('.arrows'); if (!svg) return; const W = el.clientWidth, H = el.scrollHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.width = W + 'px'; svg.style.height = H + 'px';
  /* layout positions, so a den that is still hopping does not bend its arrow */
  const at = e => { let l = 0, t = 0, n = e; while (n && n !== el) { l += n.offsetLeft; t += n.offsetTop; if (n !== e) { l += n.clientLeft; t += n.clientTop; } n = n.offsetParent; } return { l, t, r: l + e.offsetWidth, b: t + e.offsetHeight }; };
  let h = '', n = 0; const now = new Set();
  el.querySelectorAll('[data-to]').forEach(p => {
    if (p.closest('.burrow') && p.closest('.burrow')._gone) return; const fam = p.dataset.fam && el.querySelector(`.fam[data-addr="${p.dataset.to}"]`), t = fam ? fam : [...el.querySelectorAll(`.den[data-addr="${p.dataset.to}"]`)].filter(x => x !== p && !(x.closest('.burrow') || {})._gone)[0]; if (!t) return;
    const a = at(p), b = at(t), k = n++ % 3 * 9; let d, hx, hy, turn;
    if (fam && a.t > b.b) { hx = Math.min(b.r - 24, Math.max(a.r + 48, b.l + 165)); hy = b.b + 6; turn = -90; const y = (a.t + a.b) / 2; d = `M${a.r - 2} ${y}C${a.r + 34} ${y} ${hx} ${y - 6} ${hx} ${hy + 11}`; }
    else if (Math.abs(a.t - b.t) < 20) { const x1 = (a.l + a.r) / 2, y = Math.min(a.t, b.t); hx = (b.l + b.r) / 2; hy = y - 5; turn = 90; d = `M${x1} ${y + 2}C${x1} ${y - 36 - k} ${hx} ${y - 36 - k} ${hx} ${hy - 8}`; }
    else if (b.t > a.t) { if (fam) b.t -= 24; const y = (a.t + a.b) / 2 + 10; hx = (b.l + b.r) / 2; hy = b.t - 4; turn = 90; d = `M${a.r - 2} ${y}C${a.r + 30 + k} ${y + 34} ${hx} ${b.t - 62} ${hx} ${hy - 8}`; }
    else { const x = (a.l + a.r) / 2, left = x < b.l - 4; hy = (b.t + b.b) / 2 + 12; hx = left ? b.l - 4 : b.r + 4; turn = left ? 0 : 180; d = `M${x} ${a.t + 2}C${x} ${a.t - 44 - k} ${hx + (left ? -28 : 28)} ${hy + 26} ${hx + (left ? -8 : 8)} ${hy}`; }
    const key = p.dataset.k + '>' + p.dataset.to, fresh = !seen.has(key); now.add(key);
    h += `<g class="link ${fresh ? 'fresh' : ''} ${p.classList.contains('read') || p.classList.contains('write') ? 'hot' : ''}"><path class="under" d="${d}"/><path class="arrow" pathLength="1" d="${d}"/><path class="tip" d="M2 0L-13-8V8z" transform="translate(${hx} ${hy}) rotate(${turn})"/></g>`;
  });
  seen.clear(); now.forEach(x => seen.add(x)); svg.innerHTML = h;
}
function errText(e) { let t = L(ERRS[e.code] || ERRS.unexpected); if (e.cpp) t = t.replace(/\bC\b(?!\+)/g, 'C++').replace('int main(void)', 'int main()').replace(/<stdio\.h>/, '<iostream>').replace('`stdio.h`', '`iostream`'); if (e.cpp && e.code === 'no_include') e = { a: e.a, b: CFox.cppName(e.b) }; return md(t).replace(/\{a\}/g, esc(e.a === undefined ? '' : e.a)).replace(/\{b\}/g, esc(e.b === undefined ? '' : e.b)); }
Object.assign(window, { Lab, paint, esc, hillHTML, drawArrows, errText });
})();
