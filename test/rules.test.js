import assert from 'assert'; import { Othello, name, sq } from '../server/othello.js'; import { think } from '../src/engine.js';
// kända antal ställningar för Othello, pass räknas som ett drag
const perft = (g, d) => { if (!d) return 1; if (g.done) return 1; let n = 0; for (const s of g.moves()) { const e = g.play(s); n += e.pass && d > 1 ? perft(g, d - 2) : perft(g, d - 1); g.back(); } return n; };
[4, 12, 56, 244, 1396, 8200, 55092, 390216].forEach((n, i) => assert.equal(perft(new Othello(), i + 1), n, 'djup ' + (i + 1)));
const g = new Othello(); assert.deepEqual(g.moves().map(name), ['d3', 'c4', 'f5', 'e6']); assert.equal(g.play(0), null); assert.equal(sq('i9'), -1); console.log('regler ok');
let passes = 0; for (let i = 0; i < 3000; i++) { const g = new Othello(); while (!g.done) { const l = g.moves(); assert(l.length); if (g.play(l[Math.random() * l.length | 0]).pass) passes++; } assert.equal(g.moves(0).length + g.moves(1).length, 0); assert(g.over()); while (g.log.length) g.back(); assert.deepEqual([...g.count(), g.t], [2, 2, 0]); } assert(passes > 100); console.log('3000 hela partier ok, pass:', passes);
// högre nivå ska slå lägre
const duel = (a, b, n, ms) => { const w = [0, 0, 0]; for (let i = 0; i < n; i++) { const g = new Othello(), m = []; while (!g.done) { const me = g.t === (i & 1) ? 0 : 1, r = think(m, me ? b : a, ms); assert(g.play(sq(r.move)), 'ogiltigt drag'); m.push(r.move); } const o = g.over().win; w[o == null ? 2 : o === (i & 1) ? 0 : 1]++; } console.log(`${a} mot ${b}: ${w[0]}–${w[1]}, ${w[2]} lika`); return w; };
let w = duel('normal', 'easy', 40); assert(w[0] > w[1] * 2); w = duel('hard', 'normal', 30); assert(w[0] > w[1] * 2); w = duel('master', 'hard', 6, 200); assert(w[0] > w[1]);
