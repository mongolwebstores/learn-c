/* Movement. Everything here is decoration: pages work the same with it switched off. */
(function () {
'use strict';
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.2,.8,.2,1)', BACK = 'cubic-bezier(.3,1.6,.5,1)';
const M = window.M = { EASE, BACK };
/* the visitor's own choice wins; without one, follow the computer's setting */
M.calm = () => { const c = App.store.still; return c === undefined || c === null ? mq.matches : !!c; };
M.on = () => !M.calm() && !document.hidden;
M.anim = (el, frames, o) => { if (!el || !M.on() || !el.animate) return null; return el.animate(frames, Object.assign({ duration: 300, easing: EASE, fill: 'backwards' }, typeof o === 'number' ? { duration: o } : o)); };
const rnd = (a, b) => a + Math.random() * (b - a);

M.hop = el => M.anim(el, [{ transform: 'none' }, { transform: 'scale(1.08,.88)', offset: .15 }, { transform: 'translateY(-26px) scale(.95,1.07)', offset: .45 }, { transform: 'scale(1.07,.92)', offset: .78 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
M.shake = el => M.anim(el, [0, -9, 8, -6, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: 'ease-out' });
M.pop = (el, delay = 0) => M.anim(el, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: BACK, delay });
M.slap = el => M.anim(el, [{ transform: 'scale(1.5) rotate(9deg)', opacity: 0 }, { transform: 'scale(.97) rotate(-1.5deg)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });

/* paper bits cut in the shapes of C */
M.confetti = (x, y, n = 30) => {
  if (!M.on()) return; const box = document.createElement('div'); box.className = 'bits'; box.setAttribute('aria-hidden', 'true'); document.documentElement.append(box);
  const set = [';', '&', '{', '}', '*', '%', '♥', '●', '■', '♥']; let last;
  for (let i = 0; i < n; i++) {
    const b = document.createElement('b'); b.textContent = set[i % set.length]; b.className = 'bit b' + i % 4; b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.fontSize = rnd(20, 40) + 'px'; box.append(b);
    const a = rnd(-Math.PI * .95, -Math.PI * .05), d = rnd(130, 380), dx = Math.cos(a) * d, up = Math.sin(a) * d, r = rnd(-420, 420);
    last = b.animate([{ transform: 'translate(-50%,-50%) scale(.2)' }, { transform: `translate(${dx * .8}px,${up}px) rotate(${r * .5}deg) scale(1)`, offset: .32, easing: 'ease-in' }, { transform: `translate(${dx * 1.15}px,${up + rnd(420, 720)}px) rotate(${r}deg)`, opacity: 1, offset: .92 }, { transform: `translate(${dx * 1.15}px,${up + 760}px) rotate(${r}deg)`, opacity: 0 }], { duration: rnd(1300, 2100), easing: 'cubic-bezier(.15,.8,.4,1)', fill: 'both' });
  }
  setTimeout(() => box.remove(), 2200);
};
M.burst = (el, n) => { const r = el.getBoundingClientRect(); M.confetti(r.left + r.width / 2, r.top + r.height / 2, n); };
M.heart = el => { if (!M.on()) return; const r = el.getBoundingClientRect(); for (let i = 0; i < 5; i++) { const h = document.createElement('b'); h.textContent = '♥'; h.className = 'bit b' + (i % 2 ? 0 : 3); h.style.cssText = `position:fixed;z-index:70;left:${r.left + r.width * rnd(.25, .75)}px;top:${r.top + r.height * .2}px;font-size:${rnd(20, 36)}px`; document.documentElement.append(h); h.animate([{ transform: 'translateY(0) scale(.2)', opacity: 1 }, { transform: `translate(${rnd(-50, 50)}px,${rnd(-120, -70)}px) rotate(${rnd(-30, 30)}deg)`, opacity: 1, offset: .7 }, { transform: `translate(${rnd(-60, 60)}px,-150px)`, opacity: 0 }], { duration: rnd(800, 1200), delay: i * 60, easing: 'ease-out', fill: 'both' }).onfinish = () => h.remove(); } };

/* a value jumps out of its line and into its den */
M.fly = (from, el, text, delay = 0) => {
  if (!M.on()) return; const t = el.getBoundingClientRect(); if (!t.width || t.bottom < 60 || t.top > innerHeight) return;
  const c = document.createElement('b'); c.className = 'chip-fly'; c.textContent = text; c.style.left = from.x + 'px'; c.style.top = from.y + 'px'; document.documentElement.append(c);
  const dx = t.left + t.width / 2 - from.x, dy = t.top + t.height * .55 - from.y;
  c.animate([{ transform: 'translate(-50%,-50%) scale(.5)' }, { transform: `translate(calc(-50% + ${dx * .5}px),calc(-50% + ${dy * .5 - 60}px)) scale(1.15)`, offset: .5 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.6)` }], { duration: 250, delay, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' }).onfinish = () => c.remove();
  M.anim(el, [{ transform: 'none' }, { transform: 'scale(1.16,.84)', offset: .35 }, { transform: 'scale(.94,1.1)', offset: .65 }, { transform: 'none' }], { duration: 300, delay: delay + 215, easing: 'ease-out' });
};

/* update a live element to match new HTML, touching only what differs.
   data-k names a thing so it can be recognised; data-same skips it when nothing about it changed. */
M.morph = (a, html, hooks = {}) => { const t = a.cloneNode(false); t.innerHTML = html; kids(a, t, hooks); };
const kids = (a, b, H) => {
  const old = [...a.childNodes].filter(n => !n._gone), byKey = new Map(old.filter(n => n.dataset && n.dataset.k).map(n => [n.dataset.k, n])), used = new Set(), loose = old.filter(n => !(n.dataset && n.dataset.k)); let at = null;
  for (const n of [...b.childNodes]) {
    const k = n.dataset && n.dataset.k; let m = k ? byKey.get(k) : loose.find(o => !used.has(o) && o.nodeName === n.nodeName); if (m && (used.has(m) || m.nodeName !== n.nodeName)) m = null;
    const next = at ? at.nextSibling : a.firstChild;
    if (m) { used.add(m); if (m !== next) { let s = next; while (s && s._gone) s = s.nextSibling; if (s !== m) a.insertBefore(m, next); } same(m, n, H); at = m; } else { a.insertBefore(n, next); at = n; if (k && H.enter) H.enter(n); }
  }
  for (const o of old) if (!used.has(o)) { if (o.dataset && o.dataset.k && H.leave && M.on()) { o._gone = 1; H.leave(o); } else o.remove(); }
};
const same = (a, b, H) => {
  if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; } if (a.dataset.same && a.dataset.same === b.dataset.same) return;
  for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
  if (a.isEqualNode(b)) return; if (a.dataset.same) { a.replaceChildren(...b.childNodes); return; } kids(a, b, H);
};

/* the headline is stamped on, letter by letter */
M.letters = (el, start = 0) => { let i = 0; const cut = s => s.split(/(\s+)/).map(w => /^\s*$/.test(w) ? w : `<span class="wd">${[...w].map(c => `<span class="lt" style="--n:${i++}">${esc(c)}</span>`).join('')}</span>`).join('');
  el.setAttribute('aria-label', el.innerText.replace(/\s+/g, ' ').trim()); el.querySelectorAll('[data-l]').forEach(x => { x.innerHTML = cut(x.textContent); x.setAttribute('aria-hidden', 'true'); });
  if (!M.on()) return 0; const all = [...el.querySelectorAll('.lt')];
  all.forEach((l, k) => M.anim(l, [{ transform: `translateY(-26px) scale(1.7) rotate(${rnd(-22, 22)}deg)`, opacity: 0 }, { transform: 'translateY(3px) scale(1.06,.88)', opacity: 1, offset: .55 }, { transform: 'none' }], { duration: 380, delay: start + 620 * (1 - Math.pow(1 - k / all.length, 1.6)), easing: 'ease-out' })); return start + 620;
};

/* scenes only move while they can be seen */
const io = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => {
  e.target.classList.toggle('live', e.isIntersecting);
  if (e.isIntersecting && e.target.dataset.paste && !e.target._in) { e.target._in = 1; const d = +e.target.dataset.paste || 0; M.anim(e.target, [{ transform: `translateY(46px) rotate(${d % 2 ? 4 : -4}deg) scale(.92)`, opacity: 0 }, { transform: 'translateY(-4px) rotate(.6deg)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 480, delay: d * 45, easing: 'ease-out' }); }
}), { rootMargin: '0px 0px -4% 0px' });
M.watch = root => root.querySelectorAll('[data-scene],[data-paste]').forEach(e => io ? io.observe(e) : e.classList.add('live'));

/* Amper looks at the pointer */
let px = 0, py = 0, due = 0;
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!due && M.on()) due = requestAnimationFrame(() => { due = 0; document.querySelectorAll('.fx-look').forEach(g => { const r = g.ownerSVGElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const dx = px - r.left - r.width / 2, dy = py - r.top - r.height * .4, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); g.style.transform = `translate(${(dx / d * 5 * k - 2).toFixed(1)}px,${(dy / d * 6 * k + 2).toFixed(1)}px)`; }); }); }, { passive: true });

/* Amper runs down the tunnel as you scroll */
let trail = null;
M.trail = (box, wear) => {
  if (trail) cancelAnimationFrame(trail.raf); trail = null; if (!box) return;
  const svg = box.querySelector('.tunnel'), run = box.querySelector('.runner'), rooms = [...box.querySelectorAll('.room')], caves = rooms.map(r => r.querySelector('.cave')); let pts = [], raf = 0, cur = -1, goal = 0, dir = 1, stops = [], pace = 0;
  const lay = () => {
    const w = box.clientWidth, h = box.clientHeight; stops = caves.map(c => { let x = c.offsetWidth / 2, y = c.offsetHeight / 2, n = c; while (n && n !== box) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y]; });
    let d = `M${stops[0][0]} -70L${stops[0]}`; for (let i = 1; i < stops.length; i++) { const [a, b] = stops[i - 1], [c, e] = stops[i], ra = rooms[i - 1].offsetTop + rooms[i - 1].offsetHeight, rb = rooms[i].offsetTop, m = (ra + rb) / 2; d += `L${a} ${m - 34}C${a} ${m + 6} ${a + (c - a) * .12} ${m} ${a + (c - a) * .3} ${m}L${a + (c - a) * .7} ${m + 2}C${a + (c - a) * .88} ${m + 2} ${c} ${m - 4} ${c} ${m + 36}L${c} ${e}`; }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = `<path d="${d}" class="t1"/><path d="${d}" class="t2"/><path d="${d}" class="t3"/>`;
    const p = svg.firstChild, L = p.getTotalLength(), n = 500; pts = []; for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); pts.push([q.x, q.y]); }
  };
  const at = y => { let a = 0, b = pts.length - 1; while (b - a > 1) { const m = a + b >> 1; if (pts[m][1] < y) a = m; else b = m; } return b; };
  const see = () => { if (!pts.length) return; const r = box.getBoundingClientRect(); goal = at((innerHeight * .52 - r.top) / (r.width / box.offsetWidth || 1)); if (!M.on()) { cur = goal; put(); } else if (!raf) raf = trail.raf = requestAnimationFrame(tick); };
  const put = () => {
    const i = Math.max(0, Math.min(pts.length - 1, Math.round(cur))), [x, y] = pts[i], g = pts[Math.max(0, Math.min(pts.length - 1, i + (goal >= cur ? 4 : -4)))]; if (Math.abs(g[0] - x) > 3) dir = g[0] > x ? 1 : -1;
    run.style.transform = `translate(${x}px,${y}px) scaleX(${dir})`; let here = -1; stops.forEach((s, k) => { if (y > rooms[k].offsetTop - 8 && y < rooms[k].offsetTop + rooms[k].offsetHeight + 8) here = k; if (s[1] - 120 < y) rooms[k].classList.add('awake'); }); rooms.forEach((r, k) => r.classList.toggle('here', k === here)); run.classList.toggle('tucked', here >= 0);
  };
  const tick = () => { raf = 0; const gap = goal - cur; if (Math.abs(gap) < .6) { cur = goal; put(); run.classList.remove('running'); return; } cur = cur < 0 ? goal : cur + Math.sign(gap) * Math.min(Math.abs(gap), Math.max(.8, Math.abs(gap) * .1)); put(); run.classList.add('running'); raf = trail.raf = requestAnimationFrame(tick); };
  trail = { raf: 0, see, lay: () => { lay(); see(); } }; lay(); if (!M.on()) rooms.forEach(r => r.classList.add('awake')); see();
};
addEventListener('scroll', () => trail && trail.see(), { passive: true }); addEventListener('resize', () => trail && trail.lay());
if (document.fonts) document.fonts.ready.then(() => trail && trail.lay());

/* pages change like a sheet of paper being pulled away */
M.turn = change => {
  if (!M.on() || !document.startViewTransition || top !== self) return change();
  const v = document.startViewTransition(change); v.finished.catch(() => {}); v.ready.catch(() => {});
};
})();
