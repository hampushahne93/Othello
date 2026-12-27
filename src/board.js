import { Stage, T, V, TOP, ease } from './stage.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { Othello, name, sq } from '../server/othello.js';
const SQ = .0755, F = SQ * 4, FY = TOP + .015, WY = TOP + .026, R = .0308, TH = .0115, TZ = F + .063, OX = F + .044, OZ = F + .112, SL = .0121, DY = FY + TH / 2 + .0003;
const X = s => ((s & 7) - 3.5) * SQ, Z = s => ((s >> 3) - 3.5) * SQ, Q = () => new T.Quaternion(), AX = (x, y, z, a) => Q().setFromAxisAngle(V(x, y, z).normalize(), a), UP = [Q(), AX(1, 0, 0, Math.PI)], jit = (i, k) => Math.sin(i * 12.9898 + k * 78.233) * .5;
// Var ligger alla 64 brickor efter dragen? Varje spelare har 32 i sin låda och lånar av den andra när de tar slut
export function track(moves) {
  const g = new Othello(), left = [32, 32], all = Array.from({ length: 64 }, (_, id) => ({ id, sq: -1, c: id >> 5 })), at = new Map(); const put = (s, c) => { const o = left[c] ? c : c ^ 1, d = all[o * 32 + --left[o]]; d.sq = s; d.c = c; at.set(s, d); return d; };
  for (let s = 0; s < 64; s++) if (g.b[s] >= 0) put(s, g.b[s]); let last = null; for (const u of moves) { const e = g.play(sq(u)); if (!e) break; last = { ...e, d: put(e.s, e.c) }; for (const q of e.f) at.get(q).c = e.c; } return { all, at, g, last };
}
const DEMO = 'f5 d6 c4 f4 c5 f6 g6 c3 d3 b4 e6 c6 b5 e7 f7 h6 a3 e3 f8 g5 d7 b3 c2 a5 b6 c1 a2 a7 a6 a4 b2 b7 g3 a1 a8 c7 c8 b8 g4 e8 d8 h3 b1 f3 d2 d1 e2 e1 g2 h1 f1 g1 f2 g7 h8 g8 h2 h4 h5 h7'.split(' ');
const rr = (w, h, r, x = 0, y = 0, S = T.Shape) => { const s = new S(), a = x - w / 2, b = y - h / 2; s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0); s.lineTo(a + w, b + h - r); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2); s.lineTo(a + r, b + h); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5); return s; };

