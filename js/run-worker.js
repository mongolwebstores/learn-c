/* Runs one compiled program with a small WASI layer: text in, text out, and files in memory. */
self.onmessage = async e => {
  const { wasm, input } = e.data, enc = new TextEncoder(), dec = new TextDecoder();
  let mem, out = 0; const files = new Map(), fds = new Map([[0, { data: enc.encode(input), pos: 0 }], [1, {}], [2, {}], [3, { dir: true }]]); let nextFd = 4;
  const dv = () => new DataView(mem.buffer), u8 = () => new Uint8Array(mem.buffer);
  const EXIT = {}; const names = new Proxy({}, { get: (_, n) => n in api ? api[n] : () => 52 });
  const iov = (p, n) => { const r = []; for (let i = 0; i < n; i++) r.push([dv().getUint32(p + i * 8, true), dv().getUint32(p + i * 8 + 4, true)]); return r; };
  const api = {
    args_sizes_get: (a, b) => { dv().setUint32(a, 0, true); dv().setUint32(b, 0, true); return 0; }, args_get: () => 0,
    environ_sizes_get: (a, b) => { dv().setUint32(a, 0, true); dv().setUint32(b, 0, true); return 0; }, environ_get: () => 0,
    clock_time_get: (_, __, p) => { dv().setBigUint64(p, BigInt(Date.now()) * 1000000n, true); return 0; },
    random_get: (p, n) => { crypto.getRandomValues(u8().subarray(p, p + n)); return 0; },
    fd_write: (fd, p, n, r) => {
      const f = fds.get(fd); if (!f) return 8; let t = 0;
      for (const [a, l] of iov(p, n)) { const b = u8().slice(a, a + l); t += l; if (fd <= 2) { out += l; if (out > 60000) { self.postMessage({ flood: true }); throw EXIT; } self.postMessage({ out: b }); } else { const d = new Uint8Array(Math.max(f.file.data.length, f.pos + l)); d.set(f.file.data); d.set(b, f.pos); f.file.data = d; f.pos += l; } }
      dv().setUint32(r, t, true); return 0;
    },
    fd_read: (fd, p, n, r) => { const f = fds.get(fd); if (!f) return 8; const d = f.file ? f.file.data : f.data || new Uint8Array(); let t = 0; for (const [a, l] of iov(p, n)) { const b = d.subarray(f.pos, f.pos + l); u8().set(b, a); f.pos += b.length; t += b.length; if (b.length < l) break; } dv().setUint32(r, t, true); return 0; },
    fd_close: fd => { fds.delete(fd); return 0; },
    fd_seek: (fd, off, wh, r) => { const f = fds.get(fd); if (!f || !f.file) return 70; f.pos = wh === 0 ? Number(off) : wh === 1 ? f.pos + Number(off) : f.file.data.length + Number(off); dv().setBigUint64(r, BigInt(f.pos), true); return 0; },
    fd_fdstat_get: (fd, p) => { const f = fds.get(fd); if (!f) return 8; u8().fill(0, p, p + 24); dv().setUint8(p, f.dir ? 3 : f.file ? 4 : 2); dv().setBigUint64(p + 8, 0xffffffffn, true); dv().setBigUint64(p + 16, 0xffffffffn, true); return 0; }, fd_fdstat_set_flags: () => 0,
    fd_prestat_get: (fd, p) => { if (fd !== 3) return 8; dv().setUint32(p, 0, true); dv().setUint32(p + 4, 1, true); return 0; }, fd_prestat_dir_name: (fd, p) => { u8()[p] = 46; return 0; },
    path_open: (_, __, p, l, of, ___, ____, fl, r) => { const n = dec.decode(u8().slice(p, p + l)); let f = files.get(n); if (!f) { if (!(of & 1)) return 44; f = { data: new Uint8Array() }; files.set(n, f); } if (of & 8) f.data = new Uint8Array(); fds.set(nextFd, { file: f, pos: fl & 1 ? f.data.length : 0 }); dv().setUint32(r, nextFd++, true); return 0; },
    proc_exit: c => { self.postMessage({ code: c }); throw EXIT; }
  };
  try {
    const { instance } = await WebAssembly.instantiate(wasm, { wasi_snapshot_preview1: names }); mem = instance.exports.memory; instance.exports._start(); self.postMessage({ code: 0, end: true });
  } catch (err) { self.postMessage(err === EXIT ? { end: true } : { crash: String(err && err.message || err), end: true }); }
};
