// Reglerna. Rutor 0–63, a1 = 0 uppe till vänster sett från svart, h8 = 63. Svart = 0, vit = 1, tom = -1
export const name = s => 'abcdefgh'[s & 7] + ((s >> 3) + 1), sq = u => typeof u === 'string' && /^[a-h][1-8]$/.test(u) ? u.charCodeAt(0) - 97 + (u.charCodeAt(1) - 49) * 8 : -1;
// för varje ruta: raka linjer ut åt alla åtta hållen
export const RAYS = Array.from({ length: 64 }, (_, s) => { const o = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dy) continue; const l = []; let x = (s & 7) + dx, y = (s >> 3) + dy; while (x >= 0 && x < 8 && y >= 0 && y < 8) { l.push(y * 8 + x); x += dx; y += dy; } if (l.length > 1) o.push(l); } return o; });
export class Othello {
  constructor() { this.b = new Int8Array(64).fill(-1); this.b[27] = this.b[36] = 1; this.b[28] = this.b[35] = 0; this.t = 0; this.log = []; this.done = false; }
  // brickorna som vänds om c lägger på s, närmast först i varje riktning
  flips(s, c = this.t) { const b = this.b, o = []; if (b[s] !== -1) return o; for (const l of RAYS[s]) { let i = 0; while (i < l.length && b[l[i]] === (c ^ 1)) i++; if (i && i < l.length && b[l[i]] === c) for (let k = 0; k < i; k++) o.push(l[k]); } return o; }
  moves(c = this.t) { const o = []; if (!this.done) for (let s = 0; s < 64; s++) if (this.b[s] === -1 && this.flips(s, c).length) o.push(s); return o; }
  // lägger en bricka. Svarar med de vända rutorna, eller null om draget inte går
  play(s) {
    const f = this.done || !(s >= 0 && s < 64) ? [] : this.flips(s); if (!f.length) return null; const c = this.t; this.b[s] = c; for (const q of f) this.b[q] = c; const e = { s, f, c, pass: false }; this.log.push(e); this.t = c ^ 1;
    if (!this.moves().length) { this.t = c; if (this.moves().length) e.pass = true; else { this.done = true; this.t = c ^ 1; } } return e;
  }
  back() { const e = this.log.pop(); if (!e) return; this.b[e.s] = -1; for (const q of e.f) this.b[q] = e.c ^ 1; this.t = e.c; this.done = false; return e; }
  count() { const n = [0, 0]; for (const v of this.b) if (v >= 0) n[v]++; return n; }
  over() { if (!this.done) return null; const [a, b] = this.count(); return { win: a === b ? null : a > b ? 0 : 1, why: 'slut' }; }
}