export class OthelloScene extends Stage {
  async props(L) {
    const M = this.w.M, hi = this.hi, add = (g, m, cast = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; this.root.add(o); return o; }; this.root = new T.Group(); this.scene.add(this.root);
    // ramen i valnöt, med urtag för spelplanen och de två brickrännorna
    const s = rr(2 * OX, 2 * OZ, .016); s.holes.push(rr(2 * F + .006, 2 * F + .006, .004, 0, 0, T.Path)); for (const d of [-1, 1]) s.holes.push(rr(.43, .065, .006, 0, d * TZ, T.Path));
    const wood = new T.ExtrudeGeometry(s, { depth: WY - TOP - .004, bevelEnabled: true, bevelSize: .003, bevelOffset: -.003, bevelThickness: .004, bevelSegments: 4, curveSegments: 8 }), p = wood.attributes.position, u = wood.attributes.uv, nn = wood.attributes.normal; for (let i = 0; i < p.count; i++) u.setXY(i, p.getY(i) * 1.9 + p.getZ(i) * 1.6 * Math.abs(nn.getY(i)) + .13, p.getX(i) * 1.1 + p.getZ(i) * 1.6 * Math.abs(nn.getX(i)) + .37); wood.rotateX(-Math.PI / 2);
    const wal = M.walnut.clone(); wal.color.set(0xb9a297); wal.clearcoat = hi ? .55 : 0; wal.clearcoatRoughness = .18; add(wood, wal).position.y = TOP;
    // spelplanen: djupgrön filt med nedsänkta linjer
    const pg = new T.PlaneGeometry(2 * F + .006, 2 * F + .006).rotateX(-Math.PI / 2), fu = pg.attributes.uv; for (let i = 0; i < 4; i++) fu.setXY(i, fu.getX(i) * .56, fu.getY(i) * .56); const felt = M.felt.clone(); felt.map = null; felt.color.set(0x053a20); felt.sheenColor = new T.Color(0x2f8a58); felt.normalScale = new T.Vector2(.6, .6); add(pg, felt, false).position.y = FY;
    const tex = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const lines = tex(hi ? 2048 : 1024, (x, n) => { const k = n / (2 * F + .006), o = i => (.003 + i * SQ) * k; for (const [c, w, d] of [['rgba(110,190,145,.10)', .0007, .0019], ['rgb(1,6,4)', .0032, 0]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = w * k; for (let i = 0; i < 9; i++) { const q = o(i) + d * k; x.beginPath(); x.moveTo(q, o(0)); x.lineTo(q, o(8)); x.moveTo(o(0), q); x.lineTo(o(8), q); x.stroke(); } for (const a of [2, 6]) for (const b of [2, 6]) { x.beginPath(); x.arc(o(a) + d * k, o(b) + d * k, .0058 * k, 0, 7); x.fill(); } } });
    const lm = add(new T.PlaneGeometry(2 * F + .006, 2 * F + .006).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: lines, transparent: true, depthWrite: false, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 }), false); lm.position.y = FY + .0002; lm.renderOrder = 1;
    // mässingslist runt planen och runda rännor där brickorna står på högkant
    const ring = (w, h, r, t, z) => { const a = rr(w, h, r, 0, z); a.holes.push(rr(w - 2 * t, h - 2 * t, Math.max(.001, r - t), 0, z, T.Path)); add(new T.ShapeGeometry(a, 6).rotateX(-Math.PI / 2), M.brass, false).position.y = WY + .0003; }; ring(2 * F + .014, 2 * F + .014, .006, .0026, 0); for (const d of [-1, 1]) ring(.438, .073, .009, .0022, d * TZ);
    const dark = new T.MeshStandardMaterial({ color: 0x0d3222, roughness: .95, side: T.DoubleSide }); for (const d of [-1, 1]) { const g = new T.CylinderGeometry(.0325, .0325, .43, 28, 1, true, 0, Math.PI).rotateZ(-Math.PI / 2).rotateX(0); const q = g.attributes.position; let up = 0; for (let i = 0; i < q.count; i++) up += q.getY(i); if (up > 0) g.rotateX(Math.PI); add(g, dark, false).position.set(0, TOP + .0335, d * TZ); }
    // bokstäver och siffror
    this.labels = [0, 1].map(w => { const S = .7, t = tex(1024, x => { const k = 1024 / S; x.fillStyle = '#dcb96f'; x.font = '650 31px Bricolage, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 8; i++) { const o = 512 + (i - 3.5) * SQ * k; x.fillText('abcdefgh'[w ? 7 - i : i], o, 512 - (F + .0190) * k); x.fillText(String(w ? 8 - i : i + 1), 512 - (F + .0225) * k, o); } }); const m = add(new T.PlaneGeometry(S, S).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }), false); m.position.y = WY + .0004; m.rotation.y = w ? Math.PI : 0; return m; });
    // en bricka: svart ebonit på ena sidan, benvit på den andra, med rundad kant och en svag ring i ytan
    const h = TH / 2, prof = [[0, h * .93], [R * .60, h * .955], [R * .64, h * .955], [R * .655, h * .89], [R * .68, h * .89], [R * .70, h * .97], [R * .84, h], [R * .92, h * .95], [R * .97, h * .78], [R * .993, h * .5], [R, h * .2], [R, 0]].map(a => new T.Vector2(...a)).reverse();
    const half = (c, flip) => { const g = new T.LatheGeometry(prof, hi ? 56 : 36); if (flip) g.rotateX(Math.PI); const a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set(c, i); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }; const dg = this.dg = mergeGeometries([half([.004, .0045, .005], false), half([.44, .41, .345], true)]);
    const dm = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, specularIntensity: .4, clearcoat: hi ? .3 : 0, clearcoatRoughness: .12, envMapIntensity: .7 }); this.discs = new T.InstancedMesh(dg, dm, 64); this.discs.castShadow = this.discs.receiveShadow = true; this.discs.frustumCulled = false; this.root.add(this.discs);
    this.men = Array.from({ length: 64 }, (_, id) => ({ id, p: { id, sq: -1, c: id >> 5 }, pos: V(), q: Q(), busy: false })); for (const e of this.men) this.place(e);
    const gm = dm.clone(); Object.assign(gm, { transparent: true, opacity: .5, depthWrite: false }); this.ghost = new T.Mesh(dg, gm); this.ghost.visible = false; this.ghost.renderOrder = 6; this.root.add(this.ghost);
    const mat = (f, o = 1) => new T.MeshBasicMaterial({ map: tex(128, f), transparent: true, opacity: o, depthWrite: false, toneMapped: false }), arc = (x, r, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(64, 64, r, 0, 7); x.stroke(); }, dot = (r, c, e) => x => { x.fillStyle = c; x.beginPath(); x.arc(64, 64, r, 0, 7); x.fill(); if (e) arc(x, r, 3, e); };
    this.HM = { last: mat(dot(9, '#ff5a36', 'rgba(60,8,0,.5)')), dot: mat(dot(14, '#ffd27a', 'rgba(20,30,10,.6)'), .9), flip: mat(x => arc(x, 41, 5, '#ffc558'), .95), hint: mat(x => { arc(x, 44, 7, '#6fd0ff'); dot(12, '#6fd0ff')(x); }, 1) };
    this.hg = new T.PlaneGeometry(SQ, SQ).rotateX(-Math.PI / 2); this.marks = new T.Group(); this.root.add(this.marks); this.focus = V(0, TOP, 0); this.anim = 0; this.legal = new Set(); this.hint = null; this.hov = -1; this.calm = 0; this.plane = new T.Plane(V(0, 1, 0), -DY);
  }
  // platsen på brädet, eller på högkant i ägarens ränna
  spot(p) { if (p.sq >= 0) return V(X(p.sq) + jit(p.id, 1) * .0016, DY, Z(p.sq) + jit(p.id, 2) * .0016); const o = p.id >> 5, k = p.id & 31, d = o ? -1 : 1; return V(d * ((k - 15.5) * SL), TOP + .0325, d * TZ); }
  rot(p) { if (p.sq >= 0) return UP[p.c]; const d = p.id >> 5 ? -1 : 1; return AX(0, 0, 1, (Math.PI / 2 + .1 + jit(p.id, 3) * .07) * d * (p.id >> 5 ? -1 : 1)); }
  place(e) { e.pos.copy(this.spot(e.p)); e.q.copy(this.rot(e.p)); e.busy = false; this.dirty = true; }
  run(e, dur, delay, fn, done) { const n = this.anim; e.busy = true; this.tween(dur, k => { if (n !== this.anim) return; fn(k); this.dirty = true; }, () => { if (n !== this.anim) return; this.place(e); done?.(); }, delay); }
  glide(e, dur, delay = 0, arc = .06, done) { const b = this.spot(e.p), q1 = this.rot(e.p); let a, q0; this.run(e, dur, delay, k => { a ??= e.pos.clone(); q0 ??= e.q.clone(); const t = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); e.pos.lerpVectors(a, b, t); e.pos.y += Math.sin(Math.min(1, k * 1.02) * Math.PI) ** .7 * arc; e.q.slerpQuaternions(q0, q1, Math.min(1, t * 1.25)); }, done); }
  // vänd på plats, runt en axel tvärs mot linjen till den lagda brickan
  turn(e, from, delay, done) { const b = this.spot(e.p), q0 = UP[from ^ 0], q1 = Q(), d = e.dir, ax = V(d[1], 0, -d[0]).normalize(); this.run(e, .46, delay, k => { const t = k * k * (3 - 2 * k), y = Math.sin(k * Math.PI); e.pos.set(b.x, b.y + y * .042, b.z); e.q.copy(q1.setFromAxisAngle(ax, Math.PI * t)).multiply(q0); }, done); }
  settle() { this.anim++; this.busy = null; this.calm = 0; for (const e of this.men) if (e.busy) this.place(e); }

