/* The wolf: a second paper sticker who turns up when something goes right. His words are in content/wolf.js. */
(function () {
'use strict';
const INK = '#202020', G = '#b9b3ab', G2 = '#8f8880', CREAM = '#fffaf2', BLUSH = '#ffb59a', BLUE = '#aac9f7', COBALT = '#72a4f2', OAT = '#e9dfd2', FOX = '#ff8a4c';
const cut = (s, w = 11) => `<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" class="cut">${s}</g>${s}`;
const line = (d, w = 4, c = INK) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const eye = (x, y = 105) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="11" fill="${INK}"/><circle cx="${x + 3}" cy="${y - 4.5}" r="3.800" fill="#fff"/>`;
const EYES = {
  open: `<g class="fx-blink">${eye(84)}${eye(156)}</g>`,
  happy: line('M73 109q11-15 22 0M145 109q11-15 22 0', 5.5),
  wink: `${eye(84)}${line('M145 107q11 9 22-2', 5.5)}`
};
const MOUTH = {
  open: line('M120 130v6M105 135q7 8 15 1q10 8 18-4', 4),
  wink: line('M120 130v6M105 135q7 8 15 1q10 8 18-4', 4),
  happy: `<path d="M104 134q16 6 32 0q-1 19-16 19t-16-19z" fill="${INK}"/><path d="M110 136l4 7 4-6z" fill="#fff"/><path d="M111 148q9-6 18 0q-3 5-9 5t-9-5z" fill="${BLUSH}"/>`
};
function head(mood) {
  const skull = `<path d="M120 36c44 0 71 25 77 57l17 12-13 5 13 13-17 1 6 13-19-3c-13 15-34 23-64 23s-51-8-64-23l-19 3 6-13-17-1 13-13-13-5 17-12c6-32 33-57 77-57z" fill="${G}"/>`;
  return `<g class="fx-head"><g class="fx-ear fx-el">${cut(`<path d="M48 84C36 46 38 6 50 0c11-5 38 22 54 50z" fill="${G2}"/>`)}<path d="M59 62C52 42 51 24 54 19c7 1 18 15 26 29z" fill="${INK}"/></g><g class="fx-ear fx-er">${cut(`<path d="M192 84c12-38 10-78-2-84-11-5-38 22-54 50z" fill="${G2}"/>`)}<path d="M181 62c7-20 8-38 5-43-7 1-18 15-26 29z" fill="${INK}"/></g>
    ${cut(skull)}<path d="M120 37c13 0 24 2 34 6-14 6-28 22-34 48-6-26-20-42-34-48 10-4 21-6 34-6z" fill="${G2}"/>
    <path d="M120 116c5-20 24-31 42-24 15 6 22 24 35 32l6 13-19-3c-13 15-34 23-64 23s-51-8-64-23l-19 3 6-13c13-8 20-26 35-32 18-7 37 4 42 24z" fill="${CREAM}"/>
    ${line('M70 84q12-9 25-3M170 84q-12-9-25-3', 6)}<ellipse cx="62" cy="127" rx="11" ry="7" fill="${BLUSH}"/><ellipse cx="178" cy="127" rx="11" ry="7" fill="${BLUSH}"/>
    ${EYES[mood] || EYES.open}${MOUTH[mood] || MOUTH.open}<path d="M105 117q15-8 30 0q1 9-15 15q-16-6-15-15z" fill="${INK}"/></g>`;
}
const face = (mood = 'open') => `<svg class="wolf-face" viewBox="18 -10 204 176" aria-hidden="true">${head(mood)}</svg>`;
function sit(mood = 'happy') {
  const paw = x => `<g>${cut(`<path d="M${x} 226c0-8 20-8 20 0v37c0 12-20 12-20 0z" fill="${G}"/>`, 9)}<path d="M${x} 254h20v10c0 11-20 11-20 0z" fill="${CREAM}"/>${line(`M${x + 7} 263v6M${x + 13} 263v6`, 3)}</g>`;
  return `<svg class="wolf-sit" viewBox="-34 -10 262 298" role="img" aria-label="A grey wolf"><g transform="translate(232 0) scale(-1 1)"><g class="fx-tail">${cut(`<path d="M146 262c54 16 108-4 114-60 3-30-10-58-30-66l-4 14-14-10c2 12 0 22-4 32 8 24-4 42-30 50-18 6-34 14-38 26-3 8 1 12 6 14z" fill="${G2}"/>`)}<path d="M259 184c-2-22-13-42-29-48l-4 14-14-10c2 12 0 22-4 32 3 8 3 16 1 23 14-12 34-16 50-11z" fill="${CREAM}"/></g></g>
    ${cut(`<path d="M70 216c4-36 26-58 50-58s46 22 50 58c4 32-6 60-50 60s-54-28-50-60z" fill="${G}"/><path d="M80 244c-12 8-16 22-6 28 8 5 28 4 32-3 3-8-4-24-26-25zM160 244c12 8 16 22 6 28-8 5-28 4-32-3-3-8 4-24 26-25z" fill="${G2}"/>`)}
    <path d="M88 168q32-14 64 0l6 16-9 1 5 14-10 0 3 14-11-2-4 14-9-8-8 12-9-12-9 8-4-14-10 2 3-14-10 0 5-14-9-1z" fill="${CREAM}"/>${paw(93)}${paw(127)}${head(mood)}</svg>`;
}

const o = `stroke="${INK}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"`, dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const GIFTS = [
  `<path d="M50 92C48 76 52 66 50 50" fill="none"/><path d="M50 82c-10-12-22-10-28-6 6 8 16 12 28 6z" fill="${OAT}"/><g stroke-width="3.500">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a, i) => `<g transform="rotate(${a} 50 32)"><path d="M50 32V${i % 2 ? 13 : 8}" fill="none"/><circle cx="50" cy="${i % 2 ? 13 : 8}" r="4" fill="#fff" stroke-width="3"/></g>`).join('')}</g><circle cx="50" cy="32" r="6" fill="${FOX}"/><g class="g-seed" stroke-width="3"><path d="M84 22l8-9" fill="none"/><circle cx="93" cy="12" r="4" fill="#fff"/></g>`,
  `<circle cx="30" cy="32" r="19" fill="${FOX}"/><circle cx="30" cy="32" r="7" fill="#fff"/><path d="M42 40l42 36-7 9-8-7-6 7-7-6 6-7-26-23z" fill="${FOX}"/>`,
  `<path d="M50 14C44 30 36 40 32 52M50 14c2 18 8 26 16 36M50 14c-2 20 0 34 0 48" fill="none"/><path d="M50 16c8-12 24-10 30-4-6 10-20 12-30 4z" fill="${OAT}"/><circle cx="30" cy="62" r="16" fill="${COBALT}"/><circle cx="68" cy="60" r="16" fill="${COBALT}"/><circle cx="49" cy="76" r="16" fill="${BLUE}"/><g stroke="none">${dot(25, 57, 4, '#fff')}${dot(63, 55, 4, '#fff')}${dot(44, 71, 4, '#fff')}</g>`,
  `<circle cx="50" cy="12" r="7" fill="none"/><circle cx="50" cy="54" r="36" fill="${OAT}"/><circle cx="50" cy="54" r="26" fill="#fff"/><path class="g-needle" d="M50 32l8 22H42z" fill="${FOX}"/><path class="g-needle" d="M50 76l8-22H42z" fill="${INK}"/>`,
  `<path d="M8 84c0-8 8-10 16-10h50c4-12 4-20 4-28 0-8 14-8 14 2 0 20-6 40-22 40H14c-4 0-6-2-6-4z" fill="${CREAM}"/><path d="M80 40l-4-12M88 41l4-12" fill="none"/><circle cx="42" cy="50" r="28" fill="${FOX}"/><path d="M42 50c4-6 12 0 8 8s-20 6-20-8 18-22 30-10" fill="none"/><g stroke="none">${dot(86, 52, 2.6, INK)}</g>`,
  `<path d="M32 22c0-20 36-20 36 0" fill="none"/><path d="M28 24h44l6 12H22z" fill="${INK}"/><rect x="26" y="36" width="48" height="42" rx="4" fill="#fff"/><path class="g-flame" d="M50 44c10 12 10 24 0 26-10-2-10-14 0-26z" fill="${FOX}"/><path d="M22 78h56v12H22z" fill="${INK}"/>`,
  `<path d="M8 26C20 90 80 90 92 26" fill="none"/>${[[12, 40, BLUE], [21, 57, '#fff'], [34, 69, FOX], [50, 74, COBALT], [66, 69, '#fff'], [79, 57, BLUE], [88, 40, FOX]].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="9" fill="${b[2]}"/>`).join('')}`,
  `<path d="M12 24l70-8 8 58-70 10z" fill="#fff"/><path d="M12 24l42 28 28-36" fill="${CREAM}"/><path d="M50 70c-8-8-12-10-12-16a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 6-4 8-12 16z" fill="${FOX}"/>`,
  `<g class="g-steam" fill="none"><path d="M36 28c-6-8 6-12 0-20M54 28c-6-8 6-12 0-20"/></g><path d="M72 46c18-4 20 24-4 24" fill="none"/><path d="M16 38h58v22c0 18-10 28-29 28S16 78 16 60z" fill="${BLUE}"/><path d="M16 38h58v10H16z" fill="#fff"/>`,
  `<path d="M28 58c-14-4-20 10-10 16-2 12 14 14 16 4l36-36c10 2 18-10 8-18 0-12-16-12-18-2-10-2-14 10-6 16z" fill="${CREAM}" transform="translate(2 2)"/>`,
  `<path class="g-star" d="M50 8l12 28 31 3-23 20 7 30-27-16-27 16 7-30L7 39l31-3z" fill="${FOX}"/><path d="M42 52q8 8 16 0" fill="none"/><g stroke="none">${dot(42, 43, 3, INK)}${dot(58, 43, 3, INK)}</g>`
];
const gift = i => `<svg class="wgift" viewBox="-3 -3 106 102" aria-hidden="true"><g ${o}>${GIFTS[i]}</g></svg>`;
window.Wolf = { face, sit, gift };
})();
