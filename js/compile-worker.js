/* Keeps Clang loaded and compiles. Running happens in a separate worker that can be stopped. */
import { runClang } from '../vendor/clang/bundle.js';
self.onmessage = async e => {
  const { id, code, cpp } = e.data, dec = new TextDecoder(); let diag = '';
  const collect = b => { if (b) diag += dec.decode(b, { stream: true }); };
  try {
    const files = await runClang(cpp ? ['clang++', '-std=c++17', '-fno-exceptions', '-Wall', '-Wextra', 'main.cpp', '-o', 'a.wasm'] : ['clang', '-std=c17', '-Wall', '-Wextra', 'main.c', '-o', 'a.wasm'], { [cpp ? 'main.cpp' : 'main.c']: code }, { stdout: collect, stderr: collect, fetchProgress: p => self.postMessage({ id, progress: Math.round(100 * p.doneLength / p.totalLength) }) });
    self.postMessage({ id, wasm: files['a.wasm'], diag });
  } catch (err) { self.postMessage({ id, diag, failed: diag ? '' : String(err && err.message || err) }); }
};
