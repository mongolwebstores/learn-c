/* Amper the fox, as a die-cut paper sticker: flat colour, thick black outline, movable parts. */
(function () {
'use strict';
const INK = '#202020', FUR = '#ff8a4c', FUR2 = '#f26f2e', CREAM = '#fffaf2', BLUSH = '#ffb59a', BLUE = '#aac9f7', COBALT = '#72a4f2', OAT = '#e9dfd2';
/* a part is drawn twice: a fat black copy behind, then the colours. Joins inside a part stay clean. */
const cut = (shapes, w = 11) => `<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" class="cut">${shapes}</g>${shapes}`;
const line = (d, w = 4, c = INK) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

const EYES = {
  open: `<g class="fx-blink"><ellipse cx="83" cy="103" rx="10" ry="12.500" fill="${INK}"/><ellipse cx="157" cy="103" rx="10" ry="12.500" fill="${INK}"/><g class="fx-look"><circle cx="86" cy="98" r="4.400" fill="#fff"/><circle cx="160" cy="98" r="4.400" fill="#fff"/><circle cx="80" cy="108" r="2" fill="#fff"/><circle cx="154" cy="108" r="2" fill="#fff"/></g>${line('M72 96q-5-2-7-6M168 96q5-2 7-6', 3.5)}</g>`,
  happy: line('M71 107q12-16 24 0M145 107q12-16 24 0', 5.5),
  sleep: line('M71 101q12 12 24 0M145 101q12 12 24 0', 5),
  wow: `<g><circle cx="83" cy="102" r="14" fill="${INK}"/><circle cx="157" cy="102" r="14" fill="${INK}"/><circle cx="88" cy="97" r="5.500" fill="#fff"/><circle cx="162" cy="97" r="5.500" fill="#fff"/></g>`
};
const MOUTH = {
  open: line('M108 126q6 7 12 0q6 7 12 0', 4),
  happy: `<path d="M107 125q13 4 26 0q-1 18-13 18t-13-18z" fill="${INK}"/><path d="M112 137q8-6 16 0q-3 5-8 5t-8-5z" fill="${BLUSH}"/>`,
  sleep: line('M113 127q7 5 14 0', 4),
  wow: `<ellipse cx="120" cy="132" rx="6" ry="7.500" fill="${INK}"/>`
};
const o = `stroke="${INK}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"`;
const W = (k, s) => `<g class="wear w-${k}">${s}</g>`;
const WEAR = {
  bow: W('bow', `<g transform="translate(176 40) rotate(18)" ${o}><path d="M0 0C-10-20-36-20-34 0S-10 20 0 0zM0 0C10-20 36-20 34 0S10 20 0 0z" fill="${BLUE}"/><circle r="8" fill="${COBALT}"/></g>`),
  flower: W('flower', `<g transform="translate(62 42)" ${o}>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-13" rx="9" ry="11" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r="7.500" fill="${COBALT}"/></g>`),
  scarf: W('scarf', `<g ${o}><path d="M146 170l22 38q-11 8-23 4l-13-36z" fill="${COBALT}"/><path d="M74 156q46 25 92 0q7 10 0 20q-46 23-92 0q-7-9 0-20z" fill="${BLUE}"/><path d="M96 170l-3 12M116 175l-1 13M138 174l2 11" stroke="#fff"/></g>`),
  clip: W('clip', `<g transform="translate(174 56)" ${o}><path d="M0-18l5 11 13 1-10 9 3 13L0 9l-11 7 3-13-10-9 13-1z" fill="#fff"/></g>`),
  glasses: W('glasses', `<g fill="#ffffff55" ${o}><circle cx="83" cy="103" r="21"/><circle cx="157" cy="103" r="21"/><path d="M104 101q16-8 32 0" fill="none"/></g>`),
  crown: W('crown', `<g transform="translate(120 36)" ${o}><path d="M-28 12l-6-32 18 15L0-28l16 23 18-15-6 32z" fill="${OAT}"/><circle cy="1" r="5" fill="${COBALT}" stroke-width="3"/></g>`)
};

function head(mood, wear) {
  const top = ['flower', 'bow', 'clip', 'crown', 'glasses'].filter(k => wear.includes(k)).map(k => WEAR[k]).join('');
  const earL = `<path d="M52 84C38 50 40 20 50 12c10-5 36 14 50 36z" fill="${FUR}"/>`, earR = `<path d="M188 84c14-34 12-64 2-72-10-5-36 14-50 36z" fill="${FUR}"/>`;
  const skull = `<path d="M120 38c42 0 72 26 76 58 2 14 14 20 12 27-1 5-12 5-20 7-10 20-36 32-68 32s-58-12-68-32c-8-2-19-2-20-7-2-7 10-13 12-27 4-32 34-58 76-58z" fill="${FUR}"/>`;
  return `<g class="fx-head"><g class="fx-ear fx-el">${cut(earL)}<path d="M59 68C51 48 52 34 55 30c6 0 17 11 25 22z" fill="${INK}"/></g><g class="fx-ear fx-er">${cut(earR)}<path d="M181 68c8-20 7-34 4-38-6 0-17 11-25 22z" fill="${INK}"/></g>
    ${cut(skull)}<path d="M120 104c10-16 34-24 52-17 14 6 14 26 36 36-1 5-12 5-20 7-10 20-36 32-68 32s-58-12-68-32c-8-2-19-2-20-7 22-10 22-30 36-36 18-7 42 1 52 17z" fill="${CREAM}"/>
    ${line('M112 48q6 9 4 19M121 47q3 9 1 16M130 49q-1 7-3 12', 4.5, FUR2)}
    <ellipse cx="63" cy="125" rx="13" ry="8" fill="${BLUSH}"/><ellipse cx="177" cy="125" rx="13" ry="8" fill="${BLUSH}"/>${EYES[mood] || EYES.open}${MOUTH[mood] || MOUTH.open}
    <path d="M110 113q10-5 20 0q1 5-10 11q-11-6-10-11z" fill="${INK}"/>${top}</g>`;
}
const attr = (p, m, x) => `class="fox fox-${p} fox-${m} ${x.cls || ''}" ${x.label ? `role="img" aria-label="${x.label}"` : 'aria-hidden="true"'}`;

/* mood: open | happy | sleep | wow;  pose: sit | tilt | wave | curl | run */
function fox(x = {}) {
  const mood = x.mood || 'open', pose = x.pose || 'sit', wear = x.wear || [];
  if (pose === 'curl') {
    const tail = `<path d="M252 140c18 34 0 66-52 68-46 2-84-2-104-16-12-9-8-24 8-26 30-3 60 8 92-2 22-7 32-16 36-32 3-9 14-6 20 8z" fill="${FUR2}"/>`;
    return `<svg ${attr(pose, mood, x)} viewBox="0 0 300 220"><g class="fx-breathe">${cut(`<path d="M40 160c0-52 46-84 106-84s112 34 112 80-46 50-108 50S40 204 40 160z" fill="${FUR}"/>`)}
      <g transform="translate(8 62) scale(.86)">${head('sleep', wear)}</g><g class="fx-tail">${cut(tail)}<path d="M96 192c-12-9-8-24 8-26 12-1 24 0 36 1-8 10-8 24 0 37-18-2-34-5-44-12z" fill="${CREAM}"/></g></g></svg>`;
  }
  if (pose === 'run') {
    const leg = (px, c, back) => `<g class="leg ${c}"><g>${cut(`<path d="M${px - 8} 134h17l-1 38q-7 8-15 0z" fill="${back ? FUR2 : FUR}"/>`, 9)}<path d="M${px - 8} 158h16l-.4 14q-7 8-15 0z" fill="${INK}"/></g></g>`;
    return `<svg ${attr(pose, mood, x)} viewBox="0 0 300 200"><g class="fx-bob">${leg(112, 'l2', 1)}${leg(196, 'l1', 1)}
      <g class="fx-tail">${cut(`<path d="M104 128C70 138 24 132 12 92c-3-12 8-18 18-10 22 18 44 22 74 18z" fill="${FUR2}"/>`)}<path d="M34 125C22 117 15 105 12 92c-3-12 8-18 18-10 8 7 16 11 24 14-10 6-17 16-20 29z" fill="${CREAM}"/></g>
      ${cut(`<path d="M86 122c0-28 30-36 66-36s70 10 70 38-32 34-70 34-66-8-66-36z" fill="${FUR}"/>`)}<path d="M112 154q44 8 86-6-10-14-42-13t-44 19z" fill="${CREAM}"/>${leg(128, 'l1')}${leg(212, 'l2')}
      <g transform="translate(142 2) scale(.66)">${head(mood, wear)}</g></g></svg>`;
  }
  const tail = `<path d="M150 262c50 14 104-8 112-62 5-36-10-66-34-74-12-4-18 8-12 20 14 28 2 56-30 66-22 7-44 12-50 26-4 10 2 20 14 24z" fill="${FUR2}"/>`;
  const paw = (x0, d = 0) => `<g>${cut(`<path d="M${x0} 226c0-8 18-8 18 0v36c0 12-18 12-18 0z" fill="${FUR}"/>`, 9)}<path d="M${x0} 252h18v11c0 11-18 11-18 0z" fill="${INK}"/></g>`;
  return `<svg ${attr(pose, mood, x)} viewBox="0 0 280 290"><g class="fx-tail">${cut(tail)}<path d="M261 176c-3-26-16-45-33-50-12-4-18 8-12 20 6 12 7 24 4 34 12-9 28-11 41-4z" fill="${CREAM}"/></g>
    ${cut(`<path d="M76 214c4-34 24-54 44-54s40 20 44 54c4 32-4 62-44 62s-48-30-44-62z" fill="${FUR}"/><path d="M84 244c-10 8-14 22-6 28 8 5 26 4 30-3 3-8-4-24-24-25zM156 244c10 8 14 22 6 28-8 5-26 4-30-3-3-8 4-24 24-25z" fill="${FUR2}"/>`)}
    <path d="M94 202c4-20 14-32 26-32s22 12 26 32c4 26-2 50-26 50s-30-24-26-50z" fill="${CREAM}"/>
    ${pose === 'wave' ? `<g class="fx-arm">${cut(`<path d="M150 196c18 0 36-18 42-34 3-9 16-7 17 3 2 22-22 50-50 56-12 2-20-24-9-25z" fill="${FUR}"/>`, 9)}<circle cx="201" cy="163" r="10.500" fill="${INK}"/></g>` : paw(126)}${paw(96)}
    ${wear.includes('scarf') ? WEAR.scarf : ''}<g ${pose === 'tilt' ? 'transform="rotate(-11 120 150)"' : ''}>${head(mood, wear)}</g></svg>`;
}
const face = (mood = 'open', wear = [], cls = '') => `<svg class="fox-face ${cls}" viewBox="22 -4 196 176" aria-hidden="true">${head(mood, wear)}</svg>`;
const AMP = 'M104 112C78 96 38 60 38 40c0-15 10-24 22-24s22 9 22 22c0 28-62 26-62 58 0 15 13 24 30 24 28 0 46-24 50-50';
const mark = () => `<svg class="mark" viewBox="-4 -8 128 146" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="mk" pathLength="1" d="${AMP}" stroke="${INK}" stroke-width="29"/><path d="M33 24L30 1l20 11zM87 24L90 1 70 12z" fill="${INK}" stroke="${INK}" stroke-width="15"/><path class="mk" pathLength="1" d="${AMP}" stroke="${FUR}" stroke-width="18"/></g><path d="M33 24L30 1l20 11zM87 24L90 1 70 12z" fill="${FUR}" stroke="${FUR}" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="38" r="19" fill="${CREAM}"/><g class="fx-blink"><circle cx="52" cy="36" r="4" fill="${INK}"/><circle cx="68" cy="36" r="4" fill="${INK}"/></g><path d="M56 43h8l-4 5z" fill="${INK}"/></svg>`;
window.Fox = { fox, face, mark, WEAR };
})();
