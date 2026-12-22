/* cfox: a small, strict C interpreter for teaching.
   It runs one statement at a time and keeps real byte memory, so the page can show it.
   It covers the C used in the lessons. tools/test.mjs compares it with Clang. */
(function (root) {
'use strict';

class CErr extends Error {
  constructor(code, line, a, b) { super(code + ' line ' + line + (a !== undefined ? ' ' + a : '')); this.code = code; this.line = line; this.a = a; this.b = b; }
}

/* ---------- types ---------- */
const T = {
  void: { k: 'void', size: 1 }, char: { k: 'char', size: 1 }, int: { k: 'int', size: 4 },
  long: { k: 'long', size: 8 }, size_t: { k: 'size_t', size: 8 },
  float: { k: 'float', size: 4 }, double: { k: 'double', size: 8 }, file: { k: 'file', size: 8 }
};
const ptr = to => ({ k: 'ptr', to, size: 8 });
const arr = (of, n) => ({ k: 'arr', of, n, size: n == null ? 0 : of.size * n });
const align = t => t.k === 'arr' ? align(t.of) : t.k === 'struct' ? t.align : t.size;
const up = (n, a) => Math.ceil(n / a) * a;
const isInt = t => t.k === 'int' || t.k === 'char' || t.k === 'long' || t.k === 'size_t';
const isFlt = t => t.k === 'double' || t.k === 'float';
const isNum = t => isInt(t) || isFlt(t);
const tname = t => t.k === 'ptr' ? tname(t.to) + (t.to.k === 'ptr' ? '*' : ' *') : t.k === 'arr' ? tname(t.of) + '[' + t.n + ']' : t.k === 'struct' ? (t.alias || 'struct ' + t.name) : t.k === 'file' ? 'FILE' : t.k;

/* ---------- lexer ---------- */
const KW = new Set('int char double float void long unsigned signed short const static struct enum typedef if else while for do return break continue switch case default sizeof goto union'.split(' '));
const OPS = ['<<=', '>>=', '...', '->', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^='];
const ESC = { n: 10, t: 9, '0': 0, '\\': 92, "'": 39, '"': 34, r: 13, a: 7 };
const enc = new TextEncoder();

function lex(src) {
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
        if (!HEADERS.has(m[1])) throw new CErr('bad_include', line, m[1]);
        inc.add(m[1]);
      } else if ((m = s.match(/^#\s*define\s+([A-Za-z_]\w*)\s+(.+)$/))) {
        const l0 = line; defs.set(m[1], lex(m[2]).toks.slice(0, -1).map(t => Object.assign(t, { line: l0 })));
      } else throw new CErr('bad_hash', line, s);
      i = e; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (/\w/.test(src[j] || '')) j++;
      const w = src.slice(i, j);
      if (/[^\x00-\x7f]/.test(src[j] || '') && /\p{L}/u.test(src[j])) throw new CErr('cyrillic', line, src.slice(i, j + 1));
      i = j;
      if (defs.has(w)) defs.get(w).forEach(t => toks.push(Object.assign({}, t, { line })));
      else push(KW.has(w) ? 'kw' : 'id', w);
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
        if (src[j] === '\\') { const e = ESC[src[j + 1]]; if (e === undefined) throw new CErr('bad_escape', line, '\\' + src[j + 1]); bytes.push(e); j += 2; }
        else { const ch = String.fromCodePoint(src.codePointAt(j)); bytes.push(...enc.encode(ch)); j += ch.length; }
      }
      i = j + 1;
      if (c === '"') push('str', bytes);
      else { if (bytes.length !== 1) throw new CErr('long_char', line); push('num', bytes[0], { ty: T.int }); }
      continue;
    }
    if (/[“”„«»‘’]/.test(c)) throw new CErr('curly_quote', line);
    if (/[^\x00-\x7f]/.test(c)) throw new CErr('cyrillic', line, c);
    const op = OPS.find(o => src.startsWith(o, i)) || c;
    if (!/[-+*/%=<>!&|^~?:;,.(){}[\]]/.test(c)) throw new CErr('unexpected', line, c);
    push('op', op); i += op.length;
  }
  push('eof', '');
  return { toks, inc };
}

/* ---------- library list (name: [header, min args]) ---------- */
const LIB = {
  printf: ['stdio.h', 1], scanf: ['stdio.h', 1], puts: ['stdio.h', 1], putchar: ['stdio.h', 1], getchar: ['stdio.h', 0], fgets: ['stdio.h', 3],
  fopen: ['stdio.h', 2], fclose: ['stdio.h', 1], fprintf: ['stdio.h', 2], fputs: ['stdio.h', 2],
  strlen: ['string.h', 1], strcpy: ['string.h', 2], strcmp: ['string.h', 2], strcat: ['string.h', 2], strcspn: ['string.h', 2],
  malloc: ['stdlib.h', 1], calloc: ['stdlib.h', 2], realloc: ['stdlib.h', 2], free: ['stdlib.h', 1], abs: ['stdlib.h', 1], exit: ['stdlib.h', 1],
  rand: ['stdlib.h', 0], srand: ['stdlib.h', 1], time: ['time.h', 1],
  sqrt: ['math.h', 1], pow: ['math.h', 2], fabs: ['math.h', 1], floor: ['math.h', 1], ceil: ['math.h', 1],
  toupper: ['ctype.h', 1], tolower: ['ctype.h', 1], isalpha: ['ctype.h', 1], isdigit: ['ctype.h', 1], isspace: ['ctype.h', 1], isupper: ['ctype.h', 1], islower: ['ctype.h', 1]
};
const HEADERS = new Set(['stdio.h', 'stdlib.h', 'string.h', 'math.h', 'ctype.h', 'time.h', 'stdbool.h', 'stddef.h', 'limits.h']);

/* ---------- parser ---------- */
const BIN = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']);

function parse(src) {
  const { toks, inc } = lex(src);
  let p = 0;
  const structs = new Map(), consts = new Map(), warnings = [];
  const typedefs = [new Map([['size_t', T.size_t], ['FILE', T.file]])];
  if (inc.has('stdbool.h')) { typedefs[0].set('bool', T.int); consts.set('true', 1); consts.set('false', 0); }
  if (inc.has('limits.h')) { consts.set('INT_MAX', 2147483647); consts.set('INT_MIN', -2147483648); }
  const prog = { decls: [], fns: new Map(), protos: new Map(), inc, consts, warnings };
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
    let ty = null, isConst = false; const line = cur().line;
    while (true) {
      if (eat('const')) { isConst = true; continue; }
      if (is('static') || is('union') || is('unsigned') || is('short')) throw new CErr('unsupported', cur().line, cur().v);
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
    return { ty, isConst };
  }
  function structType() {
    const name = cur().t === 'id' ? toks[p++].v : '(' + p + ')';
    let s = structs.get(name);
    if (!s) { s = { k: 'struct', name, fields: null, size: 0, align: 1 }; structs.set(name, s); }
    if (eat('{')) {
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
    if (e.k === 'un' && e.op === '-') return -fold(e.e);
    if (e.k === 'sizeof' && e.ty) return e.ty.size;
    if (e.k === 'bin') { const a = fold(e.a), b = fold(e.b); switch (e.op) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return Math.trunc(a / b); } }
    throw new CErr('need_const', e.line);
  }
  function declarator(ty, abstract) {
    while (eat('*')) { ty = ptr(ty); while (eat('const')); }
    if (is('(')) throw new CErr('unsupported', cur().line, 'function pointer');
    const line = cur().line, name = abstract && cur().t !== 'id' ? null : ident(), dims = [];
    while (eat('[')) { if (eat(']')) dims.push(null); else { const n = constExpr(); if (!(n > 0)) throw new CErr('need_const', line); dims.push(n); need(']'); } }
    for (let i = dims.length - 1; i >= 0; i--) ty = arr(ty, dims[i]);
    return { name, ty, line };
  }
  function initializer() {
    if (is('{')) {
      const line = toks[p++].line, items = [];
      while (!is('}')) { let field = null; if (is('.')) { p++; field = ident(); need('='); } items.push({ field, e: initializer() }); if (!eat(',')) break; }
      need('}'); return { k: 'list', items, line };
    }
    return assign();
  }
  function varDecl(base, first, top) {
    const out = [], mk = d => {
      if (d.ty.k === 'void') throw new CErr('void_var', d.line, d.name);
      if (d.ty.k === 'struct' && !d.ty.fields) throw new CErr('struct_unknown', d.line, d.ty.name);
      let init = null; if (eat('=')) init = initializer();
      if (d.ty.k === 'arr' && d.ty.n == null) {
        if (!init) throw new CErr('array_size', d.line, d.name);
        d.ty = arr(d.ty.of, init.k === 'str' ? init.v.length + 1 : init.items.length);
      }
      if (init && init.k === 'list' && d.ty.k === 'arr' && init.items.length > d.ty.n) throw new CErr('too_many_items', d.line, d.name);
      if (init && init.k === 'str' && d.ty.k === 'arr' && init.v.length > d.ty.n) throw new CErr('string_too_long', d.line, d.name);
      out.push({ name: d.name, ty: d.ty, init, isConst: base.isConst && d.ty.k !== 'ptr', line: d.line });
    };
    mk(first); while (eat(',')) mk(declarator(base.ty));
    need(';'); return { k: 'decl', vars: out, line: first.line, top };
  }
  /* expressions */
  function expr() { let e = assign(); while (is(',')) { const line = toks[p++].line; e = { k: 'comma', a: e, b: assign(), line }; } return e; }
  function assign() {
    const l = ternary();
    if (cur().t === 'op' && ASSIGN.has(cur().v)) {
      const o = toks[p++]; if (!['id', 'idx', 'mem', 'deref'].includes(l.k)) throw new CErr('not_lvalue', o.line);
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
        if (e.k !== 'id') throw new CErr('unsupported', line, 'function pointer');
        p++; const args = []; if (!is(')')) do { args.push(assign()); } while (eat(','));
        need(')'); e = { k: 'call', name: e.name, args, line };
      } else break;
    }
    return e;
  }
  function primary() {
    const t = cur();
    if (t.t === 'num') { p++; return { k: 'num', v: t.v, ty: t.ty, line: t.line }; }
    if (t.t === 'str') { p++; let v = t.v.slice(); while (cur().t === 'str') v = v.concat(toks[p++].v); return { k: 'str', v, line: t.line }; }
    if (t.t === 'id') { p++; return { k: 'id', name: t.v, line: t.line }; }
    if (eat('(')) { const e = expr(); need(')'); return e; }
    if (t.t === 'op' && (t.v === ';' || t.v === ')' || t.v === '}')) throw new CErr('expected_value', t.v === '}' ? prevLine() : t.line, t.v);
    if (t.t === 'eof') throw new CErr('missing_brace', prevLine());
    throw new CErr('unexpected', t.line, show(t));
  }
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
    if (isType()) {
      const base = baseType();
      if (eat(';')) return { k: 'empty', line };
      const d = declarator(base.ty);
      if (is('(')) throw new CErr('nested_fn', d.line, d.name);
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
    if (!isType()) { if (cur().t === 'id' && peek().v === '(') throw new CErr('outside_fn', line, cur().v); throw new CErr('expected_type', line, show(cur())); }
    const base = baseType(); if (eat(';')) continue;
    const d = declarator(base.ty);
    if (is('(')) {
      p++; const params = [];
      if (is('void') && peek().v === ')') p++;
      if (!is(')')) do { const b = baseType(); const q = declarator(b.ty, true); if (q.ty.k === 'arr') q.ty = ptr(q.ty.of); params.push(q); } while (eat(','));
      need(')');
      const fn = { name: d.name, ret: d.ty, params, line: d.line };
      if (is('{')) {
        if (prog.fns.has(d.name)) throw new CErr('redefined', d.line, d.name);
        if (d.name === 'main' && d.ty.k === 'void') warnings.push({ code: 'void_main', line: d.line });
        prog.protos.set(d.name, prog.protos.get(d.name) || fn); fn.body = block(); prog.fns.set(d.name, fn); prog.decls.push(fn);
      } else { need(';'); prog.protos.set(d.name, fn); prog.decls.push({ proto: true, name: d.name }); }
    } else { const v = varDecl(base, d, true); prog.decls.push(v); }
  }
  if (!prog.fns.has('main')) throw new CErr('no_main', prevLine());
  check(prog);
  return prog;
}

