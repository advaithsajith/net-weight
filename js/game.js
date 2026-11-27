'use strict';
/* NET WEIGHT (Hanging Weight, part three, the good timeline) — Hans is out. The Shrink came with him. Greta's flat keeps turning into the plant. */
(function () {
  const T = HW.T, W = HW.W, H = HW.H, c = HW.c, A = HW.A, U = HW.U, B = HW.B;
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let M, PU;
  HW.D = { see: 1, susp: 1, spd: 1, wind: 1, stun: 1, pit: 8, mercy: 1 };
  const P = HW.P = { x: 0, z: 0, yaw: 0, pitch: 0, tyaw: 0, tpitch: 0, eye: 1.62, vx: 0, vz: 0, stam: 100, exhaust: false, regenT: 0, flash: true, bob: 0, speed: 0, stepAcc: 0, fd: new THREE.Vector3(0, 0, -1), hidden: false, run: false };
  const S = HW.S = { mode: 'load', step: 0, corr: 8, hunger: 70, cured: false, greta: false, F: {}, timers: [], subQ: [], subT: 0, hintT: 0, objT: 0, holdT: 0, cur: null, t: 0, fade: 0, nolock: false, sens: 1, mx: 0, mIn: false, target: null, crT: 0, trail: [], white: 0, inc: 0 };
  const Hl = { x: 0, z: 0, yaw: 0, on: false, rig: null, nx: 0, nz: 0, thinkT: 0, t: 0, wait: 0 };     // the foreman, who is not there
  const Gr = { x: 0, z: 0, yaw: 0, on: false, rig: null, nx: 0, nz: 0, thinkT: 0 };                     // Greta
  const Hb = { x: 0, z: 0, on: false, rig: null, t: 0 };                                                // Hans, at the end of the bad road
  const K = {};
  const tileOf = v => Math.floor(v / T);
  function zoneAt(x, z) { const k = M.zat(tileOf(x), tileOf(z)); return k ? HW.ZONES[k] : null; }
  const after = (s, fn) => S.timers.push({ t: s, fn });
  function look(y, p) { P.yaw = P.tyaw = y; if (p !== undefined) P.pitch = P.tpitch = p; }
  function pan(x, z) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); return { pan: clamp((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / (d + 0.6), -1, 1), gain: clamp(1 - d / 20, 0, 1), d }; }
  HW.pan = (x, z) => pan(x, z); HW.beamOn = () => false; HW.game = { onSpotted() { }, onLost() { }, hurt() { }, pulledOut() { }, guardUp() { return false; }, onPit() { }, onClimb() { } };
  const store = { set(k, v) { try { localStorage.setItem('hw.' + k, v); } catch (e) { } }, get(k) { try { return localStorage.getItem('hw.' + k); } catch (e) { return null; } } };

  // ---------- UI ----------
  const COL = { GRETA: '#c8a0a8', HANS: '#8fb4d8', 'THE LINE': '#c83a30', POLICE: '#7090d0' };
  function say(lines, who) { (Array.isArray(lines) ? lines : [lines]).forEach(l => S.subQ.push({ who: who || '', text: l })); }
  function hint(t, s) { const h = $('hint'); h.textContent = t; h.style.opacity = 1; S.hintT = s || 7; }
  function objective(t) { const o = $('obj'); o.children[0].textContent = S.greta ? 'GRETA' : 'HANS'; o.children[1].textContent = t; o.style.opacity = 1; S.objT = 9; }
  function updSubs(dt) {
    if (S.subT > 0) { S.subT -= dt; if (S.subT <= 0) $('sub').innerHTML = ''; }
    else if (S.subQ.length) { const s = S.subQ.shift(); S.subT = (1.9 + s.text.length * 0.05) * (S.subQ.length > 2 ? 0.7 : 1); $('sub').innerHTML = (s.who ? '<i style="color:' + (COL[s.who] || '#9aa68a') + '">' + s.who + ':</i> ' : '') + s.text; const n = Math.min(24, 4 + (s.text.length >> 2)); if (s.who === 'THE LINE') { A.whisper(0, 0.6); A.squelch(0.3); } else if (s.who) A.radio(n); }
    if (S.hintT > 0) { S.hintT -= dt; if (S.hintT <= 0) $('hint').style.opacity = 0; }
    if (S.objT > 0) { S.objT -= dt; if (S.objT <= 0) $('obj').style.opacity = 0.5; }
  }
  function showPaper(html, cls, done) { const sh = $('sheet'); sh.className = 'sheet' + (cls ? ' ' + cls : ''); sh.innerHTML = html; $('paper').classList.add('show'); S.mode = 'paper'; S.paperDone = done || null; A.paper(); }
  function closePaper() { $('paper').classList.remove('show'); S.mode = 'play'; A.paper(); const f = S.paperDone; S.paperDone = null; if (f) f(); }
  function card(title, sub, done) { $('cardT').textContent = title; $('cardS').textContent = sub; $('card').classList.add('show'); S.mode = 'card'; S.cardDone = done; A.punch(); unlockPtr(); }
  function closeCard() { $('card').classList.remove('show'); S.mode = 'play'; lockPtr(); const f = S.cardDone; S.cardDone = null; if (f) f(); }
  let meters;
  function mkMeters() { meters = document.createElement('div'); meters.style.cssText = 'position:absolute;left:2.2em;bottom:2.3em;font-size:0.68em;letter-spacing:0.18em;color:#8a8474;line-height:1.9'; meters.innerHTML = 'HUNGER <span style="display:inline-block;width:9em;height:0.5em;background:rgba(216,210,192,0.14);vertical-align:middle"><i id="mH" style="display:block;height:100%;background:#b8b4a0"></i></span><br>THE SHRINK <span style="display:inline-block;width:9em;height:0.5em;background:rgba(200,58,48,0.16);vertical-align:middle"><i id="mC" style="display:block;height:100%;background:#c83a30"></i></span>'; $('hud').appendChild(meters); }

  // ---------- world ----------
  let crumbs = [], grinder, furnaceMesh, dish, growths = [];
  function mkRig(model) {
    const md = HW.MODELS[model], mat = HW.dynMat('m_' + model), root = new THREE.Group(), R = {};
    const pv = n => md.parts[n].pivot;
    const add = (n, par) => { const o = new THREE.Mesh(HW.partGeo(model, n), mat); o.frustumCulled = false; const a = pv(n), b = par ? pv(par) : [0, 0, 0]; o.position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); (par ? R[par] : root).add(o); R[n] = o; };
    add('hips'); add('torso', 'hips'); add('head', 'torso'); for (const s of ['R', 'L']) { add('uarm' + s, 'torso'); add('farm' + s, 'uarm' + s); add('thigh' + s, 'hips'); add('shin' + s, 'thigh' + s); }
    const hy = pv('hips')[1]; let ph = 0;
    return { root, mat, pose(dt, speed, t) { const sw = Math.min(1, speed / 1.6); ph += dt * (1.8 + speed * 1.8); const s = Math.sin(ph), co = Math.cos(ph); R.thighR.rotation.x = -s * 0.6 * sw; R.thighL.rotation.x = s * 0.6 * sw; R.shinR.rotation.x = Math.max(0, co) * 0.8 * sw; R.shinL.rotation.x = Math.max(0, -co) * 0.8 * sw; R.hips.position.y = hy + Math.abs(co) * 0.03 * sw; R.uarmR.rotation.x = s * 0.5 * sw; R.uarmL.rotation.x = -s * 0.5 * sw; R.farmR.rotation.x = R.farmL.rotation.x = speed > 3.6 ? -1.1 : -0.2; R.head.rotation.y = Math.sin(t * 0.8) * 0.2; } };
  }
  function shr(part, sc) { const m = new THREE.Mesh(HW.partGeo('shrink', part), HW.dynMat('m_shrink')); m.frustumCulled = false; m.scale.setScalar(sc || 1); m.visible = false; HW.scene.add(m); return m; }
  function inter(id, x, y, z, label, hold, r, opt) { const o = { id, x, y, z, label, hold: hold || 0, r: r || 2.0, on: false, opt: !!opt }; M.INT.push(o); return o; }
  const EAT = [[26, 13.5], [38, 14.9], [14, 12.4], [24.5, 24.5], [41.2, 35.6]];
  function buildDynamic() {
    const sc = HW.scene, hp = M.hopper;
    for (const d of M.doors) {
      d.ns = !!(M.zat(d.x, d.z - 1) && M.zat(d.x, d.z + 1));
      const tex = d.kind === 'gate' ? 'gate' : d.kind === 'cold' ? 'doorcold' : 'door';
      const g = HW.dynGroup(() => { if (d.ns) B.box(tex, T / 2, 1.1, 0, T - 0.04, 2.2, 0.07, 0, 'fit'); else B.box(tex, 0, 1.1, T / 2, 0.07, 2.2, T - 0.04, 0, 'fit'); });
      g.position.set(d.ns ? d.wx - T / 2 : d.wx, 0, d.ns ? d.wz : d.wz - T / 2); sc.add(g); d.mesh = g;
      d.locked = (d.id === 'exit' || d.id === 'knock') ? 'That is a wall. Greta’s wall. There was never a door there.' : null;
      d.int = { id: 'door', x: d.wx, y: 1.1, z: d.wz, r: 1.75, label: 'OPEN', hold: 0, on: true, door: d }; M.INT.push(d.int);
    }
    for (let i = 0; i < 8; i++) { const g = HW.dynGroup(() => B.decal('crumb', 0, 0, 0.34, i * 1.3, 0.02), { emis: 0.7 }); g.visible = false; sc.add(g); crumbs.push(g); }
    grinder = new THREE.Group(); grinder.position.set(hp.x, -1.02, hp.z); const gm = HW.dynMat('m_grinder'); grinder.userData.m = gm;
    for (const n of ['augerA', 'augerB', 'bed']) { const me = new THREE.Mesh(HW.partGeo('grinder', n), gm), pv = HW.MODELS.grinder.parts[n].pivot; me.position.set(pv[0], pv[1], pv[2]); me.frustumCulled = false; grinder.add(me); }
    sc.add(grinder);
    furnaceMesh = HW.dynGroup(() => B.card('fire', 0, -0.5, 0, 1.3, 1.0, -1.571), { emis: 0.7 }); furnaceMesh.position.set(M.furnace.x - 0.04, M.furnace.y, M.furnace.z); sc.add(furnaceMesh);
    Hl.rig = HW.makeRig(0xc8d8c8); Hl.rig.root.visible = false; sc.add(Hl.rig.root);
    Hb.rig = HW.makeRig(0xd8c8b8); Hb.rig.root.visible = false; sc.add(Hb.rig.root);
    Gr.rig = mkRig('greta'); Gr.rig.root.visible = false; sc.add(Gr.rig.root);
    const km = HW.dynMat('m_kit'); dish = new THREE.Mesh(HW.partGeo('kit', 'dish'), km); dish.frustumCulled = false; dish.scale.setScalar(1.6); dish.position.set(M.furnace.x - 0.75, 0.02, M.furnace.z); dish.visible = false; sc.add(dish);
    [[7.6, 27.3], [18.5, 28], [36.5, 30], [30, 32.5], [22, 24], [40, 30], [35, 20]].forEach((g, i) => { const m = shr(i % 2 ? 'node' : 'tendril', i % 2 ? 1.2 : 1.3); m.position.set(c(g[0]), 0.03, c(g[1])); if (!(i % 2)) m.rotation.set(Math.PI / 2, 0, i); growths.push(m); });
    for (const o of M.INT) if (!o.door) o.on = false;
    inter('sample', c(42), 1.0, c(28.2), 'TAKE A SAMPLE FROM YOUR OWN ARM', 1.5, 1.9);
    inter('culture', c(14), 1.2, c(11), 'SCRAPE THE GREY PATCH OFF THE OLD CARCASS', 1.5, 2.1);
    inter('incubate', M.furnace.x - 0.75, 0.6, M.furnace.z, 'SET THE DISH BY THE PILOT LIGHT', 1.0, 2.1);
    inter('draw', M.furnace.x - 0.75, 0.4, M.furnace.z, 'DRAW IT UP INTO THE SYRINGE', 1.2, 2.1);
    inter('inject', 0, 1.2, 0, 'INJECT', 3, 1.2);
    inter('greta', 0, 1.3, 0, 'TAKE HER HAND', 0.4, 2.2);
    inter('kill', 0, 1.3, 0, 'IT IS NOT HIM. DO IT.', 1.1, 3.0);
    EAT.forEach((e, i) => inter('eat' + i, c(e[0]), 1.4, c(e[1]), 'EAT', 1.2, 2.3, true));
  }
  const intr = id => M.INT.find(o => o.id === id);
  const STEPS = [
    { o: 'It is 22:00 and the flat is the plant again. Your bench is where the foreman’s office was.', i: ['sample'] },
    { o: 'Something was eating it in the freezer. The grey patch on the carcass nobody would touch.', i: ['culture'] },
    { o: 'It wants warmth to grow. The pilot light, in rendering.', i: ['incubate'] },
    { o: 'Stay near the dish. Stay yourself.', i: [] },
    { o: 'It has taken. Draw it up.', i: ['draw'] },
    { o: 'Inject it. HOLD E. It will not want you to.', i: ['inject'] },
    { o: 'Greta is in the hall. Go to her.', i: ['greta'] },
    { o: 'Get out of the building. Stay with her.', i: [], t: [7, 39] }
  ];
  function retarget() { const o = M.INT.find(o => o.on && !o.door && !o.opt && o.id !== 'inject'); S.target = o ? [tileOf(o.x), tileOf(o.z)] : STEPS[S.step].t || null; S.crT = 0; }
  function go(n) { S.step = n; const st = STEPS[n]; objective(st.o); for (const o of M.INT) if (!o.door) o.on = o.opt && !S.cured && !S.greta; st.i.forEach(id => intr(id).on = true); retarget(); }
  function useInt(o) {
    if (o.door) { const d = o.door; if (d.locked) { say(d.locked, ''); A.rattle(0); return; } d.want = d.want ? 0 : 1; A.latch(0); if (d.want) A.creak(0, 0.08); return; }
    const id = o.id;
    if (id.slice(0, 3) === 'eat') { if (S.t < (o.cool || 0)) return say(['Not that one again. Not yet.'], ''); o.cool = S.t + 25; S.hunger = Math.min(100, S.hunger + 55); S.corr += 9; A.squelch(0.9); S.white = 0.3; say([['It tastes of nothing and I want all of it.', 'Raw. I ate it raw. I’m a food scientist.', 'It isn’t me that’s hungry.'][(S.F.ate = (S.F.ate || 0) + 1) % 3]], ''); if (S.F.ate === 1) say(['Hans, that’s Sunday’s joint. It’s not even defrosted. Hans.'], 'GRETA'); return; }
    if (id === 'sample') return showPaper('YOUR BENCH. Greta’s desk, really. Your microscope from college.\n\nThe sample from your forearm is not all yours. Muscle cells, yours. Between them, cattle cells, dividing. Turning toward the lamp.\n\nYou weigh 61.2 kg. You have weighed 61.2 kg since you left.\n\nSecond year, meat microbiology: nothing that grows on muscle is ever alone on it. Whatever eats, something eats.\n\nThere was a carcass in the freezer at Dunmore that the day shift would not touch. It had a grey patch on it, and nothing else would grow there.\n\nNothing.', '', () => { say(['You’re at my desk. You’ve cut your arm. Hans, look at me.'], 'GRETA'); go(1); });
    if (id === 'culture') { A.chop(); S.F.dish = true; say(['A grey mould. It has eaten a hole clean through the meat and left the bone white.'], ''); say(['That’s the freezer drawer, love. You’re scraping the ice. …What is that?'], 'GRETA'); return go(2); }
    if (id === 'incubate') { dish.visible = true; A.click(); S.inc = 0; go(3); Hl.wait = 4; hint('Stay within a few steps of the dish while it grows. He is not real. He can still hurt you.', 9); return; }
    if (id === 'draw') { dish.visible = false; A.click(); say(['One dose. If I’m wrong it eats me instead. I’m not wrong.'], ''); return go(5); }
    if (id === 'inject') { S.cured = true; A.sting(true); A.scream(0.6, 0); S.white = 1; Hl.on = false; say(['short', 'sh'], 'THE LINE'); say(['It’s cold. It’s going cold all the way up. …I can feel my own weight.'], ''); after(5, () => { say(['OPEN UP. Police. We’ve had a report about this address.'], 'POLICE'); say(['Hans! They’re on the stairs. Somebody rang about the smell. Come here, come to me.'], 'GRETA'); Gr.on = true; Gr.x = c(7.5); Gr.z = c(33.4); go(6); }); for (const x of M.INT) if (x.opt) x.on = false; o.on = false; S.target = null; return; }
    if (id === 'greta') { o.on = false; Gr.follow = true; say(['You’re warm. You’re actually warm. Don’t let go.'], 'GRETA'); return go(7); }
    if (id === 'kill') { A.chop(); A.scream(0.9, 0); S.white = 1; Hb.on = false; S.mode = 'scene'; after(3, () => ending('butcher')); return; }
  }
  function turn() {
    if (S.F.turned) return; S.F.turned = true; S.mode = 'scene'; for (const k in K) K[k] = false; A.sting(true); A.squelch(1); S.white = 1; for (const o of M.INT) if (!o.door) o.on = false; Hl.on = false; S.target = null;
    say(['made weight'], 'THE LINE'); say(['I’m sorry, Gret. I was nearly there. I could see how it worked.'], 'HANS');
    after(9, () => { S.greta = true; S.mode = 'play'; S.fade = 0; P.x = c(7.5); P.z = c(34.6); look(0, 0); Hb.on = true; Hb.x = c(7.5); Hb.z = c(26.2); const d = M.doors.find(d => d.id === 'lockroom'); d.open = d.want = 1; objective('He is coming down the hall with butcher paper over his face. You have the kitchen knife.'); intr('kill').on = true; say(['Hans? Hans, say something. Say my name.'], ''); });
  }
  const END = {
    cure: ['NET WEIGHT', 'They sealed the building behind you. Men in white suits carried things out of the flat in drums for nine days.<br><br>Three years on you have a book with both your names on it, and a flat with a window that faces the river. He weighs seventy-four kilos. He weighs himself every morning anyway.<br><br>On a Tuesday the radio says a rendering plant in another county has shut, with eleven off sick.<br><br>He puts his coffee down.<br><br><span style="color:#c83a30">THE TRUE ENDING OF THE GOOD TIMELINE. It was never only Dunmore.</span>'],
    butcher: ['HANGING WEIGHT', 'He did not say your name. He had paper over his face, torn from the roll in the kitchen drawer, and he was holding the scale from the bathroom.<br><br>You had one brother. You carried him out of that building on your back.<br><br>It took one cut, the way he had told you it would if it came to it. Cutting only kills the host.<br><br>You know that. You sit down on the hall floor anyway.<br><br><span style="color:#c83a30">THE BAD ENDING. He was one dose short.</span>']
  };
  function ending(kind) { S.mode = 'end'; store.set('net.ending', kind); unlockPtr(); Hl.on = false; Hb.on = false; $('endH').textContent = END[kind][0]; $('endTxt').innerHTML = END[kind][1]; $('end').classList.add('show'); meters.style.display = 'none'; }

  // ---------- who else is in the flat ----------
  const dP = new Int16Array(W * H), dC = new Int16Array(W * H), q = new Int32Array(W * H), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function bfs(tx, tz, d) { d.fill(-1); if (!M.inb(tx, tz)) return; let h = 0, t = 0; const s = tz * W + tx; d[s] = 0; q[t++] = s; while (h < t) { const i = q[h++], x = i % W, z = (i / W) | 0; for (const [ax, az] of N4) { const nx = x + ax, nz = z + az; if (!M.inb(nx, nz)) continue; const j = nz * W + nx; if (d[j] < 0 && HW.aiPass(nx, nz)) { d[j] = d[i] + 1; q[t++] = j; } } } }
  function stepTo(e, d, stopAt) { const tx = tileOf(e.x), tz = tileOf(e.z), here = d[tz * W + tx]; if (here >= 0 && here <= stopAt) { e.nx = e.x; e.nz = e.z; return here; } for (const [ax, az] of N4) { const j = (tz + az) * W + tx + ax; if (M.inb(tx + ax, tz + az) && d[j] >= 0 && (here < 0 || d[j] < here)) { e.nx = c(tx + ax); e.nz = c(tz + az); break; } } return here; }
  function moveE(e, spd, dt) { const mx = e.nx - e.x, mz = e.nz - e.z, ml = Math.hypot(mx, mz); if (ml > 0.05) { const st = Math.min(ml, spd * dt); e.x += mx / ml * st; e.z += mz / ml * st; e.yaw = Math.atan2(mx, mz); return spd; } return 0; }
  function openFor(e) { const dr = M.doorAt[M.idx(tileOf(e.nx), tileOf(e.nz))]; if (dr && dr.open < 1 && !dr.locked) dr.open = dr.want = 1; }
  function updOthers(dt) {
    // the foreman: only while the dish grows
    let r = Hl.rig; if (S.step === 3 && !Hl.on) { Hl.wait -= dt; if (Hl.wait <= 0) { Hl.on = true; const far = [[39, 40.5], [39, 33.5], [43, 39]].sort((a, b) => Math.hypot(c(b[0]) - P.x, c(b[1]) - P.z) - Math.hypot(c(a[0]) - P.x, c(a[1]) - P.z))[0]; Hl.x = c(far[0]); Hl.z = c(far[1]); A.sting(false); } }
    if (Hl.on && Math.hypot(P.x - dish.position.x, P.z - dish.position.z) > 13) { Hl.on = false; Hl.wait = 3; } r.root.visible = Hl.on; if (Hl.on) { Hl.t += dt; if (Math.hypot(P.x - Hl.x, P.z - Hl.z) < 1.05) { Hl.on = false; Hl.wait = 5; S.corr += 10; S.white = 0.8; A.squelch(1); A.scream(0.5, 0); say(['He went through me. He isn’t there. It still took something.'], ''); } else { Hl.thinkT -= dt; if (Hl.thinkT <= 0) { Hl.thinkT = 0.25; bfs(tileOf(P.x), tileOf(P.z), dC); if (stepTo(Hl, dC, 0) === 0) { Hl.nx = P.x; Hl.nz = P.z; } } const sp = moveE(Hl, 2.6, dt); r.root.position.set(Hl.x, 0, Hl.z); r.root.rotation.y = Hl.yaw; r.pose(dt, sp, 'walk', -1, Hl.t); for (const m of r.mats) m.uniforms.uAmb.value.set(0.12, 0.14, 0.12); Hl.sT = (Hl.sT || 0) - dt; if (Hl.sT <= 0) { Hl.sT = 0.5; const pn = pan(Hl.x, Hl.z); A.step('conc', 0.3 * pn.gain * pn.gain, pn.pan, true); } } }
    // Greta
    const g = Gr.rig; g.root.visible = Gr.on; if (Gr.on) { let sp = 0; if (Gr.follow) { Gr.thinkT -= dt; if (Gr.thinkT <= 0) { Gr.thinkT = 0.2; bfs(tileOf(P.x), tileOf(P.z), dC); stepTo(Gr, dC, 1); } sp = moveE(Gr, P.run ? 4.8 : 3.3, dt); openFor(Gr); } else { intr('greta').x = Gr.x; intr('greta').z = Gr.z; } if (!sp) Gr.yaw = Math.atan2(P.x - Gr.x, P.z - Gr.z); g.root.position.set(Gr.x, 0, Gr.z); g.root.rotation.y = Gr.yaw; g.pose(dt, sp, S.t); const a = HW.ambAt(Gr.x, Gr.z); g.mat.uniforms.uAmb.value.set(a[0] + 0.08, a[1] + 0.07, a[2] + 0.07); }
    // Hans, the other way
    const b = Hb.rig; b.root.visible = Hb.on; if (Hb.on) { Hb.t += dt; const dz = P.z - Hb.z, dx = P.x - Hb.x, l = Math.hypot(dx, dz); if (l < 1.0) { Hb.on = false; S.mode = 'dead'; A.scream(1, 0); unlockPtr(); return card('NOT YET', 'YOU COULD NOT. HE WEIGHS YOU.', () => { Hb.on = true; Hb.x = c(7.5); Hb.z = c(26.2); P.x = c(7.5); P.z = c(34.6); look(0, 0); }); } const hs = K.KeyE && S.cur && S.cur.id === 'kill' ? 0.25 : 1.15; Hb.x += dx / l * hs * dt; Hb.z += dz / l * hs * dt; b.root.position.set(Hb.x, 0, Hb.z); b.root.rotation.y = Math.atan2(dx, dz); b.pose(dt, 1.15, 'walk', -1, Hb.t); for (const m of b.mats) m.uniforms.uAmb.value.set(0.1, 0.09, 0.08); const k = intr('kill'); k.x = Hb.x; k.z = Hb.z; }
  }

  // ---------- player ----------
  const ROOMS = { reception: 'You’re in the hall, Hans. It’s just the hall.', lockers: 'That’s your room. Those are coats. They aren’t lockers.', corridor: 'It’s a landing. It is four steps long. Why are you walking so far?', cutting: 'The kitchen. Put the knife down, love.', cooler: 'You’ve got the fridge open again. You’re letting the cold out.', killfloor: 'It’s the bathroom. The bath is not a pit. Come away from it.', office: 'My desk. Mind my papers.', render: 'The boiler cupboard? What do you want in there?', freezer: 'That’s the freezer drawer.' };
  function pickInt() {
    let best = null, bs = 1e9; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    for (const o of M.INT) { if (!o.on) continue; const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz); if (d > o.r) continue; const dot = (dx * fx + dz * fz) / (d + 1e-4); if (d > 0.55 && dot < 0.5) continue; if (!o.door && !M.losTiles(P.x, P.z, o.x, o.z)) continue; const sc = d - dot * 0.9 + (o.door ? 0.35 : 0) - (o.id === 'inject' ? -3 : o.id === 'kill' ? 5 : 0); if (sc < bs) { bs = sc; best = o; } }
    return best;
  }
  function updInteract(dt) {
    const inj = intr('inject'); if (inj.on) { inj.x = P.x; inj.z = P.z; inj.hold = 2.5 + S.corr * 0.03; }
    const pr = $('prompt'), o = pickInt(); if (o !== S.cur) { S.cur = o; S.holdT = 0; }
    if (!o) { pr.style.display = 'none'; return; }
    if (o.door) o.label = o.door.locked ? 'TRY DOOR' : o.door.want ? 'CLOSE' : 'OPEN';
    pr.style.display = 'block'; pr.children[1].textContent = (o.hold ? 'HOLD — ' : '') + o.label; const bar = pr.children[2];
    if (o.hold) { bar.style.display = 'block'; if (K.KeyE) { S.holdT += dt; if (o === inj) { S.corr += dt * 1.2; S.white = Math.max(S.white, 0.25); } if (S.holdT >= o.hold) { S.holdT = 0; K.KeyE = false; useInt(o); return; } } else S.holdT = Math.max(0, S.holdT - dt * 2); bar.firstChild.style.width = (100 * S.holdT / o.hold) + '%'; } else bar.style.display = 'none';
  }
  function updPlayer(dt) {
    if (K.ArrowLeft) P.tyaw += dt * 2.2; if (K.ArrowRight) P.tyaw -= dt * 2.2;
    if (S.nolock && S.mIn && Math.abs(S.mx) > 0.8 && document.pointerLockElement !== $('view')) P.tyaw -= Math.sign(S.mx) * (Math.abs(S.mx) - 0.8) / 0.2 * 2.6 * dt;
    const k = Math.min(1, dt * 20); P.yaw += (P.tyaw - P.yaw) * k; P.pitch += (P.tpitch - P.pitch) * k;
    let mx = 0, mz = 0; if (K.KeyW) mz += 1; if (K.KeyS) mz -= 1; if (K.KeyD) mx += 1; if (K.KeyA) mx -= 1;
    const run = P.run = !!(K.ShiftLeft || K.ShiftRight) && mz > 0 && !P.exhaust; const sp = (run ? 4.6 : 3.1) * (S.hunger < 15 && !S.cured && !S.greta ? 0.75 : 1);
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
    let tx = fx * mz + rx * mx, tz = fz * mz + rz * mx; const tl = Math.hypot(tx, tz); if (tl > 0) { tx = tx / tl * sp; tz = tz / tl * sp; }
    P.vx += (tx - P.vx) * Math.min(1, dt * 10); P.vz += (tz - P.vz) * Math.min(1, dt * 10);
    const ox = P.x, oz = P.z, r = HW.collide(P.x + P.vx * dt, P.z + P.vz * dt, 0.27); P.x = r[0]; P.z = r[1];
    const moved = Math.hypot(P.x - ox, P.z - oz); P.speed = moved / dt;
    if (run && P.speed > 2) { P.stam -= 13 * dt; P.regenT = 1.1; if (P.stam <= 0) { P.stam = 0; P.exhaust = true; } } else { P.regenT -= dt; if (P.regenT <= 0) P.stam = Math.min(100, P.stam + 12 * dt); if (P.stam > 30) P.exhaust = false; }
    P.stepAcc += moved; if (P.stepAcc > (run ? 1.05 : 0.8)) { P.stepAcc = 0; const Z = zoneAt(P.x, P.z); A.step(Z ? Z.step : 'conc', run ? 0.28 : 0.15, 0); }
    P.bob += moved * 6;
    const st = $('stam'); st.style.opacity = P.stam < 99 ? 0.8 : 0; st.firstChild.style.width = P.stam + '%'; $('batt').style.opacity = 0;
    const Z = zoneAt(P.x, P.z), zn = Z && Z.name;
    if (!S.greta) {
      if (S.cured) S.corr = Math.max(0, S.corr - dt * 9);
      else { S.corr += dt * 0.13; S.hunger -= dt * 0.4; if (S.hunger <= 0) { S.hunger = 35; S.corr += 12; S.white = 1; A.thump(0.8); say(['I was on the floor. I don’t know how long. It fed while I was out.'], ''); } if (S.hunger < 25 && !S.F.hh) { S.F.hh = true; hint('You are starving. Meat would fix it. Meat is also what it wants.', 8); } if (S.corr >= 100) return turn(); }
      if (zn && ROOMS[zn] && !S.F['r_' + zn] && S.step < 6 && S.t > 6) { S.F['r_' + zn] = true; say([ROOMS[zn]], 'GRETA'); }
      if (S.step === 3) { const near = Math.hypot(P.x - dish.position.x, P.z - dish.position.z) < 9; if (near) S.inc += dt; objective('Stay near the dish. ' + Math.max(0, Math.ceil(40 - S.inc)) + ' s.' + (near ? '' : '  TOO FAR.')); S.objT = 2; if (S.inc >= 40) { Hl.on = false; A.sting(false); say(['It’s taken. Look at it. It has eaten the agar grey.'], ''); go(4); } }
      if (S.step === 7 && zn === 'yard' && tileOf(P.z) >= 38) ending('cure');
    }
    $('mH').style.width = clamp(S.hunger, 0, 100) + '%'; $('mC').style.width = clamp(S.corr, 0, 100) + '%'; meters.style.display = S.greta ? 'none' : 'block';
  }
  function updCrumbs(dt) {
    S.crT -= dt;
    if (S.crT <= 0) { S.crT = 0.5; S.trail = []; if (S.target) { bfs(S.target[0], S.target[1], dP); let i = tileOf(P.z) * W + tileOf(P.x); for (let s = 0; s < 8 && dP[i] > 0; s++) { const x = i % W, z = (i / W) | 0; for (const [ax, az] of N4) { const j = (z + az) * W + x + ax; if (M.inb(x + ax, z + az) && dP[j] === dP[i] - 1) { i = j; break; } } if (s > 0) S.trail.push(i); } } }
    for (let i = 0; i < crumbs.length; i++) { const g = crumbs[i], t = S.trail[i]; if (t === undefined) { g.visible = false; continue; } g.visible = true; g.position.set(c(t % W), 0, c((t / W) | 0)); for (const m of g.userData.mats) { m.uniforms.uEmis.value = 0.45; m.uniforms.uAmb.value.set(0.1, 0.1, 0.1); } }
  }
  function updWorld(dt) {
    const br = 1 + Math.sin(S.t * 2.2) * 0.05, show = S.greta ? 0 : S.corr;
    growths.forEach((m, i) => { m.visible = show > 20 + i * 10; if (m.visible) { if (i % 2) m.scale.y = m.scale.x * br; m.material.uniforms.uAmb.value.set(0.12, 0.04, 0.04); } });
    dish.material.uniforms.uAmb.value.set(0.25 + S.inc * 0.004, 0.3, 0.2);
    for (const d of M.doors) { if (d.open !== d.want) { const dl = d.want - d.open, st = 2.4 * dt; d.open = Math.abs(dl) <= st ? d.want : d.open + Math.sign(dl) * st; } if (d.kind === 'gate') d.mesh.position.y = d.open * 1.95; else d.mesh.rotation.y = (d.ns ? -1 : 1) * d.open * 1.72; const a = HW.ambAt(d.wx, d.wz); HW.setAmb(d.mesh, a[0], a[1], a[2]); }
  }
  function runTimers(dt) { for (let i = S.timers.length - 1; i >= 0; i--) { const t = S.timers[i]; t.t -= dt; if (t.t <= 0) { S.timers.splice(i, 1); t.fn(); } } }
  function update(dt) { S.t += dt; runTimers(dt); if (S.mode !== 'play') return; updPlayer(dt); if (S.mode !== 'play') return; updInteract(dt); if (S.mode !== 'play') return; updOthers(dt); if (S.mode !== 'play') return; updSubs(dt); updCrumbs(dt); updWorld(dt); S.fade = Math.min(1, S.fade + dt * 0.6); }
  function scene(dt) { S.t += dt; runTimers(dt); updSubs(dt); updWorld(dt); $('prompt').style.display = 'none'; P.speed = 0; }
  function common(dt) {
    U.uTime.value += dt; const cam = HW.camera, cr = S.greta ? 0 : clamp(S.corr / 100, 0, 1);
    cam.position.set(P.x, P.eye + Math.sin(P.bob) * 0.035 * clamp(P.speed / 3, 0, 1), P.z); cam.rotation.set(P.pitch + Math.sin(S.t * 1.7) * cr * 0.02, P.yaw, Math.sin(P.bob * 0.5) * 0.01 + Math.sin(S.t * 0.9) * (0.006 + cr * 0.05));
    // the flat's own lights fight the plant: more of you, more light
    U.uPower.value += ((S.cured || S.greta ? 0.85 : 0.5 - cr * 0.5) * (Math.sin(S.t * 19) > 0.96 - cr * 0.3 ? 0.3 : 1) - U.uPower.value) * Math.min(1, dt * 20);
    U.uFlI.value += ((P.flash ? 1.1 : 0) - U.uFlI.value) * Math.min(1, dt * 20);
    const cp = Math.cos(P.pitch); P.fd.set(-Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp); U.uFlDir.value.copy(P.fd); U.uFlPos.value.set(P.x, P.eye - 0.1, P.z);
    U.uEye.value += (1.1 - U.uEye.value) * Math.min(1, dt * 8);
    const Z = zoneAt(P.x, P.z), out = Z && Z.out; U.uFogFar.value += ((out ? 28 : 17 - cr * 5) - U.uFogFar.value) * dt * 2;
    U.uDynPos.value[1].set(M.furnace.x - 1, 1.2, M.furnace.z); U.uDynCol.value[1].set(0.9, 0.4, 0.1);
    const pol = S.step >= 6 && !S.greta ? 1 : 0, fl = Math.sin(S.t * 7) > 0; U.uDynPos.value[0].set(c(7.5), 2, c(38)); U.uDynCol.value[0].set(pol * (fl ? 2.2 : 0.1), 0.1 * pol, pol * (fl ? 0.1 : 2.4));
    grinder.userData.m.uniforms.uAmb.value.set(0.03, 0.02, 0.02);
    if (S.white > 0) S.white -= dt * 3;
    const hd = Hl.on ? Math.hypot(P.x - Hl.x, P.z - Hl.z) : Hb.on ? Math.hypot(P.x - Hb.x, P.z - Hb.z) : 99, fear = clamp(1 - hd / 10, 0, 1);
    PU.uFade.value = S.fade * (1 + Math.max(0, S.white) * 2.5); PU.uIns.value = 0.03 + cr * 0.95; PU.uChase.value = fear * 0.5 + (K.KeyE && S.cur && S.cur.id === 'inject' ? 0.5 : 0); PU.uPulse.value = 0.5 + 0.5 * Math.sin(S.t * 6); PU.uCold.value = S.cured ? 0 : 0.15; PU.uFlash.value = 0; PU.uDmg && (PU.uDmg.value = S.hunger < 15 && !S.cured && !S.greta ? 0.35 : 0);
    $('rec').textContent = '';
    A.update(dt, { power: U.uPower.value, outdoor: out, cold: Z && Z.cold, ins: cr, fear, chase: Hl.on ? 0.4 : 0, scrape: 0, scrapePan: 0, tired: clamp(1 - P.stam / 60, 0, 1), dead: S.mode === 'title' || S.mode === 'end' || S.mode === 'dead' });
  }
  function tick(dt) { if (S.mode === 'play') update(dt); else if (S.mode === 'scene') scene(dt); if (S.mode !== 'load') common(dt); }
  let last = 0;
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; tick(dt); HW.render(); }
  HW.step = (sec, h) => { h = h || 1 / 30; for (let t = 0; t < sec; t += h) tick(h); HW.render(); return S.mode; };

  function lockPtr() { const cv = $('view'); try { const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => { S.nolock = true; }); } catch (e) { S.nolock = true; } }
  function unlockPtr() { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { } }
  function pause(on) { if (on && S.mode === 'play') { S.mode = 'pause'; $('pause').classList.add('show'); unlockPtr(); } else if (!on && S.mode === 'pause') { $('pause').classList.remove('show'); S.mode = 'play'; lockPtr(); } }
  function begin() {
    S.F = {}; S.timers = []; S.subQ = []; S.subT = 0; $('sub').innerHTML = ''; S.corr = 8; S.hunger = 80; S.cured = false; S.greta = false; S.inc = 0; Hl.on = false; Hb.on = false; Gr.on = false; Gr.follow = false; dish.visible = false; meters.style.display = 'block';
    for (const d of M.doors) { d.open = 0; d.want = 0; if (d.locked && d.id !== 'exit' && d.id !== 'knock') d.locked = null; } for (const o of M.INT) o.cool = 0;
    P.x = c(7.5); P.z = c(26.4); look(Math.PI, 0); P.vx = P.vz = 0; P.stam = 100; S.fade = 0; go(0);
    after(1.5, () => say(['Ten o’clock. Every night at ten. The wallpaper has gone to tile again.'], ''));
    after(6, () => say(['Hans? You’re up. You said you’d wake me if you got up.'], 'GRETA'));
    hint('MOUSE — look.  WASD — move.  SHIFT — run.  E — use.  F — torch.', 10);
  }
  function seen() { const e = store.get('net.ending'), el = $('seen'); if (el) el.textContent = e ? 'LAST ENDING: ' + (e === 'cure' ? 'THE CURE' : 'THE BUTCHER') : ''; }
  function bind() {
    addEventListener('keydown', e => {
      if (e.code === 'Tab' || e.code === 'Space' || e.code.indexOf('Arrow') === 0) e.preventDefault(); if (e.repeat) return; K[e.code] = true;
      if (S.mode === 'paper') { if (e.code === 'KeyE' || e.code === 'Escape' || e.code === 'Space') { K.KeyE = false; closePaper(); } return; }
      if (S.mode === 'card' || S.mode === 'dead') { if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { K.KeyE = false; closeCard(); } return; }
      if (e.code === 'Escape') return pause(S.mode === 'play');
      if (S.mode !== 'play') return;
      if (e.code === 'KeyF') { P.flash = !P.flash; A.click(); }
      if (e.code === 'KeyE' && S.cur && !S.cur.hold) useInt(S.cur);
    });
    addEventListener('keyup', e => { K[e.code] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; });
    document.addEventListener('mousemove', e => { const r = $('stage').getBoundingClientRect(); S.mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); S.mIn = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; if (S.mode !== 'play') return; if (document.pointerLockElement !== $('view') && !S.nolock) return; P.tyaw -= e.movementX * 0.0023 * S.sens; P.tpitch = clamp(P.tpitch - e.movementY * 0.0023 * S.sens, -1.3, 1.3); });
    $('view').addEventListener('mousedown', () => { if (S.mode === 'play' && document.pointerLockElement !== $('view') && !S.nolock) lockPtr(); });
    $('card').addEventListener('mousedown', closeCard);
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== $('view') && S.mode === 'play' && !S.nolock) pause(true); });
    document.addEventListener('pointerlockerror', () => { S.nolock = true; });
    $('start').onclick = () => { A.init(); $('title').classList.remove('show'); card('22:00', 'GRETA’S FLAT. HE HAS BEEN OUT FOR SIX WEEKS. HE STILL WEIGHS 61.2 KG.', begin); };
    $('resume').onclick = () => pause(false);
    const toTitle = () => { for (const id of ['pause', 'end']) $(id).classList.remove('show'); $('title').classList.add('show'); S.mode = 'title'; seen(); };
    $('restart').onclick = toTitle; $('endBtn').onclick = toTitle;
    $('sens').oninput = e => { S.sens = +e.target.value; }; $('vol').oninput = e => A.setVol(+e.target.value);
  }
  addEventListener('load', () => {
    HW.initGfx($('view')); PU = HW.PU;
    HW.loadTextures(() => HW.loadModels(['grader', 'carcass', 'body', 'barrel', 'shotgun', 'grinder', 'cage', 'scale', 'cart', 'shrink', 'greta', 'kit'], () => {
      HW.buildWorld(); M = HW.M; buildDynamic(); mkMeters(); meters.style.display = 'none'; bind(); P.x = c(7.5); P.z = c(26.4); S.mode = 'title'; $('load').style.display = 'none'; seen(); requestAnimationFrame(frame);
    }));
  });
  HW.dbg = { S, P, K, Hl, Gr, Hb, go, begin() { for (const id of ['title', 'card', 'end', 'paper']) $(id).classList.remove('show'); S.mode = 'play'; begin(); }, turn, tp(tx, tz, y) { P.x = c(tx); P.z = c(tz); if (y !== undefined) look(y, 0); }, look, state() { return { mode: S.mode, step: S.step, corr: Math.round(S.corr), hunger: Math.round(S.hunger), inc: Math.round(S.inc), x: +(P.x / T).toFixed(1), z: +(P.z / T).toFixed(1), hl: Hl.on ? [+(Hl.x / T).toFixed(1), +(Hl.z / T).toFixed(1)] : null, cur: S.cur && (S.cur.id + (S.cur.door ? ':' + S.cur.door.id : '')), on: M.INT.filter(o => o.on && !o.door && !o.opt).map(o => o.id).join(','), greta: S.greta }; } };
})();
