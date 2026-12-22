/* cfox: a small, strict C interpreter for teaching.
   It runs one statement at a time and keeps real byte memory, so the page can show it.
   It covers the C used in the lessons, and first-year C++ (cin, cout, references, overloads)
   when a program includes <iostream>. tools/check-exam.mjs compares the C++ part with Clang. */
(function (root) {
'use strict';

class CErr extends Error {
  constructor(code, line, a, b) { super(code + ' line ' + line + (a !== undefined ? ' ' + a : '')); this.code = code; this.line = line; this.a = a; this.b = b; }
}

/* ---------- types ---------- */
const T = {
  void: { k: 'void', size: 1 }, char: { k: 'char', size: 1 }, int: { k: 'int', size: 4 },
  long: { k: 'long', size: 8 }, size_t: { k: 'size_t', size: 8 },
  float: { k: 'float', size: 4 }, double: { k: 'double', size: 8 }, file: { k: 'file', size: 8 },
  bool: { k: 'bool', size: 1 }, ostream: { k: 'ostream', size: 1 }, istream: { k: 'istream', size: 1 }, manip: { k: 'manip', size: 1 }, ofstream: { k: 'ofstream', size: 8 }, ifstream: { k: 'ifstream', size: 8 }
};
const ptr = to => ({ k: 'ptr', to, size: 8 });
const arr = (of, n) => ({ k: 'arr', of, n, size: n == null ? 0 : of.size * n });
const align = t => t.k === 'arr' ? align(t.of) : t.k === 'struct' ? t.align : t.size;
const up = (n, a) => Math.ceil(n / a) * a;
const isInt = t => t.k === 'int' || t.k === 'char' || t.k === 'long' || t.k === 'size_t' || t.k === 'bool';
const isFlt = t => t.k === 'double' || t.k === 'float';
const isNum = t => isInt(t) || isFlt(t);
const tname = t => t.k === 'ptr' ? tname(t.to) + (t.to.k === 'ptr' ? '*' : ' *') : t.k === 'arr' ? tname(t.of) + '[' + t.n + ']' : t.k === 'struct' ? (t.alias || 'struct ' + t.name) : t.k === 'file' ? 'FILE' : t.k;
const usual = (a, b) => a === b ? a : [T.double, T.float, T.size_t, T.long].find(t => a === t || b === t) || T.int;

/* ---------- lexer ---------- */
const KW = new Set('int char double float void long unsigned signed short const static struct enum typedef if else while for do return break continue switch case default sizeof goto union'.split(' '));
const OPS = ['<<=', '>>=', '...', '::', '->', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^='];
const ESC = { n: 10, t: 9, '0': 0, '\\': 92, "'": 39, '"': 34, r: 13, a: 7, b: 8, f: 12, v: 11, '?': 63 };
const ZH = /[\u3000-\u303f\uff01-\uff5e\u4e00-\u9fff]/;
const enc = new TextEncoder();

function lex(src, cpp) {
  const toks = [], inc = new Set(), defs = new Map();
  let i = 0, line = 1;
  src = src.replace(/\r/g, '');
  const push = (t, v, extra) => toks.push(Object.assign({ t, v, line }, extra));
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') {
      const l0 = line; i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; }
      if (i >= src.length) throw new CErr('open_comment', l0);
      i += 2; continue;
    }
    if (c === '#') {
      let e = src.indexOf('\n', i); if (e < 0) e = src.length;
      const s = src.slice(i, e).replace(/\/\/.*$/, '').trim(); let m;
      if ((m = s.match(/^#\s*include\s*[<"]([\w./]+)[>"]$/))) {
        if (cpp && /^(iostream|iomanip|fstream)\.h$/.test(m[1])) throw new CErr('old_header', line, m[1], m[1].slice(0, -2));
        if (!HEADERS.has(m[1]) && !(cpp && CPPH[m[1]])) throw new CErr('bad_include', line, m[1]);
        inc.add(cpp && CPPH[m[1]] || m[1]);
      } else if ((m = s.match(/^#\s*define\s+([A-Za-z_]\w*)(?:\(([^)]*)\)\s*|\s+)(.+)$/))) {
        defs.set(m[1], { args: m[2] === undefined ? null : m[2].split(',').map(x => x.trim()).filter(Boolean), body: lex(m[3], cpp).raw.filter(t => t.t !== 'eof') });
      } else throw new CErr('bad_hash', line, s);
      i = e; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (/\w/.test(src[j] || '')) j++;
      const w = src.slice(i, j);
      if (/[^\x00-\x7f]/.test(src[j] || '') && /\p{L}/u.test(src[j])) throw new CErr(ZH.test(src[j]) ? 'fullwidth' : 'cyrillic', line, ZH.test(src[j]) ? src[j] : src.slice(i, j + 1));
      i = j;
      push(KW.has(w) ? 'kw' : 'id', w);
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      const m = src.slice(i).match(/^(0[xX][0-9a-fA-F]+|[0-9]*\.?[0-9]*(?:[eE][+-]?[0-9]+)?)([uUlLfF]*)/);
      const flt = !/^0x/i.test(m[1]) && /[.eE]/.test(m[1]);
      i += m[0].length;
      if (/[A-Za-z_]/.test(src[i] || '')) throw new CErr('bad_name', line, m[0] + src.slice(i).match(/^\w+/)[0]);
      const oct = !flt && /^0[0-7]+$/.test(m[1]);
      push('num', oct ? parseInt(m[1], 8) : Number(m[1]), { ty: flt ? T.double : /l/i.test(m[2]) || Number(m[1]) > 2147483647 ? T.long : T.int });
      continue;
    }
    if (c === '"' || c === "'") {
      const bytes = []; let j = i + 1;
      while (true) {
        if (j >= src.length || src[j] === '\n') throw new CErr(c === '"' ? 'open_string' : 'open_char', line);
        if (src[j] === c) break;
        if (src[j] === '\\') { const oc = src.slice(j + 1).match(/^(?:([0-7]{1,3})|x([0-9a-fA-F]{1,2}))/); if (oc) { bytes.push(parseInt(oc[1] || oc[2], oc[1] ? 8 : 16) & 255); j += 1 + oc[0].length; continue; } const e = ESC[src[j + 1]]; if (e === undefined) throw new CErr('bad_escape', line, '\\' + src[j + 1]); bytes.push(e); j += 2; }
        else { const ch = String.fromCodePoint(src.codePointAt(j)); bytes.push(...enc.encode(ch)); j += ch.length; }
      }
      i = j + 1;
      if (c === '"') push('str', bytes);
      else { if (bytes.length !== 1) throw new CErr('long_char', line); push('num', bytes[0], { ty: cpp ? T.char : T.int }); }
      continue;
    }
    if (/[“”„«»‘’]/.test(c)) throw new CErr('curly_quote', line);
    if (ZH.test(c)) throw new CErr('fullwidth', line, c);
    if (/[^\x00-\x7f]/.test(c)) throw new CErr('cyrillic', line, c);
    const op = OPS.find(o => src.startsWith(o, i)) || c;
    if (!/[-+*/%=<>!&|^~?:;,.(){}[\]]/.test(c)) throw new CErr('unexpected', line, c);
    push('op', op); i += op.length;
  }
  /* #define pastes words in, so what was pasted is looked at again */
  const paste = (list, hide, at) => {
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const t = list[i], d = t.t === 'id' && !hide.has(t.v) && defs.get(t.v), put = Object.assign({}, t, { line: at || t.line });
      if (!d || d.args && !(list[i + 1] && list[i + 1].v === '(')) { out.push(put); continue; }
      let body = d.body;
      if (d.args) {
        const given = [[]]; let deep = 1; i += 2;
        for (; i < list.length; i++) { const x = list[i]; if (x.t === 'op') { if (x.v === '(') deep++; else if (x.v === ')' && !--deep) break; else if (x.v === ',' && deep === 1) { given.push([]); continue; } } given[given.length - 1].push(x); }
        if (i >= list.length) throw new CErr('missing_paren', t.line);
        if (given.length !== d.args.length && !(d.args.length === 0 && !given[0].length)) throw new CErr('arg_count', t.line, t.v, d.args.length);
        body = body.flatMap(x => { const k = x.t === 'id' ? d.args.indexOf(x.v) : -1; return k < 0 ? [x] : paste(given[k], hide, put.line); });
      }
      out.push(...paste(body, new Set([...hide, t.v]), put.line));
    }
    return out;
  };
  const all = defs.size ? paste(toks, new Set()) : toks;
  all.push({ t: 'eof', v: '', line });
  return { toks: all, inc, raw: toks };
}

/* ---------- library list (name: [header, min args]) ---------- */
const LIB = {
  printf: ['stdio.h', 1], scanf: ['stdio.h', 1], puts: ['stdio.h', 1], putchar: ['stdio.h', 1], getchar: ['stdio.h', 0], fgets: ['stdio.h', 3],
  fopen: ['stdio.h', 2], fclose: ['stdio.h', 1], fprintf: ['stdio.h', 2], fputs: ['stdio.h', 2],
  strlen: ['string.h', 1], strcpy: ['string.h', 2], strcmp: ['string.h', 2], strcat: ['string.h', 2], strcspn: ['string.h', 2], strncpy: ['string.h', 3], strncat: ['string.h', 3],
  malloc: ['stdlib.h', 1], calloc: ['stdlib.h', 2], realloc: ['stdlib.h', 2], free: ['stdlib.h', 1], abs: ['stdlib.h', 1], exit: ['stdlib.h', 1],
  rand: ['stdlib.h', 0], srand: ['stdlib.h', 1], time: ['time.h', 1],
  sqrt: ['math.h', 1], pow: ['math.h', 2], fabs: ['math.h', 1], floor: ['math.h', 1], ceil: ['math.h', 1],
  toupper: ['ctype.h', 1], tolower: ['ctype.h', 1], isalpha: ['ctype.h', 1], isdigit: ['ctype.h', 1], isspace: ['ctype.h', 1], isupper: ['ctype.h', 1], islower: ['ctype.h', 1],
  setw: ['iomanip', 1], setprecision: ['iomanip', 1], setfill: ['iomanip', 1],
  'file.close': ['fstream', 1], 'file.is_open': ['fstream', 1], 'file.getline': ['fstream', 3],
  'cin.getline': ['iostream', 2], 'cin.get': ['iostream', 0], 'cin.ignore': ['iostream', 0]
};
/* C++ names for the same toolboxes, and the words that live in std */
const CPPH = { iostream: 'iostream', iomanip: 'iomanip', fstream: 'fstream', string: 'string', cstdio: 'stdio.h', cstdlib: 'stdlib.h', cstring: 'string.h', cmath: 'math.h', cctype: 'ctype.h', ctime: 'time.h', climits: 'limits.h' };
const cppName = h => Object.keys(CPPH).find(k => CPPH[k] === h) || h;
const STD = new Set(['cout', 'cin', 'endl', 'fixed', 'left', 'right', 'hex', 'oct', 'dec', 'boolalpha', 'noboolalpha']);
const HEADERS = new Set(['stdio.h', 'stdlib.h', 'string.h', 'math.h', 'ctype.h', 'time.h', 'stdbool.h', 'stddef.h', 'limits.h']);

/* ---------- parser ---------- */
const BIN = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']);

/* C++ unless the program itself says it is C, with a C header and nothing from C++ */
const isCpp = src => /^[ \t]*#[ \t]*include[ \t]*<(iostream|iomanip|fstream|string|c(stdio|stdlib|string|math|ctype|time|limits))(\.h)?>/m.test(src.replace(/<string\.h>/g, '')) || /\busing\s+namespace\b/.test(src) || !/^[ \t]*#[ \t]*include[ \t]*<\w+\.h>/m.test(src);

function parse(src, cpp = isCpp(src)) {
  const { toks, inc } = lex(src, cpp);
  let p = 0;
  const structs = new Map(), consts = new Map(), cvals = new Map(), warnings = [];
  const typedefs = [new Map([['size_t', T.size_t], ['FILE', T.file]])];
  if (cpp && inc.has('fstream')) { typedefs[0].set('ofstream', T.ofstream); typedefs[0].set('ifstream', T.ifstream); }
  if (cpp) { typedefs[0].set('bool', T.bool); consts.set('true', 1); consts.set('false', 0); }
  else if (inc.has('stdbool.h')) { typedefs[0].set('bool', T.int); consts.set('true', 1); consts.set('false', 0); }
  if (inc.has('limits.h')) { consts.set('INT_MAX', 2147483647); consts.set('INT_MIN', -2147483648); }
  const prog = { cpp, using: false, decls: [], fns: new Map(), sets: new Map(), statics: [], inc, consts, warnings };
  const cur = () => toks[p], peek = (n = 1) => toks[Math.min(p + n, toks.length - 1)], prevLine = () => (toks[p - 1] || toks[0]).line;
  const is = v => (cur().t === 'op' || cur().t === 'kw') && cur().v === v;
  const eat = v => is(v) ? toks[p++] : null;
  const show = t => t.t === 'eof' ? '' : t.t === 'str' ? '"…"' : String(t.v);
  function need(v) {
    if (is(v)) return toks[p++];
    if (v === ';') throw new CErr('missing_semi', prevLine());
    if (v === ')') throw new CErr('missing_paren', prevLine());
    if (v === '}') throw new CErr('missing_brace', prevLine());
    throw new CErr('expected', cur().t === 'eof' ? prevLine() : cur().line, v, show(cur()));
  }
  const ident = () => {
    if (cur().t === 'id') return toks[p++].v;
    if (cur().t === 'kw') throw new CErr('keyword_name', cur().line, cur().v);
    throw new CErr('expected_name', cur().line, show(cur()));
  };
  const typedefOf = n => { for (let i = typedefs.length - 1; i >= 0; i--) if (typedefs[i].has(n)) return typedefs[i].get(n); };
  const isType = (t = cur()) => (t.t === 'kw' && /^(int|char|double|float|void|long|unsigned|signed|short|const|static|struct|enum|union|typedef)$/.test(t.v)) || (t.t === 'id' && !!typedefOf(t.v));

  function baseType() {
    let ty = null, isConst = false, isStatic = false; const line = cur().line;
    while (true) {
      if (eat('const')) { isConst = true; continue; }
      if (eat('static')) { isStatic = true; continue; }
      if (is('union') || is('unsigned') || is('short')) throw new CErr('unsupported', cur().line, cur().v);
      if (eat('signed')) { ty = ty || T.int; continue; }
      if (ty == null) {
        if (is('struct')) { p++; ty = structType(); continue; }
        if (is('enum')) { p++; ty = enumType(); continue; }
        if (cur().t === 'id' && typedefOf(cur().v)) { ty = typedefOf(toks[p++].v); continue; }
      }
      if (cur().t === 'kw' && /^(int|char|double|float|void|long)$/.test(cur().v)) {
        const w = toks[p++].v;
        if (ty === T.long && (w === 'long' || w === 'int')) continue;
        if (ty) throw new CErr('two_types', line, tname(ty), w);
        ty = T[w]; continue;
      }
      break;
    }
    if (!ty) throw new CErr('expected_type', cur().line, show(cur()));
    return { ty, isConst, isStatic };
  }
  function structType() {
    const name = cur().t === 'id' ? toks[p++].v : '(' + p + ')';
    let s = structs.get(name);
    if (!s) { s = { k: 'struct', name, fields: null, size: 0, align: 1 }; structs.set(name, s); }
    if (eat('{')) {
      if (cpp) { s.alias = name; typedefs[typedefs.length - 1].set(name, s); }
      const fields = []; let off = 0, al = 1;
      while (!is('}')) {
        if (cur().t === 'eof') need('}');
        const { ty } = baseType();
        do {
          const d = declarator(ty);
          if (d.ty.k === 'struct' && !d.ty.fields) throw new CErr('struct_unknown', cur().line, d.ty.name);
          const a = align(d.ty); off = up(off, a); fields.push({ name: d.name, ty: d.ty, off }); off += d.ty.size; al = Math.max(al, a);
        } while (eat(','));
        need(';');
      }
      need('}'); s.fields = fields; s.align = al; s.size = up(off, al);
    }
    return s;
  }
  function enumType() {
    if (cur().t === 'id') p++;
    if (eat('{')) { let v = 0; while (!is('}')) { const n = ident(); if (eat('=')) v = constExpr(); consts.set(n, v++); if (!eat(',')) break; } need('}'); }
    return T.int;
  }
  function constExpr() { const e = ternary(); return fold(e); }
  function fold(e) {
    if (e.k === 'num') return e.v;
    if (e.k === 'id' && consts.has(e.name)) return consts.get(e.name);
    if (e.k === 'id' && cvals.has(e.name)) return cvals.get(e.name);
    if (e.k === 'un' && e.op === '-') return -fold(e.e);
    if (e.k === 'sizeof' && e.ty) return e.ty.size;
    if (e.k === 'bin') { const a = fold(e.a), b = fold(e.b); switch (e.op) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return Math.trunc(a / b); } }
    throw new CErr('need_const', e.line);
  }
  function declarator(ty, abstract) {
    while (eat('*')) { ty = ptr(ty); while (eat('const')); }
    const ref = cpp && !!eat('&');
    if (is('(')) throw new CErr('unsupported', cur().line, 'function pointer');
    const line = cur().line, name = abstract && cur().t !== 'id' ? null : ident(), dims = [];
    while (eat('[')) { if (eat(']')) dims.push(null); else { const n = constExpr(); if (!(n > 0)) throw new CErr('need_const', line); dims.push(n); need(']'); } }
    for (let i = dims.length - 1; i >= 0; i--) ty = arr(ty, dims[i]);
    return { name, ty, line, ref };
  }
  function initializer() {
    if (is('{')) {
      const line = toks[p++].line, items = [];
      while (!is('}')) { let field = null; if (is('.')) { p++; field = ident(); need('='); } items.push({ field, e: initializer() }); if (!eat(',')) break; }
      need('}'); return { k: 'list', items, line };
    }
    return assign();
  }
  /* int a[2][3] = { 1, 2, 3, 4, 5, 6 } without inner brackets */
  const nested = ty => ty.k === 'arr' || ty.k === 'struct';
  function take(ty, items) {
    if (!nested(ty) || items[0].e.k === 'list' || items[0].e.k === 'str' && ty.k === 'arr' && ty.of.k === 'char') return items.shift();
    const kinds = ty.k === 'arr' ? Array(ty.n).fill(ty.of) : ty.fields.map(f => f.ty), got = [], line = items[0].e.line;
    for (const k of kinds) { if (!items.length) break; got.push(take(k, items)); }
    return { field: null, e: { k: 'list', items: got, line } };
  }
  function group(ty, init) {
    if (!init || init.k !== 'list' || ty.k !== 'arr' || !nested(ty.of) || init.items.every(x => x.e.k === 'list' || x.e.k === 'str')) return;
    const rest = init.items.slice(), out = []; while (rest.length) out.push(take(ty.of, rest)); init.items = out;
  }
  function varDecl(base, first, top) {
    const out = [], mk = d => {
      if (d.ty.k === 'void') throw new CErr('void_var', d.line, d.name);
      if (d.ty.k === 'struct' && !d.ty.fields) throw new CErr('struct_unknown', d.line, d.ty.name);
      let init = null; if (eat('=')) init = initializer(); else if (cpp && is('(')) { p++; init = expr(); need(')'); }
      if (d.ref) { if (!init) throw new CErr('ref_init', d.line, d.name); out.push({ name: d.name, ty: d.ty, init, ref: true, isConst: base.isConst, line: d.line }); return; }
      group(d.ty, init);
      if (cpp && base.isConst && isInt(d.ty) && init) { try { cvals.set(d.name, fold(init)); } catch (_) { cvals.delete(d.name); } }
      if (d.ty.k === 'arr' && d.ty.n == null) {
        if (!init) throw new CErr('array_size', d.line, d.name);
        d.ty = arr(d.ty.of, init.k === 'str' ? init.v.length + 1 : init.items.length);
      }
      if (init && init.k === 'list' && d.ty.k === 'arr' && init.items.length > d.ty.n) throw new CErr('too_many_items', d.line, d.name);
      if (init && init.k === 'str' && d.ty.k === 'arr' && init.v.length > d.ty.n) throw new CErr('string_too_long', d.line, d.name);
      out.push({ name: d.name, ty: d.ty, init, isConst: base.isConst && d.ty.k !== 'ptr', line: d.line });
      if (base.isStatic && !top) { const v = out[out.length - 1]; v.isStatic = true; prog.statics.push(v); }
    };
    mk(first); while (eat(',')) mk(declarator(base.ty));
    need(';'); return { k: 'decl', vars: out, line: first.line, top };
  }
  /* expressions */
  function expr() { let e = assign(); while (is(',')) { const line = toks[p++].line; e = { k: 'comma', a: e, b: assign(), line }; } return e; }
  function assign() {
    const l = ternary();
    if (cur().t === 'op' && ASSIGN.has(cur().v)) {
      const o = toks[p++]; if (!['id', 'idx', 'mem', 'deref'].includes(l.k) && !(cpp && (l.k === 'assign' || l.k === 'inc' && l.pre))) throw new CErr('not_lvalue', o.line);
      return { k: 'assign', op: o.v, l, r: assign(), line: o.line };
    }
    return l;
  }
  function ternary() {
    const c = binary(0);
    if (is('?')) { const line = toks[p++].line, a = expr(); need(':'); return { k: 'cond', c, a, b: ternary(), line }; }
    return c;
  }
  function binary(l) {
    if (l === BIN.length) return unary();
    let a = binary(l + 1);
    while (cur().t === 'op' && BIN[l].includes(cur().v)) { const o = toks[p++]; a = { k: l < 2 ? 'logic' : 'bin', op: o.v, a, b: binary(l + 1), line: o.line }; }
    return a;
  }
  function unary() {
    const t = cur(), line = t.line;
    if (t.t === 'op') {
      if (t.v === '++' || t.v === '--') { p++; return { k: 'inc', op: t.v, e: unary(), pre: true, line }; }
      if (t.v === '&') { p++; return { k: 'addr', e: unary(), line }; }
      if (t.v === '*') { p++; return { k: 'deref', e: unary(), line }; }
      if ('+-!~'.includes(t.v)) { p++; return { k: 'un', op: t.v, e: unary(), line }; }
      if (t.v === '(' && isType(peek())) { p++; const { ty } = baseType(); const d = declarator(ty, true); need(')'); return { k: 'cast', ty: d.ty, e: unary(), line }; }
    }
    if (is('sizeof')) {
      p++;
      if (is('(') && isType(peek())) { p++; const { ty } = baseType(); const d = declarator(ty, true); need(')'); return { k: 'sizeof', ty: d.ty, line }; }
      return { k: 'sizeof', e: unary(), line };
    }
    return postfix();
  }
  function postfix() {
    let e = primary();
    while (cur().t === 'op') {
      const line = cur().line;
      if (eat('[')) { const i = expr(); need(']'); e = { k: 'idx', a: e, i, line }; }
      else if (eat('.')) e = { k: 'mem', e, name: ident(), line };
      else if (eat('->')) e = { k: 'mem', e: { k: 'deref', e, line }, name: ident(), arrow: true, line };
      else if (is('++') || is('--')) e = { k: 'inc', op: toks[p++].v, e, pre: false, line };
      else if (is('(')) {
        if (cpp && e.k === 'mem' && e.e.k === 'id' && e.e.name === 'cin' && LIB['cin.' + e.name]) e = { k: 'id', name: 'cin.' + e.name, std: e.e.std };
        let self = null; if (cpp && e.k === 'mem' && e.e.k === 'id' && LIB['file.' + e.name]) { self = e.e; e = { k: 'id', name: 'file.' + e.name }; }
        if (e.k !== 'id') throw new CErr('unsupported', line, cpp && e.k === 'mem' ? '.' + e.name + '()' : 'function pointer');
        p++; const args = self ? [self] : []; if (!is(')')) do { args.push(assign()); } while (eat(','));
        need(')'); e = { k: 'call', name: e.name, args, line, std: e.std };
      } else break;
    }
    return e;
  }
  function primary() {
    const t = cur();
    if (t.t === 'num') { p++; return { k: 'num', v: t.v, ty: t.ty, line: t.line }; }
    if (t.t === 'str') { p++; let v = t.v.slice(); while (cur().t === 'str') v = v.concat(toks[p++].v); return { k: 'str', v, line: t.line }; }
    if (cpp) {
      if (t.t === 'id' && t.v === 'std' && peek().v === '::') { p += 2; return { k: 'id', name: ident(), std: true, line: t.line }; }
      if (eat('::')) return { k: 'id', name: ident(), global: true, line: t.line };
      if (t.t === 'id' && t.v === 'static_cast' && peek().v === '<') { p += 2; const b = baseType(), d = declarator(b.ty, true); need('>'); need('('); const e = expr(); need(')'); return { k: 'cast', ty: d.ty, e, line: t.line }; }
      if (peek().v === '(' && (t.t === 'kw' && /^(int|char|double|float|long)$/.test(t.v) || t.t === 'id' && t.v === 'bool')) { const b = baseType(); need('('); const e = expr(); need(')'); return { k: 'cast', ty: b.ty, e, line: t.line }; }
      if (t.t === 'id' && t.v === 'new' && isType(peek())) {
        p++; let ty = baseType().ty, i = null, e = null; while (eat('*')) ty = ptr(ty); if (ty.k === 'struct' && !ty.fields) throw new CErr('struct_unknown', t.line, ty.name);
        if (eat('[')) { i = expr(); need(']'); } else if (eat('(')) { if (!is(')')) e = expr(); need(')'); } return { k: 'new', ty, i, e, line: t.line };
      }
      if (t.t === 'id' && t.v === 'delete') { p++; const many = !!eat('['); if (many) need(']'); return { k: 'del', many, e: unary(), line: t.line }; }
      if (t.t === 'id' && /^(new|class|string|vector|try|throw)$/.test(t.v) && !/^[=;,)[]/.test(peek().v)) throw new CErr('unsupported', t.line, t.v);
    }
    if (t.t === 'id') { p++; return { k: 'id', name: t.v, line: t.line }; }
    if (eat('(')) { const e = expr(); need(')'); return e; }
    if (t.t === 'op' && (t.v === ';' || t.v === ')' || t.v === '}')) throw new CErr('expected_value', t.v === '}' ? prevLine() : t.line, t.v);
    if (t.t === 'eof') throw new CErr('missing_brace', prevLine());
    throw new CErr('unexpected', t.line, show(t));
  }
  /* functions: C++ may have several with one name, told apart by their parameters */
  function params() {
    need('('); const out = []; if (is('void') && peek().v === ')') p++;
    if (!is(')')) do { const b = baseType(), q = declarator(b.ty, true); if (q.ty.k === 'arr') q.ty = ptr(q.ty.of); q.isConst = b.isConst && q.ty.k !== 'ptr'; if (cpp && eat('=')) q.def = assign(); out.push(q); } while (eat(','));
    need(')'); return out;
  }
  function addFn(d, ps) {
    const sig = ps.map(q => tname(q.ty) + (q.ref ? '&' : '')).join(), set = prog.sets.get(d.name) || []; prog.sets.set(d.name, set);
    let fn = set.find(f => !cpp || f.sig === sig);
    if (!fn) { fn = { name: d.name, ret: d.ty, params: ps, sig, line: d.line, body: null }; set.push(fn); }
    else { ps.forEach((q, i) => { if (!q.def && fn.params[i] && fn.params[i].def) q.def = fn.params[i].def; }); if (!fn.body) Object.assign(fn, { ret: d.ty, params: ps, line: d.line }); }
    return fn;
  }
  function using() { p++; if (!(cur().t === 'id' && cur().v === 'namespace')) throw new CErr('unsupported', cur().line, 'using ' + show(cur())); p++; const n = ident(); if (n !== 'std') throw new CErr('undeclared', prevLine(), n); need(';'); prog.using = true; }
  /* statements */
  const condWarn = c => { if (c && c.k === 'assign' && c.op === '=') warnings.push({ code: 'assign_in_cond', line: c.line }); };
  function block() {
    const line = need('{').line, body = []; typedefs.push(new Map());
    while (!is('}')) { if (cur().t === 'eof') throw new CErr('missing_brace', prevLine()); body.push(stmt(true)); }
    typedefs.pop(); const end = toks[p++].line; return { k: 'block', body, line, end };
  }
  function stmt(inBlock) {
    const t = cur(), line = t.line;
    if (is('{')) return block();
    if (eat(';')) return { k: 'empty', line };
    if (is('typedef')) { typedefDecl(); return { k: 'empty', line }; }
    if (cpp && t.t === 'id' && t.v === 'using') { using(); return { k: 'empty', line }; }
    if (cpp && t.t === 'id' && t.v === 'string' && peek().t === 'id') throw new CErr('unsupported', line, 'string');
    if (cpp && t.t === 'id' && /^[io]fstream$/.test(t.v) && !inc.has('fstream')) throw new CErr('no_include', line, t.v, 'fstream');
    if (isType() && !(cpp && peek().v === '(')) {
      const base = baseType();
      if (eat(';')) return { k: 'empty', line };
      const d = declarator(base.ty);
      if (is('(') && (!cpp || isType(peek()) || peek().v === ')')) { const ps = params(); if (is('{')) throw new CErr('nested_fn', d.line, d.name); need(';'); return { k: 'empty', line, fn: addFn(d, ps) }; }
      if (!inBlock) throw new CErr('need_braces', line);
      return varDecl(base, d);
    }
    if (eat('if')) {
      need('('); const c = expr(); need(')'); condWarn(c);
      if (is(';')) warnings.push({ code: 'semi_after', line, a: 'if' });
      const a = stmt(); return { k: 'if', c, a, b: eat('else') ? stmt() : null, line };
    }
    if (is('else')) throw new CErr('lonely_else', line);
    if (eat('while')) { need('('); const c = expr(); need(')'); condWarn(c); if (is(';')) warnings.push({ code: 'semi_after', line, a: 'while' }); return { k: 'while', c, body: stmt(), line }; }
    if (eat('do')) { const body = stmt(); if (!eat('while')) throw new CErr('expected', cur().line, 'while', show(cur())); const l2 = prevLine(); need('('); const c = expr(); need(')'); need(';'); return { k: 'do', c, body, line, l2 }; }
    if (eat('for')) {
      need('('); let init = null, c = null, inc = null; typedefs.push(new Map());
      if (isType()) { const b = baseType(); init = varDecl(b, declarator(b.ty)); } else if (!eat(';')) { init = { k: 'expr', e: expr(), line }; need(';'); }
      if (!eat(';')) { c = expr(); need(';'); } if (!is(')')) inc = expr(); need(')');
      if (is(';')) warnings.push({ code: 'semi_after', line, a: 'for' });
      const body = stmt(); typedefs.pop(); return { k: 'for', init, c, inc, body, line };
    }
    if (eat('switch')) {
      need('('); const c = expr(); need(')'); need('{'); const body = [];
      while (!is('}')) {
        if (cur().t === 'eof') throw new CErr('missing_brace', prevLine());
        if (is('case')) { const l = toks[p++].line, v = constExpr(); need(':'); body.push({ k: 'case', v, line: l }); }
        else if (is('default')) { const l = toks[p++].line; need(':'); body.push({ k: 'case', def: true, line: l }); }
        else body.push(stmt(true));
      }
      need('}'); return { k: 'switch', c, body, line };
    }
    if (eat('return')) { let e = null; if (!is(';')) e = expr(); need(';'); return { k: 'return', e, line }; }
    if (eat('break')) { need(';'); return { k: 'break', line }; }
    if (eat('continue')) { need(';'); return { k: 'continue', line }; }
    if (is('case') || is('default')) throw new CErr('lonely_case', line);
    if (is('goto')) throw new CErr('unsupported', line, 'goto');
    const e = expr(); need(';'); return { k: 'expr', e, line };
  }
  function typedefDecl() {
    need('typedef'); const { ty } = baseType(); const d = declarator(ty);
    if (d.ty.k === 'struct' && d.ty.name[0] === '(') d.ty.alias = d.name; else if (d.ty.k === 'struct') d.ty.alias = d.name;
    typedefs[typedefs.length - 1].set(d.name, d.ty); need(';');
  }
  /* top level */
  while (cur().t !== 'eof') {
    const line = cur().line;
    if (is('typedef')) { typedefDecl(); continue; }
    if (is('}')) throw new CErr('extra_brace', line);
    if (cpp && eat(';')) continue;
    if (cpp && cur().t === 'id' && cur().v === 'using') { using(); continue; }
    if (cpp && cur().t === 'id' && /^(string|class|template|namespace)$/.test(cur().v)) throw new CErr('unsupported', line, cur().v);
    if (!isType()) { if (cur().t === 'id' && peek().v === '(') throw new CErr('outside_fn', line, cur().v); throw new CErr('expected_type', line, show(cur())); }
    const base = baseType(); if (eat(';')) continue;
    const d = declarator(base.ty);
    if (is('(')) {
      const ps = params();
      if (is('{')) {
        const old = (prog.sets.get(d.name) || []).find(f => f.body && (!cpp || f.sig === ps.map(q => tname(q.ty) + (q.ref ? '&' : '')).join())); if (old) throw new CErr('redefined', d.line, d.name);
        if (d.name === 'main' && d.ty.k === 'void') { if (cpp) throw new CErr('void_main', d.line); warnings.push({ code: 'void_main', line: d.line }); }
        const fn = addFn(d, ps); fn.body = block(); prog.fns.set(d.name, fn); prog.decls.push(fn);
      } else { need(';'); prog.decls.push({ proto: true, fn: addFn(d, ps) }); }
    } else { const v = varDecl(base, d, true); prog.decls.push(v); }
  }
  if (!prog.fns.has('main')) throw new CErr('no_main', prevLine());
  check(prog);
  return prog;
}

/* names, headers and argument counts are checked before running, like a compiler does */
function check(prog) {
  const known = new Set(), scopes = [new Map()], cpp = prog.cpp, met = n => (prog.sets.get(n) || []).filter(f => known.has(f)), least = f => f.params.filter(q => !q.def).length;
  const inStd = e => { if (!prog.inc.has(LIB[e.name] ? LIB[e.name][0] : 'iostream')) throw new CErr('no_include', e.line, e.name, LIB[e.name] ? LIB[e.name][0] : 'iostream'); if (!prog.using && !e.std) throw new CErr('no_using', e.line, e.name.replace(/\..*/, '')); };
  const find = n => scopes.some(s => s.has(n)) || prog.consts.has(n) || n === 'NULL' || cpp && n === 'nullptr' || n === 'stdin' || n === 'stdout' || n === 'EOF';
  const add = (n, line) => { const s = scopes[scopes.length - 1]; if (s.has(n)) throw new CErr('redefined', line, n); s.set(n, 1); };
  const ex = e => {
    if (!e) return;
    switch (e.k) {
      case 'id':
        if (find(e.name)) { if (e.name === 'NULL' && !cpp && !['stdio.h', 'stdlib.h', 'string.h', 'stddef.h'].some(h => prog.inc.has(h))) throw new CErr('no_include', e.line, 'NULL', 'stddef.h'); return; }
        if (cpp && STD.has(e.name)) return inStd(e);
        if (met(e.name).length || LIB[e.name]) throw new CErr('fn_no_call', e.line, e.name);
        if (['true', 'false'].includes(e.name)) throw new CErr('no_include', e.line, e.name, 'stdbool.h');
        throw new CErr('undeclared', e.line, e.name);
      case 'call':
        if (met(e.name).length) { const fs = met(e.name); if (!fs.some(f => e.args.length <= f.params.length && e.args.length >= least(f))) throw new CErr('arg_count', e.line, e.name, fs[0].params.length); }
        else if (cpp && LIB[e.name] && /^(iostream|iomanip)$/.test(LIB[e.name][0])) { inStd(e); if (e.args.length < LIB[e.name][1]) throw new CErr('arg_count', e.line, e.name, LIB[e.name][1]); }
        else if (cpp && e.name === 'abs' && prog.inc.has('math.h')) { /* also there */ }
        else if (LIB[e.name] && (cpp || !/^(iostream|iomanip)$/.test(LIB[e.name][0]))) { if (!prog.inc.has(LIB[e.name][0])) throw new CErr('no_include', e.line, e.name, LIB[e.name][0]); if (e.args.length < LIB[e.name][1]) throw new CErr('arg_count', e.line, e.name, LIB[e.name][1]); }
        else if (prog.fns.has(e.name)) throw new CErr('fn_later', e.line, e.name);
        else if (e.name === 'gets') throw new CErr('gets', e.line);
        else throw new CErr('unknown_fn', e.line, e.name);
        e.args.forEach(ex); return;
      case 'list': e.items.forEach(x => ex(x.e)); return;
      default: ['a', 'b', 'c', 'e', 'i', 'l', 'r'].forEach(k => e[k] && e[k].k && ex(e[k]));
    }
  };
  const st = s => {
    if (!s) return;
    switch (s.k) {
      case 'empty': if (s.fn) known.add(s.fn); return;
      case 'block': scopes.push(new Map()); s.body.forEach(st); scopes.pop(); return;
      case 'decl': s.vars.forEach(v => { add(v.name, v.line); ex(v.init); }); return;
      case 'expr': case 'return': ex(s.e); return;
      case 'if': ex(s.c); st(s.a); st(s.b); return;
      case 'while': case 'do': ex(s.c); st(s.body); return;
      case 'for': scopes.push(new Map()); st(s.init); ex(s.c); ex(s.inc); st(s.body); scopes.pop(); return;
      case 'switch': ex(s.c); scopes.push(new Map()); s.body.forEach(st); scopes.pop(); return;
    }
  };
  for (const d of prog.decls) {
    if (d.k === 'decl') { st(d); continue; }
    known.add(d.proto ? d.fn : d); if (d.proto) continue;
    scopes.push(new Map()); d.params.forEach(q => { if (q.def) ex(q.def); if (!q.name) throw new CErr('expected_name', d.line, ')'); add(q.name, d.line); });
    d.body.body.forEach(st); scopes.pop();
  }
}

/* ---------- machine ---------- */
const STACK = 1000, CONSTS = 20000, SIZE = 1 << 16;
const BRK = { s: 'break' }, CNT = { s: 'continue' };

class VM {
  constructor(src, opt = {}) {
    try { this.prog = parse(src, opt.cpp || undefined); } catch (e) { if (e instanceof CErr) e.cpp = !!opt.cpp || isCpp(src); throw e; }
    this.cpp = this.prog.cpp; this.warnings = this.prog.warnings; this.HEAP = this.cpp ? 16000 : 5000; this.stat = new Map(); this.bad = 0; this.fmt = { w: 0, p: 6, fixed: false, fill: 32, left: false, base: 10, words: false };
    this.buf = new Uint8Array(SIZE); this.dv = new DataView(this.buf.buffer); this.ini = new Uint8Array(SIZE);
    this.sp = STACK; this.hp = this.HEAP; this.cp = CONSTS; this.heap = []; this.frames = []; this.strs = new Map();
    this.globals = { fn: null, scopes: [new Map()] }; this.outBytes = []; this.touched = []; this.steps = 0; this.line = 1;
    this.stdin = []; this.eof = false; this.files = opt.files || {}; this.handles = new Map();
    this.max = opt.maxSteps || (this.cpp ? 1500000 : 200000); this.seed = 1; this.done = false; this.exitCode = null;
    this.gen = this.main();
  }
  /* driver API */
  next() {            // run to the next step. Returns 'step' | 'input' | 'done'
    if (this.done) return 'done';
    this.touched = [];
    let r; try { r = this.gen.next(); } catch (e) { if (e instanceof CErr) e.cpp = this.cpp; throw e; }
    if (r.done) { this.done = true; return 'done'; }
    return r.value;
  }
  feed(text) { this.stdin.push(...enc.encode(text)); }
  close() { this.eof = true; }
  out() { return new TextDecoder().decode(new Uint8Array(this.outBytes)); }
  leaks() { return this.heap.filter(h => h.live).reduce((a, h) => a + h.size, 0); }

  * main() {
    for (const d of this.prog.decls) if (d.k === 'decl') yield* this.decl(d, this.globals, true);
    if (this.prog.statics.length) this.globals.scopes.push(new Map());
    for (const v of this.prog.statics) { const addr = this.alloc(v.ty), slot = { name: v.name, ty: v.ty, addr, isConst: v.isConst, stat: true }; this.stat.set(v, slot); this.globals.scopes[1].set(v.name + this.stat.size, slot); this.buf.fill(0, addr, addr + v.ty.size); this.ini.fill(1, addr, addr + v.ty.size); if (v.init) yield* this.initList(addr, v.ty, v.init, v.line); }
    this.sp = up(this.sp, 8);
    let r;
    try { r = yield* this.invoke(this.prog.fns.get('main'), [], 0); } catch (e) { if (e && e.exit !== undefined) r = { v: e.exit }; else throw e; }
    this.exitCode = r && r.v !== undefined ? r.v : 0;
  }
  * tick(line) { this.line = line; if (++this.steps > this.max) throw new CErr('endless', line); yield 'step'; }

  /* memory */
  region(addr, n, line, write) {
    if (addr === 0) throw new CErr('null_deref', line);
    if (addr >= this.HEAP && addr < CONSTS) {
      const h = this.heap.find(h => addr >= h.addr && addr < h.addr + h.size);
      if (!h) throw new CErr('out_of_bounds', line); if (!h.live) throw new CErr('use_after_free', line);
      if (addr + n > h.addr + h.size) throw new CErr('out_of_bounds', line); return;
    }
    if (addr >= CONSTS && addr + n <= this.cp) { if (write) throw new CErr('write_literal', line); return; }
    for (const f of [this.globals, ...this.frames]) for (const s of f.scopes) for (const v of s.values()) if (addr >= v.addr && addr + n <= v.addr + v.ty.size) return;
    if (addr >= STACK && addr < this.HEAP && addr >= this.sp) throw new CErr('gone_var', line);
    throw new CErr('out_of_bounds', line);
  }
  load(addr, ty, line) {
    if (ty.k === 'arr') return { ty: ptr(ty.of), v: addr };
    this.region(addr, ty.size, line);
    this.touched.push({ addr, size: ty.size, mode: 'read' });
    if (ty.k === 'struct') return { ty, bytes: this.buf.slice(addr, addr + ty.size), ini: this.ini.slice(addr, addr + ty.size) };
    for (let i = 0; i < ty.size; i++) if (!this.ini[addr + i]) throw new CErr('uninit', line);
    return { ty, v: this.raw(addr, ty) };
  }
  raw(a, ty) {
    switch (ty.k) {
      case 'char': case 'bool': return this.dv.getInt8(a); case 'int': return this.dv.getInt32(a, true);
      case 'float': return this.dv.getFloat32(a, true); case 'double': return this.dv.getFloat64(a, true);
      default: return Number(this.dv.getBigInt64(a, true));
    }
  }
  store(addr, ty, val, line, how) {
    this.region(addr, ty.size, line, how !== 'init');
    this.touched.push({ addr, size: ty.size, mode: 'write' });
    if (ty.k === 'struct') { if (!val.bytes || val.ty !== ty) throw new CErr('type', line, tname(ty), tname(val.ty)); this.buf.set(val.bytes, addr); this.ini.set(val.ini, addr); return val; }
    const c = this.conv(val, ty, line); this.poke(addr, ty, c.v); return c;
  }
  poke(a, ty, v) {
    switch (ty.k) {
      case 'char': case 'bool': this.dv.setInt8(a, v); break; case 'int': this.dv.setInt32(a, v, true); break;
      case 'float': this.dv.setFloat32(a, v, true); break; case 'double': this.dv.setFloat64(a, v, true); break;
      default: this.dv.setBigInt64(a, BigInt(v), true);
    }
    this.ini.fill(1, a, a + ty.size);
  }
  conv(x, ty, line, cast) {
    if (x.ty === ty) return x;
    if (x.ty.k === 'void') throw new CErr('void_value', line);
    if (x.ty.k === 'struct' || ty.k === 'struct') throw new CErr('type', line, tname(ty), tname(x.ty));
    if (ty.k === 'void') return { ty, v: 0 };
    if (ty.k === 'ptr') {
      if (x.ty.k === 'ptr') { const a = x.ty.to, b = ty.to; if (!cast && a.k !== 'void' && b.k !== 'void' && tname(a) !== tname(b)) throw new CErr('type', line, tname(ty), tname(x.ty)); return { ty, v: x.v }; }
      if (x.v === 0 && isInt(x.ty)) return { ty, v: 0 };
      if (cast && isInt(x.ty)) return { ty, v: x.v };
      throw new CErr('type', line, tname(ty), tname(x.ty));
    }
    if (ty === T.bool) return { ty, v: +(x.v !== 0) };
    if (x.ty.k === 'ptr') { if (cast && isInt(ty)) return { ty, v: x.v }; throw new CErr('type', line, tname(ty), tname(x.ty)); }
    let v = x.v;
    if (isInt(ty)) {
      if (isFlt(x.ty)) { v = Math.trunc(v); if (v === 0) v = 0; if (!Number.isFinite(v) || (ty.k === 'int' && (v > 2147483647 || v < -2147483648))) throw new CErr('overflow', line); }
      if (ty.k === 'char') v = (v << 24) >> 24; else if (ty.k === 'int') v = Number(BigInt.asIntN(32, BigInt(v))); else if (ty.k === 'size_t' && v < 0) v = v + 18446744073709551616;
    } else if (ty.k === 'float') v = Math.fround(v);
    return { ty, v };
  }
  int(v, line) { if (v > 2147483647 || v < -2147483648) throw new CErr('overflow', line); return { ty: T.int, v: v === 0 ? 0 : v }; }
  literal(bytes) {
    const key = bytes.join(); if (this.strs.has(key)) return this.strs.get(key);
    const a = this.cp; this.buf.set(bytes, a); this.buf[a + bytes.length] = 0; this.ini.fill(1, a, a + bytes.length + 1); this.cp += bytes.length + 1; this.strs.set(key, a); return a;
  }
  cstr(a, line) { const o = []; for (let i = a; ; i++) { this.region(i, 1, line); if (!this.ini[i]) throw new CErr('uninit', line); if (!this.buf[i]) return o; o.push(this.buf[i]); } }
  alloc(ty) { const a = up(this.sp, align(ty)); this.sp = a + ty.size; if (this.sp >= this.HEAP) throw new CErr('stack', this.line); this.ini.fill(0, a, this.sp); return a; }

  find(name, top) {
    if (top) return this.globals.scopes[0].get(name);
    const f = this.frames[this.frames.length - 1];
    if (f) for (let i = f.scopes.length - 1; i >= 0; i--) if (f.scopes[i].has(name)) return f.scopes[i].get(name);
    return this.globals.scopes[0].get(name);
  }
  * decl(d, frame, global) {
    for (const v of d.vars) {
      if (!global) yield* this.tick(v.line);
      if (v.isStatic) { frame.scopes[frame.scopes.length - 1].set(v.name, this.stat.get(v)); continue; }
      if (v.ref) { frame.scopes[frame.scopes.length - 1].set(v.name, yield* this.bind(v, v.init, v.line)); continue; }
      if (v.ty === T.ofstream || v.ty === T.ifstream) {
        const addr = this.alloc(v.ty), n = v.init ? new TextDecoder().decode(new Uint8Array(this.cstr(this.conv(yield* this.ev(v.init), ptr(T.char), v.line).v, v.line))) : null, w = v.ty === T.ofstream; let id = 0; frame.scopes[frame.scopes.length - 1].set(v.name, { name: v.name, ty: v.ty, addr });
        if (n !== null && (w || this.files[n])) { if (w) this.files[n] = []; id = 60000 + (this.nfile = (this.nfile || 0) + 1) * 8; this.handles.set(id, { data: this.files[n], pos: 0, bad: 0, fmt: { w: 0, p: 6, fixed: false, fill: 32, left: false, base: 10, words: false } }); }
        this.poke(addr, v.ty, id); continue;
      }
      const addr = this.alloc(v.ty), slot = { name: v.name, ty: v.ty, addr, isConst: v.isConst };
      frame.scopes[frame.scopes.length - 1].set(v.name, slot);
      let val = null; const isStr = v.init && v.init.k === 'str' && v.ty.k === 'arr';
      if (v.init && !isStr && v.init.k !== 'list') { if (v.ty.k === 'arr') throw new CErr('array_assign', v.line, v.name); val = yield* this.ev(v.init); }
      if (global) { this.buf.fill(0, addr, addr + v.ty.size); this.ini.fill(1, addr, addr + v.ty.size); }
      if (val) this.store(addr, v.ty, val, v.line, 'init'); else if (v.init) yield* this.initList(addr, v.ty, v.init, v.line);
    }
  }
  /* a reference is a second name for a den that already exists */
  * bind(v, e, line) {
    const place = ['id', 'idx', 'mem', 'deref'].includes(e.k), l = place ? yield* this.lv(e) : null;
    if (l && tname(l.ty) === tname(v.ty)) { if (l.isConst && !v.isConst) throw new CErr('const_write', line, e.name || v.name); return { name: v.name, ty: v.ty, addr: l.addr, isConst: v.isConst, ref: true }; }
    if (!v.isConst) throw l ? new CErr('type', line, tname(v.ty) + ' &', tname(l.ty)) : new CErr('ref_value', line, v.name || '');
    const x = yield* this.ev(e), addr = this.alloc(v.ty); this.globals.scopes[0].set('(kept ' + addr + ')', { name: '', ty: v.ty, addr, hidden: true }); this.store(addr, v.ty, x, line, 'init'); return { name: v.name, ty: v.ty, addr, isConst: true };
  }
  * initList(addr, ty, e, line) {
    if (e.k === 'str' && ty.k === 'arr' && ty.of.k === 'char') { this.buf.fill(0, addr, addr + ty.n); this.buf.set(e.v, addr); this.ini.fill(1, addr, addr + ty.n); this.touched.push({ addr, size: ty.n, mode: 'write' }); return; }
    if (e.k !== 'list') { this.store(addr, ty, yield* this.ev(e), line, 'init'); return; }
    if (ty.k !== 'arr' && ty.k !== 'struct') { if (e.items.length !== 1) throw new CErr('type', line, tname(ty), '{ }'); yield* this.initList(addr, ty, e.items[0].e, line); return; }
    this.buf.fill(0, addr, addr + ty.size); this.ini.fill(1, addr, addr + ty.size);
    let i = 0;
    for (const it of e.items) {
      if (ty.k === 'arr') { yield* this.initList(addr + i * ty.of.size, ty.of, it.e, line); i++; }
      else { if (it.field) { i = ty.fields.findIndex(f => f.name === it.field); if (i < 0) throw new CErr('no_field', line, it.field, tname(ty)); } const f = ty.fields[i]; if (!f) throw new CErr('too_many_items', line, tname(ty)); yield* this.initList(addr + f.off, f.ty, it.e, line); i++; }
    }
  }
  * invoke(fn, args, line) {
    if (!fn) throw new CErr('no_body', line);
    if (this.frames.length > (this.cpp ? 300 : 60)) throw new CErr('stack', line);
    const base = this.sp; this.sp = up(this.sp, 8);
    const f = { fn: fn.name, scopes: [new Map()], line };
    const vals = fn.params.map((q, i) => args[i].place ? null : q.ty.k === 'struct' ? args[i] : this.conv(args[i], q.ty, line));
    this.frames.push(f);
    fn.params.forEach((q, i) => { if (args[i].place) { f.scopes[0].set(q.name, Object.assign({ param: true }, args[i].place)); return; } const addr = this.alloc(q.ty); f.scopes[0].set(q.name, { name: q.name, ty: q.ty, addr, param: true, isConst: q.isConst }); this.store(addr, q.ty, vals[i], line, 'init'); });
    let r = null;
    for (const s of fn.body.body) { r = yield* this.st(s, f); if (r) break; }
    let ret = r && r.s === 'return' ? r.v : null;
    if (ret && fn.ret.k !== 'void' && ret.ty.k !== 'struct') ret = this.conv(ret, fn.ret, this.line);
    if (ret && fn.ret.k === 'void') throw new CErr('void_return', this.line, fn.name);
    if (this.frames.length === 1) this.last = this.snapshot(); /* keep the final picture of main */
    this.frames.pop(); this.sp = base; this.line = line || this.line;
    return ret || (fn.name === 'main' ? { ty: T.int, v: 0 } : { ty: fn.ret.k === 'void' ? T.void : { k: 'noret', name: fn.name }, v: 0 });
  }
  truth(x, line) { if (x.ty === T.ofstream || x.ty === T.ifstream) { const f = this.handles.get(x.v); return !!f && !f.bad; } if (x.ty.k === 'void' || x.ty.k === 'struct') throw new CErr('void_value', line); return x.v !== 0; }

  * st(s, f) {
    switch (s.k) {
      case 'empty': return null;
      case 'block': { f.scopes.push(new Map()); const sp = this.sp; let r = null; for (const x of s.body) { r = yield* this.st(x, f); if (r) break; } f.scopes.pop(); this.sp = sp; return r; }
      case 'decl': yield* this.decl(s, f); return null;
      case 'expr': yield* this.tick(s.line); yield* this.ev(s.e); return null;
      case 'if': yield* this.tick(s.line); if (this.truth(yield* this.ev(s.c), s.line)) return yield* this.st(s.a, f); return s.b ? yield* this.st(s.b, f) : null;
      case 'while': while (true) { yield* this.tick(s.line); if (!this.truth(yield* this.ev(s.c), s.line)) return null; const r = yield* this.st(s.body, f); if (r === BRK) return null; if (r && r !== CNT) return r; }
      case 'do': while (true) { const r = yield* this.st(s.body, f); if (r === BRK) return null; if (r && r !== CNT) return r; yield* this.tick(s.l2); if (!this.truth(yield* this.ev(s.c), s.l2)) return null; }
      case 'for': {
        f.scopes.push(new Map()); const sp = this.sp; let out = null;
        if (s.init) yield* this.st(s.init, f);
        while (true) {
          yield* this.tick(s.line);
          if (s.c && !this.truth(yield* this.ev(s.c), s.line)) break;
          const r = yield* this.st(s.body, f); if (r === BRK) break; if (r && r !== CNT) { out = r; break; }
          if (s.inc) { yield* this.tick(s.line); yield* this.ev(s.inc); }
        }
        f.scopes.pop(); this.sp = sp; return out;
      }
      case 'switch': {
        yield* this.tick(s.line); const v = (yield* this.ev(s.c)).v;
        let i = s.body.findIndex(x => x.k === 'case' && !x.def && x.v === v); if (i < 0) i = s.body.findIndex(x => x.def); if (i < 0) return null;
        f.scopes.push(new Map()); const sp = this.sp; let out = null;
        for (; i < s.body.length; i++) { if (s.body[i].k === 'case') continue; const r = yield* this.st(s.body[i], f); if (r === BRK) break; if (r) { out = r; break; } }
        f.scopes.pop(); this.sp = sp; return out;
      }
      case 'return': yield* this.tick(s.line); return { s: 'return', v: s.e ? yield* this.ev(s.e) : null };
      case 'break': yield* this.tick(s.line); return BRK;
      case 'continue': yield* this.tick(s.line); return CNT;
    }
  }
  /* the type of a place, worked out without touching memory (for sizeof) */
  typeOf(e) {
    if (e.k === 'id') { const v = this.find(e.name, e.global); return v && v.ty; }
    if (e.k === 'deref') { const t = this.typeOf(e.e); return t && (t.to || t.of); }
    if (e.k === 'idx') { const t = this.typeOf(e.a); return t && (t.to || t.of); }
    if (e.k === 'mem') { const t = this.typeOf(e.e); const f = t && t.fields && t.fields.find(f => f.name === e.name); return f && f.ty; }
    return null;
  }
  /* the type a calculation will have, without doing it. null: not sure */
  sty(e) {
    const flag = this.cpp ? T.bool : T.int, small = t => t && (t === T.char || t === T.bool) ? T.int : t, both = (a, b) => a && b && isNum(a) && isNum(b) ? usual(a, b) : null;
    switch (e.k) {
      case 'num': case 'cast': return e.ty; case 'new': return ptr(e.ty); case 'str': return ptr(T.char); case 'sizeof': return T.size_t;
      case 'id': if (!this.find(e.name, e.global) && this.prog.consts.has(e.name)) return /^(true|false)$/.test(e.name) ? flag : T.int; /* falls through */
      case 'idx': case 'mem': case 'deref': return this.typeOf(e) || null;
      case 'logic': return flag; case 'un': return e.op === '!' ? flag : small(this.sty(e.e));
      case 'bin': if (/^([<>]=?|[=!]=)$/.test(e.op)) return flag; { const a = small(this.sty(e.a)), b = small(this.sty(e.b)); return both(a, b); }
      case 'cond': { const a = this.sty(e.a), b = this.sty(e.b); return a === b ? a : both(a, b); }
      case 'assign': return this.sty(e.l); case 'inc': return this.sty(e.e); case 'comma': return this.sty(e.b);
      case 'call': { const f = this.prog.sets.get(e.name); if (f) return f.length === 1 ? f[0].ret : this.pick(f, e.args, e.line).ret; return ['math.h'].includes((LIB[e.name] || [])[0]) ? T.double : (LIB[e.name] || [])[0] === 'ctype.h' ? T.int : null; }
    }
    return null;
  }
  /* which of several functions with one name fits these values best */
  pick(set, args, line) {
    if (set.length === 1) return set[0];
    const ts = args.map(a => { const t = this.sty(a); return t && t.k === 'arr' ? ptr(t.of) : t || T.int; }), cost = (q, t, a) => {
      const same = tname(q.ty) === tname(t); if (q.ref && !q.isConst) return same && ['id', 'idx', 'mem', 'deref'].includes(a.k) ? 0 : Infinity;
      if (same) return 0; if (!isNum(q.ty) || !isNum(t)) return Infinity; return q.ty === T.int && (t === T.char || t === T.bool) || q.ty === T.double && t === T.float ? 1 : 2; };
    const r = set.filter(f => args.length <= f.params.length && f.params.slice(args.length).every(q => q.def)).map(f => [ts.reduce((n, t, i) => n + cost(f.params[i], t, args[i]), 0), f]).filter(x => x[0] < Infinity).sort((a, b) => a[0] - b[0]);
    if (!r.length) throw new CErr('no_match', line, set[0].name); if (r.length > 1 && r[0][0] === r[1][0]) throw new CErr('ambiguous', line, set[0].name); return r[0][1];
  }
  /* where a value lives */
  * lv(e) {
    switch (e.k) {
      case 'assign': case 'inc': yield* this.ev(e); return yield* this.lv(e.l || e.e);
      case 'id': { const v = this.find(e.name, e.global); if (!v) throw new CErr('not_lvalue', e.line); return v; }
      case 'deref': { const x = yield* this.ev(e.e); if (x.ty.k !== 'ptr') throw new CErr('not_pointer', e.line); if (x.ty.to.k === 'void') throw new CErr('void_deref', e.line); return { ty: x.ty.to, addr: x.v }; }
      case 'idx': {
        let base, n = null;
        if (['id', 'idx', 'mem', 'deref'].includes(e.a.k)) { const l = yield* this.lv(e.a); if (l.ty.k === 'arr') { base = { ty: ptr(l.ty.of), v: l.addr }; n = l.ty.n; } else base = this.load(l.addr, l.ty, e.line); }
        else base = yield* this.ev(e.a);
        const i = yield* this.ev(e.i);
        if (base.ty.k !== 'ptr') throw new CErr('not_array', e.line); if (!isInt(i.ty)) throw new CErr('index_type', e.line);
        if (n != null && (i.v < 0 || i.v >= n)) throw new CErr('index_range', e.line, i.v, n);
        return { ty: base.ty.to, addr: this.move(base.v, i.v * base.ty.to.size, e.line) };
      }
      case 'mem': {
        const l = e.e.k === 'call' ? null : yield* this.lv(e.e);
        if (!l) throw new CErr('unsupported', e.line, 'f().x');
        if (l.ty.k !== 'struct') throw new CErr(l.ty.k === 'ptr' ? 'use_arrow' : 'not_struct', e.line);
        const f = l.ty.fields.find(f => f.name === e.name); if (!f) throw new CErr('no_field', e.line, e.name, tname(l.ty));
        return { ty: f.ty, addr: l.addr + f.off, isConst: l.isConst };
      }
    }
    throw new CErr('not_lvalue', e.line);
  }
  /* moving a pointer: it may point at most one step past the end of its own object */
  move(p, d, line) {
    const q = p + d; if (!d || !p) return q; let known = false;
    const spans = [[CONSTS, this.cp], ...this.heap.map(h => [h.addr, h.addr + h.size])];
    for (const f of [this.globals, ...this.frames]) for (const s of f.scopes) for (const v of s.values()) spans.push([v.addr, v.addr + v.ty.size]);
    for (const [a, b] of spans) if (p >= a && p <= b) { known = true; if (q >= a && q <= b) return q; }
    if (known) throw new CErr('out_of_bounds', line); return q;
  }
  arith(op, a, b, line) {
    if (/stream|manip/.test(a.ty.k + b.ty.k)) throw new CErr(/stream/.test(a.ty.k) ? 'cout_paren' : 'type', line, op, a.ty.k);
    if (a.ty.k === 'noret' || b.ty.k === 'noret') throw new CErr('no_return', line, a.ty.name || b.ty.name);
    if (a.ty.k === 'void' || b.ty.k === 'void') throw new CErr('void_value', line);
    if (a.ty.k === 'struct' || b.ty.k === 'struct') throw new CErr('struct_op', line, op);
    const cmp = ['==', '!=', '<', '>', '<=', '>='].includes(op);
    const doCmp = (x, y) => ({ ty: this.cpp ? T.bool : T.int, v: +(op === '==' ? x === y : op === '!=' ? x !== y : op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y) });
    if (a.ty.k === 'ptr' || b.ty.k === 'ptr') {
      if (cmp) { if (a.ty.k !== b.ty.k && (a.ty.k === 'ptr' ? b.v : a.v) !== 0) throw new CErr('type', line, tname(a.ty), tname(b.ty)); return doCmp(a.v, b.v); }
      if (op === '+' && isInt(a.ty)) return { ty: b.ty, v: this.move(b.v, a.v * b.ty.to.size, line) };
      if ((op === '+' || op === '-') && isInt(b.ty)) return { ty: a.ty, v: this.move(a.v, (op === '+' ? 1 : -1) * b.v * a.ty.to.size, line) };
      if (op === '-' && a.ty.k === b.ty.k) return { ty: T.long, v: (a.v - b.v) / a.ty.to.size };
      throw new CErr('ptr_op', line, op);
    }
    const ty = [T.double, T.float, T.size_t, T.long].find(t => a.ty === t || b.ty === t) || T.int;
    const x = this.conv(a, ty, line).v, y = this.conv(b, ty, line).v;
    if (cmp) return doCmp(x, y);
    if (isFlt(ty)) {
      if (op === '%' || !'+-*/'.includes(op)) throw new CErr('mod_double', line, op);
      const v = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : x / y; return { ty, v: ty === T.float ? Math.fround(v) : v };
    }
    let v;
    switch (op) {
      case '+': v = x + y; break; case '-': v = x - y; break; case '*': v = x * y; break;
      case '/': if (!y) throw new CErr('div_zero', line); v = Math.trunc(x / y); break;
      case '%': if (!y) throw new CErr('div_zero', line); v = x % y; break;
      case '&': v = x & y; break; case '|': v = x | y; break; case '^': v = x ^ y; break;
      case '<<': v = x * 2 ** y; break; case '>>': v = Math.floor(x / 2 ** y); break;
    }
    if (ty === T.int) return this.int(v, line);
    if (ty === T.size_t && v < 0) v += 18446744073709551616;
    return { ty, v: v === 0 ? 0 : v };
  }
  * ev(e) {
    switch (e.k) {
      case 'num': return { ty: e.ty, v: e.v };
      case 'str': return { ty: ptr(T.char), v: this.literal(e.v) };
      case 'id': {
        const v = this.find(e.name, e.global); if (v) return this.load(v.addr, v.ty, e.line);
        if (e.global) throw new CErr('undeclared', e.line, e.name);
        if (this.cpp && STD.has(e.name)) return e.name === 'cout' ? { ty: T.ostream, v: 1 } : e.name === 'cin' ? { ty: T.istream, v: +!this.bad } : { ty: T.manip, v: e.name };
        if (this.prog.consts.has(e.name)) return { ty: this.cpp && /^(true|false)$/.test(e.name) ? T.bool : T.int, v: this.prog.consts.get(e.name) };
        if (e.name === 'NULL' || e.name === 'nullptr') return { ty: ptr(T.void), v: 0 }; if (e.name === 'EOF') return { ty: T.int, v: -1 };
        return { ty: ptr(T.file), v: e.name === 'stdin' ? 1 : 2 };
      }
      case 'deref': case 'idx': case 'mem': { const l = yield* this.lv(e); return this.load(l.addr, l.ty, e.line); }
      case 'addr': { const l = yield* this.lv(e.e); return { ty: ptr(l.ty), v: l.addr }; }
      case 'comma': yield* this.ev(e.a); return yield* this.ev(e.b);
      case 'cond': { const t = this.sty(e), x = this.truth(yield* this.ev(e.c), e.line) ? yield* this.ev(e.a) : yield* this.ev(e.b); return t && isNum(t) && isNum(x.ty) ? this.conv(x, t, e.line) : x; }
      case 'logic': { const a = this.truth(yield* this.ev(e.a), e.line); const B = this.cpp ? T.bool : T.int; if (e.op === '&&' ? !a : a) return { ty: B, v: +a }; return { ty: B, v: +this.truth(yield* this.ev(e.b), e.line) }; }
      case 'bin': { const a = yield* this.ev(e.a); if (a.ty === T.ostream || a.ty === T.istream) return yield* this.stream(e, a); if (a.ty === T.ofstream || a.ty === T.ifstream) return yield* this.fileStream(e, a);
        const b = yield* this.ev(e.b); return this.arith(e.op, a, b, e.line); }
      case 'un': {
        const x = yield* this.ev(e.e); if (e.op === '!') return { ty: this.cpp ? T.bool : T.int, v: +!this.truth(x, e.line) };
        if (!isNum(x.ty)) throw new CErr('type', e.line, 'int', tname(x.ty));
        if (e.op === '~') return { ty: T.int, v: ~x.v }; const y = x.ty === T.char || x.ty === T.bool ? { ty: T.int, v: x.v } : x;
        return e.op === '+' ? y : y.ty === T.int ? this.int(-y.v, e.line) : { ty: y.ty, v: -y.v };
      }
      case 'cast': return this.conv(yield* this.ev(e.e), e.ty, e.line, true);
      case 'new': {
        let n = 1; if (e.i) { const x = yield* this.ev(e.i); if (!isInt(x.ty)) throw new CErr('index_type', e.line); n = x.v; } const x = e.e ? yield* this.ev(e.e) : null, at = this.newBlock(n * e.ty.size, e.line);
        if (!at) throw new CErr('no_room', e.line); const h = this.heap[this.heap.length - 1]; h.many = !!e.i; h.ty = e.ty; if (x) this.store(at, e.ty, x, e.line, 'init'); return { ty: ptr(e.ty), v: at };
      }
      case 'del': {
        const x = yield* this.ev(e.e); if (x.ty.k !== 'ptr') throw new CErr('not_pointer', e.line); if (!x.v) return { ty: T.void, v: 0 }; const h = this.heap.find(h => h.addr === x.v);
        if (!h) throw new CErr('bad_free', e.line); if (!h.live) throw new CErr('double_free', e.line); if (!!h.many !== e.many) throw new CErr('delete_form', e.line, h.many ? 'delete[]' : 'delete', h.many ? 'new ...[ ]' : 'new'); h.live = false; return { ty: T.void, v: 0 };
      }
      case 'sizeof': { if (e.ty) return { ty: T.size_t, v: e.ty.size }; if (e.e.k === 'str') return { ty: T.size_t, v: e.e.v.length + 1 }; let t = this.typeOf(e.e) || this.cpp && this.sty(e.e); if (!t) t = (yield* this.ev(e.e)).ty; return { ty: T.size_t, v: t.size }; }
      case 'inc': { const l = yield* this.lv(e.e); if (l.isConst) throw new CErr('const_write', e.line, l.name); const o = this.load(l.addr, l.ty, e.line); const n = this.store(l.addr, l.ty, this.arith(e.op[0], o, { ty: T.int, v: 1 }, e.line), e.line); return e.pre ? n : o; }
      case 'assign': {
        const l = yield* this.lv(e.l);
        if (l.isConst) throw new CErr('const_write', e.line, l.name); if (l.ty.k === 'arr') throw new CErr('array_assign', e.line, e.l.name || '');
        let r = yield* this.ev(e.r); if (r.ty.k === 'noret') throw new CErr('no_return', e.line, r.ty.name);
        if (e.op !== '=') r = this.arith(e.op.slice(0, -1), this.load(l.addr, l.ty, e.line), r, e.line);
        return this.store(l.addr, l.ty, r, e.line);
      }
      case 'call': {
        if (this.prog.sets.has(e.name)) {
          const fn = this.pick(this.prog.sets.get(e.name), e.args, e.line), got = [];
          for (let i = 0; i < fn.params.length; i++) { const q = fn.params[i], a = e.args[i] || q.def; if (q.ref) { got.push({ place: yield* this.bind(q, a, e.line) }); continue; } const x = yield* this.ev(a); if (x.ty.k === 'noret') throw new CErr('no_return', e.line, x.ty.name); got.push(x); }
          return yield* this.invoke(fn.body ? fn : null, got, e.line);
        }
        if (e.name === 'cin.get' && e.args.length === 1) { const l = yield* this.lv(e.args[0]), c = yield* this.getc(); if (c < 0) this.bad = 1; else this.store(l.addr, l.ty, { ty: T.int, v: c }, e.line); return { ty: T.istream, v: +!this.bad }; }
        const args = []; for (const a of e.args) { const x = yield* this.ev(a); if (x.ty.k === 'noret') throw new CErr('no_return', e.line, x.ty.name); args.push(x); }
        return yield* this.lib(e.name, args, e.line);
      }
    }
    throw new CErr('unsupported', e.line, e.k);
  }

  /* the same arrows, with a file on the other side: for a moment the file takes the place of the screen or the keyboard */
  * fileStream(e, a) {
    const f = this.handles.get(a.v), keep = [this.outBytes, this.fmt, this.stdin, this.eof, this.bad, this.mark], out = a.ty === T.ofstream; if (e.op !== '<<' && e.op !== '>>') throw new CErr('cout_paren', e.line, e.op); if (out !== (e.op === '<<')) throw new CErr('arrows', e.line);
    const x = out ? yield* this.ev(e.b) : null; if (out) { if (f) { this.outBytes = f.data; this.fmt = f.fmt; } else this.outBytes = []; } else { this.stdin = f ? f.data.slice(f.pos) : []; this.eof = true; this.bad = f ? f.bad : 1; }
    try { if (out) this.show(x, e.line); else { const had = this.stdin.length; yield* this.stream(e, { ty: T.istream, v: 1 }); if (f) { f.pos += had - this.stdin.length; f.bad = this.bad; } } } finally { [this.outBytes, this.fmt, this.stdin, this.eof, this.bad, this.mark] = keep; } return a;
  }
  /* cout << and cin >> */
  * stream(e, a) {
    const out = a.ty === T.ostream; if (e.op !== '<<' && e.op !== '>>') throw new CErr('cout_paren', e.line, e.op);
    if (out !== (e.op === '<<')) throw new CErr('arrows', e.line);
    if (out) { const x = yield* this.ev(e.b); this.show(x, e.line); return a; }
    if (!['id', 'idx', 'mem', 'deref'].includes(e.b.k) || e.b.k === 'id' && STD.has(e.b.name) && !this.find(e.b.name)) throw new CErr('cin_place', e.line);
    const l = yield* this.lv(e.b); if (l.isConst) throw new CErr('const_write', e.line, l.name); yield* this.take(l, e.line); return { ty: T.istream, v: +!this.bad };
  }
  general(v, p) { /* the way cout writes a double */
    if (!Number.isFinite(v)) return Number.isNaN(v) ? 'nan' : 'inf'; if (v === 0) return '0'; p = p || 1;
    const [m, x] = v.toExponential(p - 1).split('e'), n = +x, trim = s => s.includes('.') ? s.replace(/\.?0+$/, '') : s;
    return n < -4 || n >= p ? trim(m) + 'e' + (n < 0 ? '-' : '+') + String(Math.abs(n)).padStart(2, '0') : trim(this.fixed(v, p - 1 - n));
  }
  show(x, line) {
    const f = this.fmt, t = x.ty; let b;
    if (t === T.manip) {
      const [n, v] = Array.isArray(x.v) ? x.v : [x.v];
      if (n === 'endl') return this.write([10], line); if (n === 'setw') f.w = v; else if (n === 'setprecision') f.p = v; else if (n === 'setfill') f.fill = v; else if (n === 'fixed') f.fixed = true; else if (n === 'left' || n === 'right') f.left = n === 'left'; else if (/alpha/.test(n)) f.words = n === 'boolalpha'; else f.base = { hex: 16, oct: 8, dec: 10 }[n]; return;
    }
    if (t.k === 'noret') throw new CErr('no_return', line, t.name); if (t.k === 'void') throw new CErr('void_value', line); if (t.k === 'struct') throw new CErr('struct_op', line, '<<'); if (/stream/.test(t.k)) throw new CErr('cout_paren', line, '<<');
    if (t === T.char) b = [x.v & 255]; else if (t === T.bool) b = f.words ? x.v ? 'true' : 'false' : String(x.v);
    else if (isInt(t)) b = f.base === 10 ? String(x.v) : (x.v < 0 ? x.v + 4294967296 : x.v).toString(f.base);
    else if (isFlt(t)) b = (x.v < 0 || Object.is(x.v, -0) ? '-' : '') + (f.fixed && Number.isFinite(x.v) ? this.fixed(x.v, f.p) : this.general(Math.abs(x.v), f.p));
    else if (t.to.k === 'char') { if (!x.v) throw new CErr('null_deref', line); b = this.cstr(x.v, line); } else b = '0x' + x.v.toString(16);
    if (typeof b === 'string') b = [...enc.encode(b)]; const pad = Array(Math.max(0, f.w - b.length)).fill(f.fill); f.w = 0; this.write(f.left ? [...b, ...pad] : [...pad, ...b], line);
  }
  * take(l, line) {
    if (this.bad) return; const sp = c => c === 32 || (c >= 9 && c <= 13), ty = l.ty, set = v => this.store(l.addr, ty, { ty: isFlt(ty) ? T.double : T.long, v }, line), back = c => { if (c >= 0) this.stdin.unshift(c); };
    let c; do { c = yield* this.getc(); } while (sp(c)); if (c < 0) { this.bad = 1; return; }
    if (ty === T.char) return void set(c);
    const word = ty.k === 'arr' && ty.of.k === 'char' ? l.addr : ty.k === 'ptr' && ty.to.k === 'char' ? this.load(l.addr, ty, line).v : null;
    if (word !== null) { let q = word; const end = ty.k === 'arr' ? word + ty.n : Infinity; while (c >= 0 && !sp(c)) { if (q + 1 >= end) throw new CErr('word_too_long', line); this.store(q++, T.char, { ty: T.int, v: c }, line); c = yield* this.getc(); } back(c); this.store(q, T.char, { ty: T.int, v: 0 }, line); return; }
    if (!isNum(ty)) throw new CErr('cin_place', line);
    const re = isFlt(ty) ? /^[+-]?\d*\.?\d*$/ : /^[+-]?\d*$/; let t = ''; while (c >= 0 && re.test(t + String.fromCharCode(c))) { t += String.fromCharCode(c); c = yield* this.getc(); } back(c);
    if (!/\d/.test(t)) { this.bad = 1; return void set(0); } let v = Number(t); if (ty === T.int && Math.abs(v) > 2147483647) { this.bad = 1; v = v < 0 ? -2147483648 : 2147483647; } set(v);
  }

  /* library */
  fixed(x, d) {
    const s = Math.abs(x).toFixed(d), long = Math.abs(x).toFixed(Math.min(100, d + 40)), tail = long.slice(long.length - 40 + (d === 0 ? 0 : 0));
    if (/^50*$/.test(tail) && /[13579]$/.test(s) && Number(s) > Math.abs(x)) { const dn = (Number(s) - 10 ** -d).toFixed(d); return dn; }
    return s;
  }
  format(args, line) {
    const f = this.cstr(this.conv(args[0], ptr(T.char), line).v, line), o = []; let k = 1;
    for (let i = 0; i < f.length; i++) {
      if (f[i] !== 37) { o.push(f[i]); continue; }
      let s = ''; i++; while (i < f.length && !/[a-zA-Z%]/.test(String.fromCharCode(f[i]))) s += String.fromCharCode(f[i++]);
      let L = ''; while (/[lz]/.test(String.fromCharCode(f[i]))) L += String.fromCharCode(f[i++]);
      const c = i < f.length ? String.fromCharCode(f[i]) : '';
      if (c === '%') { o.push(37); continue; }
      const m = s.match(/^([-0+ ]*)(\d*)(?:\.(\d*))?$/); if (!m || !c) throw new CErr('bad_format', line, '%' + s + c);
      if (k >= args.length) throw new CErr('format_missing', line, '%' + s + L + c);
      const a = args[k++], bad = () => new CErr('format_type', line, '%' + s + L + c, tname(a.ty)); let b, num = true;
      const prec = m[3] === undefined ? null : +m[3];
      if (c === 'd' || c === 'i' || c === 'u' || c === 'x') { if (!isInt(a.ty) || ((a.ty === T.long || a.ty === T.size_t) !== !!L)) throw bad(); let v = a.v; if (c === 'x' || c === 'u') { if (v < 0) v += 4294967296; } b = c === 'x' ? v.toString(16) : a.ty === T.size_t ? BigInt(v).toString() : String(v); }
      else if (c === 'f' || c === 'e' || c === 'g') { if (!isFlt(a.ty)) throw bad(); if (!Number.isFinite(a.v)) b = Number.isNaN(a.v) ? 'nan' : a.v < 0 ? '-inf' : 'inf'; else if (c === 'f') b = (a.v < 0 || Object.is(a.v, -0) ? '-' : '') + this.fixed(a.v, prec == null ? 6 : prec); else if (c === 'g') b = String(Number(a.v.toPrecision(prec || 6))); else b = a.v.toExponential(prec == null ? 6 : prec).replace(/e([+-])(\d)$/, 'e$10$2'); }
      else if (c === 'c') { if (!isInt(a.ty)) throw bad(); b = [a.v & 255]; num = false; }
      else if (c === 's') { if (a.ty.k !== 'ptr' || a.ty.to.k !== 'char') throw bad(); if (a.v === 0) throw new CErr('null_deref', line); b = this.cstr(a.v, line); if (prec != null) b = b.slice(0, prec); num = false; }
      else if (c === 'p') { if (a.ty.k !== 'ptr') throw bad(); b = '0x' + a.v.toString(16); }
      else throw new CErr('bad_format', line, '%' + s + c);
      if (typeof b === 'string') { if (m[1].includes('+') && b[0] !== '-') b = '+' + b; b = [...enc.encode(b)]; }
      const w = +m[2] || 0, pad = Math.max(0, w - b.length);
      if (m[1].includes('-')) o.push(...b, ...Array(pad).fill(32));
      else if (m[1].includes('0') && num) { const sg = b[0] === 45 || b[0] === 43 ? [b.shift()] : []; o.push(...sg, ...Array(pad).fill(48), ...b); }
      else o.push(...Array(pad).fill(32), ...b);
    }
    if (k < args.length) throw new CErr('format_extra', line);
    return o;
  }
  write(b, line) { this.outBytes.push(...b); if (this.outBytes.length > 20000) throw new CErr('endless', line); }
  * getc() { while (!this.stdin.length) { if (this.eof) return -1; yield 'input'; } this.mark = this.outBytes.length; return this.stdin.shift(); }
  * scan(args, line) {
    const f = this.cstr(args[0].v, line); let k = 1, n = 0; const sp = c => c === 32 || (c >= 9 && c <= 13);
    for (let i = 0; i < f.length; i++) {
      if (sp(f[i])) { let c; do { c = yield* this.getc(); } while (sp(c)); if (c >= 0) this.stdin.unshift(c); continue; }
      if (f[i] !== 37) { const c = yield* this.getc(); if (c !== f[i]) { if (c >= 0) this.stdin.unshift(c); return n; } continue; }
      let s = ''; i++; while (/[0-9l]/.test(String.fromCharCode(f[i]))) s += String.fromCharCode(f[i++]);
      const c = String.fromCharCode(f[i]), spec = '%' + s + c, a = args[k++];
      if (!a) throw new CErr('format_missing', line, spec);
      if (a.ty.k !== 'ptr') throw new CErr('scanf_amp', line);
      const want = { d: s.includes('l') ? 'long' : 'int', f: s.includes('l') ? 'double' : 'float', c: 'char', s: 'char' }[c]; if (!want) throw new CErr('bad_format', line, spec);
      if (a.ty.to.k !== want) throw new CErr('scanf_type', line, spec, tname(a.ty));
      let ch = yield* this.getc();
      if (c !== 'c') while (sp(ch)) ch = yield* this.getc();
      if (ch < 0) return n || -1;
      if (c === 'c') { this.store(a.v, T.char, { ty: T.int, v: ch }, line); n++; continue; }
      if (c === 's') { const w = parseInt(s) || Infinity; let q = a.v, cnt = 0; while (ch >= 0 && !sp(ch) && cnt < w) { this.store(q++, T.char, { ty: T.int, v: ch }, line); cnt++; ch = yield* this.getc(); } if (ch >= 0) this.stdin.unshift(ch); this.store(q, T.char, { ty: T.int, v: 0 }, line); n++; continue; }
      let t = ''; const re = c === 'd' ? /^[+-]?\d*$/ : /^[+-]?\d*\.?\d*$/;
      while (ch >= 0 && re.test(t + String.fromCharCode(ch))) { t += String.fromCharCode(ch); ch = yield* this.getc(); }
      if (ch >= 0) this.stdin.unshift(ch);
      if (!/\d/.test(t)) return n;
      this.store(a.v, a.ty.to, { ty: c === 'd' ? T.long : T.double, v: Number(t) }, line); n++;
    }
    return n;
  }
  newBlock(size, line) { const a = up(this.hp, 16); this.hp = a + size + 16; if (this.hp >= CONSTS || size < 0) return 0; this.heap.push({ addr: a, size, live: true, line, ty: null }); this.ini.fill(0, a, a + size); return a; }
  * lib(name, a, line) {
    const I = v => ({ ty: T.int, v }), D = v => ({ ty: T.double, v }), num = i => { if (!isNum(a[i].ty)) throw new CErr('type', line, 'double', tname(a[i].ty)); return a[i].v; };
    const S = i => { if (a[i].ty.k !== 'ptr') throw new CErr('type', line, 'char *', tname(a[i].ty)); return a[i].v; };
    const put = (at, bytes) => { bytes.forEach((b, i) => this.store(at + i, T.char, I(b), line)); this.store(at + bytes.length, T.char, I(0), line); };
    switch (name) {
      case 'printf': { if (a[0].ty.k !== 'ptr') throw new CErr('type', line, 'char *', tname(a[0].ty)); const b = this.format(a, line); this.write(b, line); return I(b.length); }
      case 'puts': this.write([...this.cstr(S(0), line), 10], line); return I(1);
      case 'putchar': this.write([num(0) & 255], line); return I(num(0));
      case 'getchar': return I(yield* this.getc());
      case 'scanf': return I(yield* this.scan(a, line));
      case 'fgets': {
        const max = num(1), o = [], h = S(2); if (h === 0) throw new CErr('null_deref', line); let c;
        const file = h === 1 ? null : this.handles.get(h); if (h !== 1 && !file) throw new CErr('closed_file', line);
        while (o.length < max - 1) { c = file ? (file.pos < file.data.length ? file.data[file.pos++] : -1) : yield* this.getc(); if (c < 0) break; o.push(c); if (c === 10) break; }
        if (!o.length) return { ty: ptr(T.char), v: 0 }; put(S(0), o); return a[0];
      }
      case 'fopen': {
        const dec = i => new TextDecoder().decode(new Uint8Array(this.cstr(S(i), line))), n = dec(0), m = dec(1);
        if (m === 'r' && !this.files[n]) return { ty: ptr(T.file), v: 0 }; if (!/^[rwa]$/.test(m)) throw new CErr('unsupported', line, 'fopen "' + m + '"');
        if (m === 'w' || !this.files[n]) this.files[n] = []; const id = 60000 + this.handles.size * 8; this.handles.set(id, { data: this.files[n], pos: 0, m }); return { ty: ptr(T.file), v: id };
      }
      case 'fclose': if (!this.handles.get(S(0))) throw new CErr('closed_file', line); this.handles.set(a[0].v, null); return I(0);
      case 'fprintf': case 'fputs': {
        const fi = name === 'fputs' ? 1 : 0, h = S(fi), b = name === 'fputs' ? this.cstr(S(0), line) : this.format(a.slice(1), line);
        if (h === 0) throw new CErr('null_deref', line); if (h === 2) { this.write(b, line); return I(b.length); } const f = this.handles.get(h); if (!f || f.m === 'r') throw new CErr('closed_file', line); f.data.push(...b); return I(b.length);
      }
      case 'strlen': return { ty: T.size_t, v: this.cstr(S(0), line).length };
      case 'strcpy': put(S(0), this.cstr(S(1), line)); return a[0];
      case 'strncpy': { const x = this.cstr(S(1), line), n = num(2); for (let i = 0; i < n; i++) this.store(S(0) + i, T.char, I(i < x.length ? x[i] : 0), line); return a[0]; }
      case 'strncat': put(S(0) + this.cstr(S(0), line).length, this.cstr(S(1), line).slice(0, num(2))); return a[0];
      case 'setw': case 'setprecision': case 'setfill': return { ty: T.manip, v: [name, num(0)] };
      case 'file.close': this.handles.delete(a[0].v); return { ty: T.void, v: 0 };
      case 'file.is_open': return { ty: T.bool, v: +this.handles.has(a[0].v) };
      case 'file.getline': {
        const f = this.handles.get(a[0].v), max = num(2), o = []; let c = -1; if (!f || f.bad) { put(S(1), []); return { ty: T.istream, v: 0 }; }
        while (true) { c = f.pos < f.data.length ? f.data[f.pos++] : -1; if (c < 0 || c === 10) break; if (o.length === max - 1) { f.pos--; f.bad = 1; break; } o.push(c); }
        if (c < 0 && !o.length) f.bad = 1; put(S(1), o); return { ty: T.istream, v: +!f.bad };
      }
      case 'cin.get': { const c = yield* this.getc(); if (c < 0) this.bad = 1; return I(c); }
      case 'cin.ignore': { const n = a.length ? num(0) : 1, end = a.length > 1 ? num(1) : -9; for (let i = 0; i < n; i++) { const c = yield* this.getc(); if (c < 0 || c === end) break; } return { ty: T.istream, v: +!this.bad }; }
      case 'cin.getline': {
        const o = [], end = a.length > 2 ? num(2) : 10, max = num(1); let c; if (this.bad) return { ty: T.istream, v: 0 };
        while (true) { c = yield* this.getc(); if (c < 0 || c === end) break; if (o.length === max - 1) { this.stdin.unshift(c); this.bad = 1; break; } o.push(c); }
        if (c < 0 && !o.length) this.bad = 1; put(S(0), o); return { ty: T.istream, v: +!this.bad };
      }
      case 'strcat': put(S(0) + this.cstr(S(0), line).length, this.cstr(S(1), line)); return a[0];
      case 'strcmp': { const x = [...this.cstr(S(0), line), 0], y = [...this.cstr(S(1), line), 0]; let i = 0; while (x[i] && x[i] === y[i]) i++; return I(Math.sign(x[i] - y[i])); }
      case 'strcspn': { const x = this.cstr(S(0), line), y = this.cstr(S(1), line); const i = x.findIndex(c => y.includes(c)); return { ty: T.size_t, v: i < 0 ? x.length : i }; }
      case 'malloc': return { ty: ptr(T.void), v: this.newBlock(num(0), line) };
      case 'calloc': { const n = num(0) * num(1), p = this.newBlock(n, line); if (p) { this.buf.fill(0, p, p + n); this.ini.fill(1, p, p + n); } return { ty: ptr(T.void), v: p }; }
      case 'realloc': {
        const o = S(0), n = num(1); if (!o) return { ty: ptr(T.void), v: this.newBlock(n, line) };
        const h = this.heap.find(h => h.addr === o); if (!h) throw new CErr('bad_free', line); if (!h.live) throw new CErr('use_after_free', line);
        const p = this.newBlock(n, line); if (!p) return { ty: ptr(T.void), v: 0 }; const m = Math.min(n, h.size); this.buf.copyWithin(p, o, o + m); this.ini.copyWithin(p, o, o + m); h.live = false; return { ty: ptr(T.void), v: p };
      }
      case 'free': { const o = S(0); if (!o) return { ty: T.void, v: 0 }; const h = this.heap.find(h => h.addr === o); if (!h) throw new CErr('bad_free', line); if (!h.live) throw new CErr('double_free', line); h.live = false; return { ty: T.void, v: 0 }; }
      case 'exit': throw { exit: num(0) };
      case 'rand': this.seed = (this.seed * 1103515245 % 2147483648 + 12345) % 2147483648; return I(Math.floor(this.seed / 65536) % 32768);
      case 'srand': this.seed = Math.abs(num(0)) % 2147483648; return { ty: T.void, v: 0 };
      case 'time': return { ty: T.long, v: Math.floor(Date.now() / 1000) };
      case 'abs': return isFlt(a[0].ty) && this.cpp ? D(Math.abs(num(0))) : I(Math.abs(num(0)));
      case 'sqrt': return D(Math.sqrt(num(0))); case 'pow': return D(Math.pow(num(0), num(1))); case 'fabs': return D(Math.abs(num(0)));
      case 'floor': return D(Math.floor(num(0))); case 'ceil': return D(Math.ceil(num(0)));
      case 'toupper': return I(num(0) >= 97 && num(0) <= 122 ? num(0) - 32 : num(0)); case 'tolower': return I(num(0) >= 65 && num(0) <= 90 ? num(0) + 32 : num(0));
      default: { const r = { isalpha: /[A-Za-z]/, isdigit: /[0-9]/, isspace: /\s/, isupper: /[A-Z]/, islower: /[a-z]/ }[name]; return I(num(0) >= 0 && num(0) < 128 && r.test(String.fromCharCode(num(0))) ? 1 : 0); }
    }
  }

  /* what the page draws */
  snapshot() {
    const cell = (addr, ty) => {
      if (ty.k === 'arr') { const items = []; for (let i = 0; i < ty.n; i++) items.push(cell(addr + i * ty.of.size, ty.of)); return { addr, size: ty.size, ty: tname(ty), kind: 'arr', of: ty.of.k, items }; }
      if (ty.k === 'struct') return { addr, size: ty.size, ty: tname(ty), kind: 'struct', items: ty.fields.map(f => Object.assign(cell(addr + f.off, f.ty), { name: f.name })) };
      let init = true; for (let i = 0; i < ty.size; i++) if (!this.ini[addr + i]) init = false;
      const v = init ? this.raw(addr, ty) : null; let text = '?'; if (/fstream$/.test(ty.k)) return { addr, size: ty.size, ty: ty.k, kind: 'file', v, text: this.handles.has(v) ? 'open' : 'closed', init };
      if (init) text = ty.k === 'bool' ? v ? 'true' : 'false' : ty.k === 'char' ? (v === 0 ? "'\\0'" : v === 10 ? "'\\n'" : v >= 32 && v < 127 ? "'" + String.fromCharCode(v) + "'" : String(v)) : ty.k === 'ptr' ? (v === 0 ? 'NULL' : String(v)) : isFlt(ty) ? (Number.isInteger(v) ? v.toFixed(1) : String(+v.toPrecision(7))) : String(v);
      return { addr, size: ty.size, ty: tname(ty), kind: ty.k, v, text, init };
    };
    const vars = f => { const m = new Map(); f.scopes.forEach(s => s.forEach((v, k) => { if (!v.hidden && !(v.stat && f.fn)) m.set(k + '@' + v.addr, v); })); return [...m.values()].map(v => Object.assign(cell(v.addr, v.ty), { name: v.name, ref: v.ref, stat: v.stat })); };
    const frames = this.frames.map(f => ({ fn: f.fn, vars: vars(f) }));
    const g = vars(this.globals); if (g.length) frames.unshift({ fn: null, vars: g });
    /* give heap blocks the type of a pointer that leads to them */
    const lead = new Map(); const walk = (addr, ty) => { if (ty.k === 'ptr' && ty.to.k !== 'void') { let ok = true; for (let i = 0; i < 8; i++) ok = ok && this.ini[addr + i]; if (ok) { const v = this.raw(addr, ty); if (!lead.has(v)) { lead.set(v, ty.to); const h = this.heap.find(h => h.addr === v && h.live); if (h && ty.to.size) for (let i = 0; i + ty.to.size <= h.size; i += ty.to.size) walk(v + i, ty.to); } } } else if (ty.k === 'arr') for (let i = 0; i < ty.n; i++) walk(addr + i * ty.of.size, ty.of); else if (ty.k === 'struct') ty.fields.forEach(f => walk(addr + f.off, f.ty)); };
    [this.globals, ...this.frames].forEach(f => f.scopes.forEach(s => s.forEach(v => walk(v.addr, v.ty))));
    const heap = this.heap.map(h => { if (lead.has(h.addr)) h.ty = lead.get(h.addr); const ty = h.ty; const n = ty && ty.size ? Math.floor(h.size / ty.size) : 0; return { addr: h.addr, size: h.size, live: h.live, known: lead.has(h.addr), cell: h.live && n ? (n === 1 ? cell(h.addr, ty) : cell(h.addr, arr(ty, n))) : null }; });
    return { frames, heap, line: this.line, touched: this.touched.slice(), out: this.out() };
  }
}

/* run to the end with fixed input: used by tests and by "Run" */
function runAll(src, input = '', opt = {}) {
  let vm;
  try { vm = new VM(src, opt); } catch (e) { if (!(e instanceof CErr)) throw e; return { out: '', err: e, warnings: [] }; }
  vm.feed(input); vm.close();
  try { while (vm.next() !== 'done'); } catch (e) { if (!(e instanceof CErr)) throw e; return { out: vm.out(), err: e, warnings: vm.warnings, vm }; }
  return { out: vm.out(), exit: vm.exitCode, warnings: vm.warnings, leaks: vm.leaks(), vm };
}
root.CFox = { VM, CErr, parse, runAll, tname, isCpp, cppName };
if (typeof module !== 'undefined') module.exports = root.CFox;
})(typeof window !== 'undefined' ? window : globalThis);