/* names, headers and argument counts are checked before running, like a compiler does */
function check(prog) {
  const known = new Set(), scopes = [new Map()];
  const find = n => scopes.some(s => s.has(n)) || prog.consts.has(n) || n === 'NULL' || n === 'stdin' || n === 'stdout' || n === 'EOF';
  const add = (n, line) => { const s = scopes[scopes.length - 1]; if (s.has(n)) throw new CErr('redefined', line, n); s.set(n, 1); };
  const ex = e => {
    if (!e) return;
    switch (e.k) {
      case 'id':
        if (find(e.name)) { if (e.name === 'NULL' && !['stdio.h', 'stdlib.h', 'string.h', 'stddef.h'].some(h => prog.inc.has(h))) throw new CErr('no_include', e.line, 'NULL', 'stddef.h'); return; }
        if (known.has(e.name) || LIB[e.name]) throw new CErr('fn_no_call', e.line, e.name);
        if (['true', 'false'].includes(e.name)) throw new CErr('no_include', e.line, e.name, 'stdbool.h');
        throw new CErr('undeclared', e.line, e.name);
      case 'call':
        if (known.has(e.name)) { const n = prog.protos.get(e.name).params.length; if (n !== e.args.length) throw new CErr('arg_count', e.line, e.name, n); }
        else if (LIB[e.name]) { if (!prog.inc.has(LIB[e.name][0])) throw new CErr('no_include', e.line, e.name, LIB[e.name][0]); if (e.args.length < LIB[e.name][1]) throw new CErr('arg_count', e.line, e.name, LIB[e.name][1]); }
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
    known.add(d.name); if (d.proto) continue;
    scopes.push(new Map()); d.params.forEach(q => { if (!q.name) throw new CErr('expected_name', d.line, ')'); add(q.name, d.line); });
    d.body.body.forEach(st); scopes.pop();
  }
}

/* ---------- machine ---------- */
const STACK = 1000, HEAP = 5000, CONSTS = 20000, SIZE = 1 << 16;
const BRK = { s: 'break' }, CNT = { s: 'continue' };

class VM {
  constructor(src, opt = {}) {
    this.prog = parse(src); this.warnings = this.prog.warnings;
    this.buf = new Uint8Array(SIZE); this.dv = new DataView(this.buf.buffer); this.ini = new Uint8Array(SIZE);
    this.sp = STACK; this.hp = HEAP; this.cp = CONSTS; this.heap = []; this.frames = []; this.strs = new Map();
    this.globals = { fn: null, scopes: [new Map()] }; this.outBytes = []; this.touched = []; this.steps = 0; this.line = 1;
    this.stdin = []; this.eof = false; this.files = opt.files || {}; this.handles = new Map();
    this.max = opt.maxSteps || 200000; this.seed = 1; this.done = false; this.exitCode = null;
    this.gen = this.main();
  }
  /* driver API */
  next() {            // run to the next step. Returns 'step' | 'input' | 'done'
    if (this.done) return 'done';
    this.touched = [];
    const r = this.gen.next();
    if (r.done) { this.done = true; return 'done'; }
    return r.value;
  }
  feed(text) { this.stdin.push(...enc.encode(text)); }
  close() { this.eof = true; }
  out() { return new TextDecoder().decode(new Uint8Array(this.outBytes)); }
  leaks() { return this.heap.filter(h => h.live).reduce((a, h) => a + h.size, 0); }

  * main() {
    for (const d of this.prog.decls) if (d.k === 'decl') yield* this.decl(d, this.globals, true);
    this.sp = up(this.sp, 8);
    let r;
    try { r = yield* this.invoke(this.prog.fns.get('main'), [], 0); } catch (e) { if (e && e.exit !== undefined) r = { v: e.exit }; else throw e; }
    this.exitCode = r && r.v !== undefined ? r.v : 0;
  }
  * tick(line) { this.line = line; if (++this.steps > this.max) throw new CErr('endless', line); yield 'step'; }

  /* memory */
  region(addr, n, line, write) {
    if (addr === 0) throw new CErr('null_deref', line);
    if (addr >= HEAP && addr < CONSTS) {
      const h = this.heap.find(h => addr >= h.addr && addr < h.addr + h.size);
      if (!h) throw new CErr('out_of_bounds', line); if (!h.live) throw new CErr('use_after_free', line);
      if (addr + n > h.addr + h.size) throw new CErr('out_of_bounds', line); return;
    }
    if (addr >= CONSTS && addr + n <= this.cp) { if (write) throw new CErr('write_literal', line); return; }
    for (const f of [this.globals, ...this.frames]) for (const s of f.scopes) for (const v of s.values()) if (addr >= v.addr && addr + n <= v.addr + v.ty.size) return;
    if (addr >= STACK && addr < HEAP && addr >= this.sp) throw new CErr('gone_var', line);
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
      case 'char': return this.dv.getInt8(a); case 'int': return this.dv.getInt32(a, true);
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
      case 'char': this.dv.setInt8(a, v); break; case 'int': this.dv.setInt32(a, v, true); break;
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
  alloc(ty) { const a = up(this.sp, align(ty)); this.sp = a + ty.size; if (this.sp >= HEAP) throw new CErr('stack', this.line); this.ini.fill(0, a, this.sp); return a; }

  find(name) {
    const f = this.frames[this.frames.length - 1];
    if (f) for (let i = f.scopes.length - 1; i >= 0; i--) if (f.scopes[i].has(name)) return f.scopes[i].get(name);
    return this.globals.scopes[0].get(name);
  }
  * decl(d, frame, global) {
    for (const v of d.vars) {
      if (!global) yield* this.tick(v.line);
      const addr = this.alloc(v.ty), slot = { name: v.name, ty: v.ty, addr, isConst: v.isConst };
      frame.scopes[frame.scopes.length - 1].set(v.name, slot);
      let val = null; const isStr = v.init && v.init.k === 'str' && v.ty.k === 'arr';
      if (v.init && !isStr && v.init.k !== 'list') { if (v.ty.k === 'arr') throw new CErr('array_assign', v.line, v.name); val = yield* this.ev(v.init); }
      if (global) { this.buf.fill(0, addr, addr + v.ty.size); this.ini.fill(1, addr, addr + v.ty.size); }
      if (val) this.store(addr, v.ty, val, v.line, 'init'); else if (v.init) yield* this.initList(addr, v.ty, v.init, v.line);
    }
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
    if (this.frames.length > 60) throw new CErr('stack', line);
    const base = this.sp; this.sp = up(this.sp, 8);
    const f = { fn: fn.name, scopes: [new Map()], line };
    const vals = fn.params.map((q, i) => q.ty.k === 'struct' ? args[i] : this.conv(args[i], q.ty, line));
    this.frames.push(f);
    fn.params.forEach((q, i) => { const addr = this.alloc(q.ty); f.scopes[0].set(q.name, { name: q.name, ty: q.ty, addr, param: true }); this.store(addr, q.ty, vals[i], line, 'init'); });
    let r = null;
    for (const s of fn.body.body) { r = yield* this.st(s, f); if (r) break; }
    let ret = r && r.s === 'return' ? r.v : null;
    if (ret && fn.ret.k !== 'void' && ret.ty.k !== 'struct') ret = this.conv(ret, fn.ret, this.line);
    if (ret && fn.ret.k === 'void') throw new CErr('void_return', this.line, fn.name);
    if (this.frames.length === 1) this.last = this.snapshot(); /* keep the final picture of main */
    this.frames.pop(); this.sp = base; this.line = line || this.line;
    return ret || (fn.name === 'main' ? { ty: T.int, v: 0 } : { ty: fn.ret.k === 'void' ? T.void : { k: 'noret', name: fn.name }, v: 0 });
  }
  truth(x, line) { if (x.ty.k === 'void' || x.ty.k === 'struct') throw new CErr('void_value', line); return x.v !== 0; }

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
    if (e.k === 'id') { const v = this.find(e.name); return v && v.ty; }
    if (e.k === 'deref') { const t = this.typeOf(e.e); return t && (t.to || t.of); }
    if (e.k === 'idx') { const t = this.typeOf(e.a); return t && (t.to || t.of); }
    if (e.k === 'mem') { const t = this.typeOf(e.e); const f = t && t.fields && t.fields.find(f => f.name === e.name); return f && f.ty; }
    return null;
  }
  /* where a value lives */
  * lv(e) {
    switch (e.k) {
      case 'id': { const v = this.find(e.name); if (!v) throw new CErr('not_lvalue', e.line); return v; }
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
    if (a.ty.k === 'noret' || b.ty.k === 'noret') throw new CErr('no_return', line, a.ty.name || b.ty.name);
    if (a.ty.k === 'void' || b.ty.k === 'void') throw new CErr('void_value', line);
    if (a.ty.k === 'struct' || b.ty.k === 'struct') throw new CErr('struct_op', line, op);
    const cmp = ['==', '!=', '<', '>', '<=', '>='].includes(op);
    const doCmp = (x, y) => ({ ty: T.int, v: +(op === '==' ? x === y : op === '!=' ? x !== y : op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y) });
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
        const v = this.find(e.name); if (v) return this.load(v.addr, v.ty, e.line);
        if (this.prog.consts.has(e.name)) return { ty: T.int, v: this.prog.consts.get(e.name) };
        if (e.name === 'NULL') return { ty: ptr(T.void), v: 0 }; if (e.name === 'EOF') return { ty: T.int, v: -1 };
        return { ty: ptr(T.file), v: e.name === 'stdin' ? 1 : 2 };
      }
      case 'deref': case 'idx': case 'mem': { const l = yield* this.lv(e); return this.load(l.addr, l.ty, e.line); }
      case 'addr': { const l = yield* this.lv(e.e); return { ty: ptr(l.ty), v: l.addr }; }
      case 'comma': yield* this.ev(e.a); return yield* this.ev(e.b);
      case 'cond': return this.truth(yield* this.ev(e.c), e.line) ? yield* this.ev(e.a) : yield* this.ev(e.b);
      case 'logic': { const a = this.truth(yield* this.ev(e.a), e.line); if (e.op === '&&' ? !a : a) return { ty: T.int, v: +a }; return { ty: T.int, v: +this.truth(yield* this.ev(e.b), e.line) }; }
      case 'bin': { const a = yield* this.ev(e.a), b = yield* this.ev(e.b); return this.arith(e.op, a, b, e.line); }
      case 'un': {
        const x = yield* this.ev(e.e); if (e.op === '!') return { ty: T.int, v: +!this.truth(x, e.line) };
        if (!isNum(x.ty)) throw new CErr('type', e.line, 'int', tname(x.ty));
        if (e.op === '~') return { ty: T.int, v: ~x.v }; const y = x.ty === T.char ? { ty: T.int, v: x.v } : x;
        return e.op === '+' ? y : y.ty === T.int ? this.int(-y.v, e.line) : { ty: y.ty, v: -y.v };
      }
      case 'cast': return this.conv(yield* this.ev(e.e), e.ty, e.line, true);
      case 'sizeof': { if (e.ty) return { ty: T.size_t, v: e.ty.size }; if (e.e.k === 'str') return { ty: T.size_t, v: e.e.v.length + 1 }; let t = this.typeOf(e.e); if (!t) t = (yield* this.ev(e.e)).ty; return { ty: T.size_t, v: t.size }; }
      case 'inc': { const l = yield* this.lv(e.e); if (l.isConst) throw new CErr('const_write', e.line, l.name); const o = this.load(l.addr, l.ty, e.line); const n = this.store(l.addr, l.ty, this.arith(e.op[0], o, { ty: T.int, v: 1 }, e.line), e.line); return e.pre ? n : o; }
      case 'assign': {
        const l = yield* this.lv(e.l);
        if (l.isConst) throw new CErr('const_write', e.line, l.name); if (l.ty.k === 'arr') throw new CErr('array_assign', e.line, e.l.name || '');
        let r = yield* this.ev(e.r); if (r.ty.k === 'noret') throw new CErr('no_return', e.line, r.ty.name);
        if (e.op !== '=') r = this.arith(e.op.slice(0, -1), this.load(l.addr, l.ty, e.line), r, e.line);
        return this.store(l.addr, l.ty, r, e.line);
      }
      case 'call': {
        const args = []; for (const a of e.args) { const x = yield* this.ev(a); if (x.ty.k === 'noret') throw new CErr('no_return', e.line, x.ty.name); args.push(x); }
        if (this.prog.protos.has(e.name)) return yield* this.invoke(this.prog.fns.get(e.name), args, e.line);
        return yield* this.lib(e.name, args, e.line);
      }
    }
    throw new CErr('unsupported', e.line, e.k);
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
  * getc() { while (!this.stdin.length) { if (this.eof) return -1; yield 'input'; } return this.stdin.shift(); }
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
      case 'abs': return I(Math.abs(num(0)));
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
      const v = init ? this.raw(addr, ty) : null; let text = '?';
      if (init) text = ty.k === 'char' ? (v === 0 ? "'\\0'" : v === 10 ? "'\\n'" : v >= 32 && v < 127 ? "'" + String.fromCharCode(v) + "'" : String(v)) : ty.k === 'ptr' ? (v === 0 ? 'NULL' : String(v)) : isFlt(ty) ? (Number.isInteger(v) ? v.toFixed(1) : String(+v.toPrecision(7))) : String(v);
      return { addr, size: ty.size, ty: tname(ty), kind: ty.k, v, text, init };
    };
    const vars = f => { const m = new Map(); f.scopes.forEach(s => s.forEach((v, k) => m.set(k + '@' + v.addr, v))); return [...m.values()].map(v => Object.assign(cell(v.addr, v.ty), { name: v.name })); };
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
root.CFox = { VM, CErr, parse, runAll, tname };
if (typeof module !== 'undefined') module.exports = root.CFox;
})(typeof window !== 'undefined' ? window : globalThis);