  game(S, ev, prev) {
    const tr = this.tr = track(S.moves ?? []), k = ev?.k, seat = S.me >= 0 && S.phase !== 'lobby'; this.root.rotation.y = seat ? S.seats[S.me].color ? Math.PI : 0 : -Math.PI / 2; this.root.updateMatrixWorld(true); const w = seat && !!S.seats[S.me].color; this.labels[0].visible = !w; this.labels[1].visible = w;
    if (!prev || prev.moves?.length !== S.moves.length || k === 'start') this.hint = null;
    if (k === 'move' && prev && prev.moves.length === S.moves.length - 1) this.moved(S, ev, tr);
    else if (!prev || k === 'start' || S.moves.length !== prev.moves.length) { this.settle(); const soft = prev && (k === 'start' && prev.phase !== 'lobby' || k === 'undo'); let i = 0; for (const p of tr.all) { const e = this.men[p.id], o = e.p; e.p = p; if (soft && (o.sq !== p.sq || p.sq >= 0 && o.c !== p.c)) this.glide(e, .45, k === 'undo' ? 0 : i++ * .014, .07, i % 4 < 2 ? () => this.on.sound('put') : null); else this.place(e); } }
    if (S.phase === 'score' && prev?.phase === 'play' && S.result.why === 'slut' && S.result.win != null) this.cheer(S.result.win);
    this.legal = new Set(S.phase === 'play' && S.turn === S.me && S.me >= 0 ? tr.g.moves() : []); this.hov = -1; this.draw(); if (S.phase !== 'play' || k === 'move' || k === 'start') this.idle = 0;
  }
  moved(S, ev, tr) {
    const l = tr.last, own = ev.seat === S.me, P = this.people.get(S.seats[ev.seat].pid)?.p; this.settle(); const e = this.men[l.d.id], turned = new Set(l.f); for (const p of tr.all) { const m = this.men[p.id]; m.p = p; if (m !== e && !turned.has(p.sq)) this.place(m); }
    const far = (l.c ? l.s >> 3 : 7 - (l.s >> 3)) / 7, t0 = own ? .01 : .5, t1 = own ? .4 : 1.0 + far * .62, w = V(), at = () => this.root.localToWorld(w.copy(e.pos)); if (P && !own) { P.carry(at, t0, t1, t1 + .4); this.busy = { seat: ev.seat, at: at().clone() }; const n = this.anim; this.wait(t1 + .4, () => { if (n === this.anim) this.busy = null; }); }
    this.glide(e, t1 - t0, t0, own ? .07 : .085, () => this.on.sound('put')); let end = t1; const sx = l.s & 7, sy = l.s >> 3;
    for (const q of l.f) { const m = this.men[tr.at.get(q).id], dx = (q & 7) - sx, dy = (q >> 3) - sy, n = Math.max(Math.abs(dx), Math.abs(dy)), t = t1 + .03 + (n - 1) * .11; m.dir = [Math.sign(dx), Math.sign(dy)]; m.busy = true; this.turn(m, l.c ^ 1, t, () => this.on.sound('flip')); end = Math.max(end, t + .46); }
    this.calm = this.t + end; this.root.localToWorld(this.focus.set(X(l.s), TOP, Z(l.s)));
  }
  // vinnarens brickor hoppar till i en våg
  cheer(c) { const n = this.anim; this.wait(Math.max(0, this.calm - this.t) + .45, () => { if (n !== this.anim) return; for (const e of this.men) if (e.p.sq >= 0 && e.p.c === c) { const b = this.spot(e.p); this.run(e, .42, ((e.p.sq & 7) + (e.p.sq >> 3)) * .055, k => { e.pos.y = b.y + Math.sin(k * Math.PI) * .03; }); } }); }
  draw() {
    const S = this.S, o = []; if (!S || !this.tr) return; const l = this.tr.last, top = DY + TH / 2 + .0006; if (l && S.phase !== 'lobby') o.push([l.s, 'last', top]); for (const s of this.legal) if (s !== this.hov && s !== this.hint) o.push([s, 'dot', FY + .0008]); if (this.hint != null && this.hint !== this.hov) o.push([this.hint, 'hint', FY + .0008]); if (this.hov >= 0) for (const q of this.tr.g.flips(this.hov)) o.push([q, 'flip', top]);
    const c = this.marks.children; while (c.length < o.length) this.marks.add(new T.Mesh(this.hg, this.HM.last)); c.forEach((m, i) => { const q = o[i]; m.visible = !!q; if (!q) return; m.material = this.HM[q[1]]; m.position.set(X(q[0]), q[2], Z(q[0])); m.renderOrder = 5; });
  }
  setHint(u) { this.hint = u ? sq(u) : null; this.draw(); }
  // rutan under pekaren
  under() { if (this.mouse.x > 2) return -1; const p = V(); this.ray.setFromCamera(this.mouse, this.cam); if (!this.ray.ray.intersectPlane(this.plane, p)) return -1; this.root.worldToLocal(p); const x = Math.floor(p.x / SQ + 4), y = Math.floor(p.z / SQ + 4); return x >= 0 && x < 8 && y >= 0 && y < 8 ? y * 8 + x : -1; }
  press() { return false; } drag() { } drop() { }
  tap() { const s = this.under(); if (s < 0) return; if (this.legal.has(s)) { this.legal = new Set(); this.hov = -1; this.hint = null; this.draw(); this.on.move(name(s)); } else this.on.miss?.(s); }
  board(dt) {
    const S = this.S; if (!S || !this.tr) return; if (S.demo && this.mode === 'menu') this.demo(dt);
    const s = this.mode === 'play' && this.legal.size && this.t > this.calm ? this.under() : -1, hov = this.legal.has(s) ? s : -1; if (hov !== this.hov) { this.hov = hov; this.draw(); } this.marks.visible = this.t > this.calm; this.r.domElement.style.cursor = hov >= 0 ? 'pointer' : 'grab';
    this.ghost.visible = hov >= 0; if (hov >= 0) { this.ghost.position.set(X(hov), DY + .004, Z(hov)); this.ghost.quaternion.copy(UP[this.tr.g.t]); }
    if (this.dirty) { const m = new T.Matrix4(), one = V(1, 1, 1); for (const e of this.men) this.discs.setMatrixAt(e.id, m.compose(e.pos, e.q, one)); this.discs.instanceMatrix.needsUpdate = true; this.dirty = false; }
    // den som tänker länge tar sig om hakan
    if (S.phase === 'play' && S.turn != null) { this.idle = (this.idle ?? 0) + dt; const e = this.people.get(S.seats[S.turn]?.pid); if (this.idle > 5 && e?.p && !e.own) { this.idle = -14 - Math.random() * 10; e.p.ponder(); } }
  }
  demo(dt) { this.dt = (this.dt ?? 2) - dt; if (this.dt > 0 || !this.people.size || [...this.people.values()].some(e => !e.p)) return; this.dt = 3 + Math.random() * 2; const S = this.S, n = S.moves.length, m = n >= DEMO.length ? [] : DEMO.slice(0, n + 1); const c = track(S.moves).g.t; this.sync({ ...S, seq: S.seq - 1, moves: m, turn: track(m).g.t, ev: m.length ? { k: 'move', u: m[n], seat: c } : { k: 'start' } }); }
}
export const demoMoves = DEMO.slice(0, 22);
