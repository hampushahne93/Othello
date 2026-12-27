// Datormotståndaren. Körs i en egen tråd så att bilden aldrig hackar.
import { Othello, RAYS, name, sq } from '../server/othello.js';
// alla linjer utplattade: för varje ruta och riktning, grannarna i ordning och sedan 64 som stopp
const LN = new Uint8Array(64 * 8 * 8).fill(64), LC = new Uint8Array(64); RAYS.forEach((r, s) => { LC[s] = r.length; r.forEach((l, d) => l.forEach((q, i) => LN[s * 64 + d * 8 + i] = q)); });
const NB = Array.from({ length: 64 }, (_, s) => { const o = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const a = (s & 7) + x, c = (s >> 3) + y; if ((x || y) && a >= 0 && a < 8 && c >= 0 && c < 8) o.push(c * 8 + a); } return o; });
const W = [100, -22, 12, 6, -22, -48, -3, -2, 12, -3, 5, 1, 6, -2, 1, 0], WT = new Int8Array(64); for (let s = 0; s < 64; s++) { const x = s & 7, y = s >> 3; WT[s] = W[(y < 4 ? y : 7 - y) * 4 + (x < 4 ? x : 7 - x)]; }
const ORD = [...Array(64).keys()].sort((a, b) => WT[b] - WT[a]), b = new Int8Array(65), stk = new Uint8Array(4096); let sp = 0, empty = 0, nodes = 0, stopAt = 0, stopped = false, z = 0, z2 = 0;
let sd = 20261228; const rnd = () => { sd ^= sd << 13; sd ^= sd >>> 17; sd ^= sd << 5; return sd; }, Z = Int32Array.from({ length: 128 }, rnd), Y = Int32Array.from({ length: 128 }, rnd), ZT = rnd(), YT = rnd();
const SZ = 1 << 18, t1 = new Int32Array(SZ), t2 = new Int32Array(SZ), tv = new Int16Array(SZ), td = new Int8Array(SZ), tf = new Uint8Array(SZ), tm = new Uint8Array(SZ), hist = new Int32Array(128), sco = Array.from({ length: 80 }, () => new Int32Array(64)), lst = Array.from({ length: 80 }, () => new Uint8Array(64));
const can = (s, c) => { const o = c ^ 1; for (let d = 0, n = LC[s]; d < n; d++) { let p = s * 64 + d * 8, q = LN[p]; if (b[q] !== o) continue; do q = LN[++p]; while (b[q] === o); if (b[q] === c) return true; } return false; };
function make(s, c) { const o = c ^ 1, s0 = sp; for (let d = 0, n = LC[s]; d < n; d++) { const p0 = s * 64 + d * 8; let p = p0; while (b[LN[p]] === o) p++; if (p > p0 && b[LN[p]] === c) while (--p >= p0) { const q = LN[p]; b[q] = c; stk[sp++] = q; z ^= Z[q] ^ Z[q + 64]; z2 ^= Y[q] ^ Y[q + 64]; } } b[s] = c; z ^= Z[s + c * 64]; z2 ^= Y[s + c * 64]; empty--; return sp - s0; }
function undo(s, c, n) { while (n--) { const q = stk[--sp]; b[q] = c ^ 1; z ^= Z[q] ^ Z[q + 64]; z2 ^= Y[q] ^ Y[q + 64]; } b[s] = -1; z ^= Z[s + c * 64]; z2 ^= Y[s + c * 64]; empty++; }
const mob = c => { let n = 0; for (let s = 0; s < 64; s++) if (b[s] === -1 && can(s, c)) n++; return n; }, diff = c => { let n = 0; for (let s = 0; s < 64; s++) if (b[s] !== -1) n += b[s] === c ? 1 : -1; return n; };
const CN = [[0, 1, 8, 9], [7, -1, 8, 6 + 8], [56, 1, -8, 49], [63, -1, -8, 54]];
// fasta brickor längs kanterna, räknat från hörnen
function stable(c) { let n = 0; for (const [k, dx, dy] of CN) { if (b[k] !== c) continue; n++; for (const d of [dx, dy]) for (let i = 1, q = k + d; i < 7 && b[q] === c; i++, q += d) n++; } return n; }
function evaluate(c) {
  const o = c ^ 1; let w = 0, fr = 0; for (let s = 0; s < 64; s++) { const v = b[s]; if (v === -1) continue; let g = WT[s]; for (const q of NB[s]) if (b[q] === -1) { fr += v === c ? -1 : 1; break; } if (v !== c) g = -g; w += g; }
  for (const [k, , , x] of CN) if (b[k] !== -1 && b[x] !== -1) w += b[x] === c ? 46 : -46; // X-rutan är ofarlig när hörnet är taget
  const a = mob(c), m = mob(o), late = empty < 20 ? 1 : 0; if (!a && !m) return fin(diff(c));
  return w * (late ? .7 : 1) + (stable(c) - stable(o)) * 26 + 120 * (a - m) / (a + m + 2) + (a - m) * 5 + fr * 5 + (late ? diff(c) : 0) | 0;
}
const fin = d => d > 0 ? 10000 + d * 10 : d < 0 ? -10000 + d * 10 : 0;
function gen(c, ply, best) { const l = lst[ply], v = sco[ply]; let n = 0; for (const s of ORD) if (b[s] === -1 && can(s, c)) { l[n] = s; v[n++] = s === best ? 1e9 : WT[s] * 40 + Math.min(4000, hist[s + c * 64]); } return n; }
function pick(ply, i, n) { const l = lst[ply], v = sco[ply]; let k = i; for (let j = i + 1; j < n; j++) if (v[j] > v[k]) k = j; const s = l[k]; l[k] = l[i]; const x = v[k]; v[k] = v[i]; v[i] = x; return l[i] = s; }
function search(c, d, al, be, ply, passed) {
  if ((++nodes & 1023) === 0 && performance.now() > stopAt) stopped = true; if (stopped) return 0; if (!empty) return fin(diff(c)); if (d <= 0) return evaluate(c);
  const k1 = c ? z ^ ZT : z, k2 = c ? z2 ^ YT : z2, i0 = k1 & SZ - 1; let best = 64; if (t1[i0] === k1 && t2[i0] === k2) { best = tm[i0]; if (td[i0] >= d) { const v = tv[i0], f = tf[i0]; if (f === 1 || f === 2 && v >= be || f === 3 && v <= al) return v; } }
  const n = gen(c, ply, best); if (!n) return passed ? fin(diff(c)) : -search(c ^ 1, d, -be, -al, ply + 1, true);
  if (empty > 6 && d > 3) { const v = sco[ply], l = lst[ply]; for (let i = 0; i < n; i++) if (v[i] < 1e9) { const s = l[i], f = make(s, c); v[i] -= mob(c ^ 1) * 420; undo(s, c, f); } } // snålast mot motståndaren först
  let bv = -30000, bm = 64; const a0 = al; for (let i = 0; i < n; i++) { const s = pick(ply, i, n), f = make(s, c); let v; if (!i) v = -search(c ^ 1, d - 1, -be, -al, ply + 1, false); else { v = -search(c ^ 1, d - 1, -al - 1, -al, ply + 1, false); if (v > al && v < be) v = -search(c ^ 1, d - 1, -be, -al, ply + 1, false); } undo(s, c, f); if (stopped) return 0; if (v > bv) { bv = v; bm = s; if (v > al) { al = v; if (v >= be) { hist[s + c * 64] += d * d; break; } } } }
  t1[i0] = k1; t2[i0] = k2; tv[i0] = bv; td[i0] = d; tm[i0] = bm; tf[i0] = bv >= be ? 2 : bv > a0 ? 1 : 3; return bv;
}
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
// d = drag framåt, end = räknar ut slutet helt när så många rutor är kvar, noise = hur slarvig den är
export const LEVELS = { easy: { d: 1, end: 0, noise: 95, slip: .2 }, normal: { d: 2, end: 6, noise: 32, slip: .04 }, hard: { d: 5, end: 10, noise: 8 }, master: { d: 60, end: 60, noise: 0, ms: 1600 }, hint: { d: 60, end: 60, noise: 0, ms: 900 } };
// moves = alla drag från starten, t.ex. ['d3', 'c5']. Svar: { move, score } sett från den som lägger
export function think(moves, level, ms) {
  const L = LEVELS[level] ?? LEVELS.normal, g = new Othello(); for (const u of moves) g.play(sq(u)); const root = g.moves(); if (!root.length) return null; const c = g.t; b.set(g.b); b[64] = -1; sp = 0; empty = 0; z = z2 = 0; for (let s = 0; s < 64; s++) if (b[s] === -1) empty++; else { z ^= Z[s + b[s] * 64]; z2 ^= Y[s + b[s] * 64]; }
  if (!moves.length) return { move: name(root[Math.random() * root.length | 0]), score: 0, depth: 0 }; const cap = Math.min(ms ?? 1e9, L.ms ?? 2500); nodes = 0; stopped = false; stopAt = performance.now() + cap; hist.fill(0); t1.fill(0); t2.fill(0); td.fill(-1);
  const D = empty <= L.end ? empty : Math.min(L.d, empty); let best = root[0], bs = 0, depth = 0, sc = null, exact = !L.noise || empty <= L.end, order = [...root].sort((x, y) => WT[y] - WT[x]);
  for (let d = Math.min(D, L.noise && empty > L.end ? D : 1); d <= D; d++) {
    let a = -30000, top = -1; const cur = []; for (const s of order) { const f = make(s, c); let v; if (!exact || !cur.length) v = -search(c ^ 1, d - 1, -30000, exact ? 30000 : 30000, 1, false); else { v = -search(c ^ 1, d - 1, -a - 1, -a, 1, false); if (v > a && !stopped) v = -search(c ^ 1, d - 1, -30000, -a, 1, false); } undo(s, c, f); if (stopped) break; cur.push([s, v]); if (v > a) { a = v; top = s; } }
    if (stopped) { if (top >= 0 && cur.length > 1) { best = top; bs = a; } break; } best = top; bs = a; sc = cur; depth = d; order = [best, ...order.filter(x => x !== best)]; if (root.length === 1 && d > 3) break;
  }
  if (!exact && sc) { if (Math.random() < (L.slip ?? 0)) best = root[Math.random() * root.length | 0]; else { let t = -1e9; for (const [m, v] of sc) { const x = v + gauss() * L.noise; if (x > t) { t = x; best = m; } } } }
  return { move: name(best), score: bs, depth, nodes };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = e => { const { id, moves, level, ms } = e.data; let r = null; try { r = think(moves, level, ms); } catch (x) { console.error(x); } postMessage({ id, ...r }); };
