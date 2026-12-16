'use strict';
/* Ілюстрації вправ: схематична фігура, початкове (a) і кінцеве (b) положення.
   Кути в градусах: 0 — вниз, 90 — вперед (праворуч), 180 — вгору, 270 — назад (ліворуч).
   Поза: x,y — таз; tor — напрям тулуба (таз → шия); H/H2 — куди тягнуться руки (IK),
   Hrel — рука відносно плеча з поворотом разом із тулубом; F/F2 — гомілкостоп (IK);
   ua/fa/th/sh — прямі кути сегментів; ft — стопа; hn — кисть; aL — масштаб руки (ракурс). */

const FIGL = { tor: 48, ua: 27, fa: 25, th: 40, sh: 38, ft: 12, hn: 8, head: 8.5 };
const FLOOR = 190;

const fDir = a => { const r = a * Math.PI / 180; return [Math.sin(r), Math.cos(r)]; };
const fAng = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]) * 180 / Math.PI;
const fAdd = (p, a, l) => { const d = fDir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };

function fIK(root, tgt, l1, l2, bend) {
  const dx = tgt[0] - root[0], dy = tgt[1] - root[1];
  let d = Math.hypot(dx, dy);
  const base = Math.atan2(dx, dy) * 180 / Math.PI;
  if (d >= l1 + l2 - 0.01) return [base, base];
  d = Math.max(d, Math.abs(l1 - l2) + 0.5);
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) * 180 / Math.PI;
  for (const s of [1, -1]) {
    const u = base + s * al;
    const m = fAdd(root, u, l1);
    const cr = dx * (m[1] - root[1]) - dy * (m[0] - root[0]);
    if (Math.sign(cr) === Math.sign(bend)) return [u, fAng(m, tgt)];
  }
  return [base + al, fAng(fAdd(root, base + al, l1), tgt)];
}
const fRot = (v, deg) => { const len = Math.hypot(v[0], v[1]); const a = Math.atan2(v[0], v[1]) * 180 / Math.PI + deg; return fDir(a).map(c => c * len); };

/* --- поза → кути --- */
function fResolve(p, front, noFloor) {
  const r = { x: p.x, y: p.y, tor: p.tor ?? 180, sho: p.sho ?? 3, lth: p.lth ?? FIGL.th };
  const aL = p.aL ?? 1, aL2 = p.aL2 ?? aL;
  r.uL = p.uL ?? aL; r.fL = p.fL ?? aL; r.uL2 = p.uL2 ?? p.uL ?? aL2; r.fL2 = p.fL2 ?? p.fL ?? aL2;
  r.hd = p.hd ?? r.tor;
  const hip = [p.x, p.y];
  const neck = fAdd(hip, r.tor, FIGL.tor);
  const S = fAdd(neck, r.tor + 180, r.sho);
  const off = front ? 13 : 0, hoff = front ? 8 : 0;
  const Sn = [S[0] + off, S[1]], Sf = [S[0] - off, S[1]];
  const Hn = [hip[0] + hoff, hip[1]], Hf = [hip[0] - hoff, hip[1]];
  const L1 = FIGL.ua * r.uL, L2 = FIGL.fa * r.fL, L1f = FIGL.ua * r.uL2, L2f = FIGL.fa * r.fL2;
  const arm = (root, l1, l2, ua, fa, uaR, faR, H, Hrel, eb) => {
    if (ua != null) return [ua, fa ?? ua];
    if (uaR != null) return [r.tor + uaR, r.tor + (faR ?? uaR)];
    if (Hrel) { const v = fRot(Hrel, r.tor - 180); return fIK(root, [root[0] + v[0], root[1] + v[1]], l1, l2, eb ?? 1); }
    if (H) return fIK(root, H, l1, l2, eb ?? 1);
    return [0, 0];
  };
  [r.ua, r.fa] = arm(Sn, L1, L2, p.ua, p.fa, p.uaR, p.faR, p.H, p.Hrel, p.eb);
  if (p.ua2 != null || p.uaR2 != null || p.H2 || p.Hrel2) [r.ua2, r.fa2] = arm(Sf, L1f, L2f, p.ua2, p.fa2, p.uaR2, p.faR2, p.H2, p.Hrel2, p.eb2 ?? p.eb);
  else if (front) { r.ua2 = -r.ua; r.fa2 = -r.fa; }
  else { r.ua2 = r.ua; r.fa2 = r.fa; }
  const leg = (root, th, sh, F, kb) => {
    if (th != null) return [th, sh ?? th];
    if (F) return fIK(root, F, r.lth, FIGL.sh, kb ?? -1);
    return [0, 0];
  };
  [r.th, r.sh] = leg(Hn, p.th, p.sh, p.F, p.kb);
  if (p.th2 != null || p.F2) [r.th2, r.sh2] = leg(Hf, p.th2, p.sh2, p.F2, p.kb2 ?? p.kb);
  else if (front) { r.th2 = -r.th; r.sh2 = -r.sh; }
  else { r.th2 = r.th; r.sh2 = r.sh; }
  const nrm = a => ((a % 360) + 540) % 360 - 180;
  const footFor = (P0, th, sh, ft, ftR) => {
    if (ft != null) return ft;
    if (ftR != null) return sh + ftR;
    const ay = P0[1] + r.lth * Math.cos(th * Math.PI / 180) + FIGL.sh * Math.cos(sh * Math.PI / 180);
    return !noFloor && ay >= FLOOR - 10 && Math.abs(nrm(sh)) < 50 ? 90 : sh + 90;
  };
  if (front) { r.ft = p.ft ?? 35; r.ft2 = p.ft2 ?? -r.ft; }
  else { r.ft = footFor(Hn, r.th, r.sh, p.ft, p.ftR); r.ft2 = footFor(Hf, r.th2, r.sh2, p.ft2, p.ftR2 ?? p.ftR); }
  r.hn = p.hn; r.hn2 = p.hn2 ?? p.hn;
  if (p.rope != null) r.rope = p.rope;
  return r;
}

const F_ANG = ['tor', 'hd', 'ua', 'fa', 'ua2', 'fa2', 'th', 'sh', 'th2', 'sh2', 'ft', 'ft2', 'hn', 'hn2'];
function fLerp(a, b, t) {
  const o = {};
  for (const k in a) {
    if (a[k] == null || b[k] == null) { o[k] = a[k] ?? b[k]; continue; }
    if (F_ANG.includes(k)) { const d = ((b[k] - a[k]) % 360 + 540) % 360 - 180; o[k] = a[k] + d * t; }
    else o[k] = a[k] + (b[k] - a[k]) * t;
  }
  return o;
}

/* --- кути → точки --- */
function fJoints(r, front) {
  const J = {};
  J.hip = [r.x, r.y];
  J.neck = fAdd(J.hip, r.tor, FIGL.tor);
  J.head = fAdd(J.neck, r.hd, 12.5);
  const S = fAdd(J.neck, r.tor + 180, r.sho);
  const off = front ? 13 : 0, hoff = front ? 8 : 0;
  J.S = [S[0] + off, S[1]]; J.S2 = [S[0] - off, S[1]];
  J.P = [r.x + hoff, r.y]; J.P2 = [r.x - hoff, r.y];
  J.E = fAdd(J.S, r.ua, FIGL.ua * r.uL); J.H = fAdd(J.E, r.fa, FIGL.fa * r.fL);
  J.E2 = fAdd(J.S2, r.ua2, FIGL.ua * r.uL2); J.H2 = fAdd(J.E2, r.fa2, FIGL.fa * r.fL2);
  J.HE = r.hn != null ? fAdd(J.H, r.hn, FIGL.hn) : J.H;
  J.HE2 = r.hn2 != null ? fAdd(J.H2, r.hn2, FIGL.hn) : J.H2;
  J.K = fAdd(J.P, r.th, r.lth); J.A = fAdd(J.K, r.sh, FIGL.sh); J.T = fAdd(J.A, r.ft, FIGL.ft);
  J.K2 = fAdd(J.P2, r.th2, r.lth); J.A2 = fAdd(J.K2, r.sh2, FIGL.sh); J.T2 = fAdd(J.A2, r.ft2, FIGL.ft);
  J.mid = [(J.H[0] + J.H2[0]) / 2, (J.H[1] + J.H2[1]) / 2];
  return J;
}

/* --- малювання --- */
const fN = v => Math.round(v * 10) / 10;
const fPath = pts => 'M' + pts.map(p => fN(p[0]) + ',' + fN(p[1])).join('L');
function fEq(e, J, front, r) {
  const base = J[e.at] || e.at;
  const x = base[0] + (e.dx || 0), y = base[1] + (e.dy || 0);
  switch (e.t) {
    case 'bar': return `<circle class="eq-ring" cx="${fN(x)}" cy="${fN(y)}" r="${e.r || 17}"/><circle class="eq-fill" cx="${fN(x)}" cy="${fN(y)}" r="3"/>`;
    case 'ez': return `<circle class="eq-ring" cx="${fN(x)}" cy="${fN(y)}" r="12"/><circle class="eq-fill" cx="${fN(x)}" cy="${fN(y)}" r="2.5"/>`;
    case 'db': return front
      ? `<rect class="eq-fill" x="${fN(x - 4)}" y="${fN(y - 9)}" width="8" height="18" rx="2"/>`
      : `<rect class="eq-fill" x="${fN(x - 10)}" y="${fN(y - 4.5)}" width="20" height="9" rx="3"/>`;
    case 'kb': return `<path class="eq-line" d="M${fN(x - 5)},${fN(y + 3)}Q${fN(x)},${fN(y - 7)} ${fN(x + 5)},${fN(y + 3)}"/><circle class="eq-fill" cx="${fN(x)}" cy="${fN(y + 10)}" r="8"/>`;
    case 'handle': return `<rect class="eq-fill" x="${fN(x - 4)}" y="${fN(y - 4)}" width="8" height="8" rx="2"/>`;
    case 'rope': return `<path class="eq-line" d="M${fN(x)},${fN(y)}l-3,9M${fN(x)},${fN(y)}l3,9"/>`;
    case 'wheel': return `<circle class="eq-ring" cx="${fN(x)}" cy="${fN(y)}" r="10"/><circle class="eq-fill" cx="${fN(x)}" cy="${fN(y)}" r="2.5"/>`;
    case 'pad': return `<circle class="pad" cx="${fN(x)}" cy="${fN(y)}" r="${e.r || 6}"/>`;
    case 'vpad': return `<rect class="pad" x="${fN(x - 4)}" y="${fN(y - 13)}" width="8" height="26" rx="3"/>`;
    case 'plat': if (e.foot) { const a = fAng(J.A, J.T), d = fDir(a), n = fDir(a + 90), m = [(J.A[0] + J.T[0]) / 2 - n[0] * 5, (J.A[1] + J.T[1]) / 2 - n[1] * 5]; return `<path class="eq-line wide" d="M${fN(m[0] - d[0] * 22)},${fN(m[1] - d[1] * 22)}L${fN(m[0] + d[0] * 22)},${fN(m[1] + d[1] * 22)}"/>`; } { const d = fDir(e.ang || 45), l = 22; return `<path class="eq-line wide" d="M${fN(x - d[0] * l)},${fN(y - d[1] * l)}L${fN(x + d[0] * l)},${fN(y + d[1] * l)}"/>`; }
    case 'hbar': return `<path class="eq-line wide" d="M${fN(Math.min(J.H[0], J.H2[0]) - 18)},${fN(J.H[1])}H${fN(Math.max(J.H[0], J.H2[0]) + 18)}"/>`;
    case 'seat': return `<rect class="pad" x="${fN(x - 14)}" y="${fN(y + 4)}" width="28" height="7" rx="3"/>`;
    case 'ropeArc': return `<path class="eq-line thin" d="M${fN(J.H[0])},${fN(J.H[1])}Q${fN(e.cx)},${fN(r && r.rope != null ? r.rope : e.cy)} ${fN(J.H2[0])},${fN(J.H2[1])}"/>`;
    default: return '';
  }
}
function fProp(p) {
  const c = p.c || 'prop';
  if (p.t === 'l') return `<path class="${c}" stroke-width="${p.w || 6}" d="M${p.p[0]},${p.p[1]}L${p.p[2]},${p.p[3]}"/>`;
  if (p.t === 'r') return `<rect class="${c} fill" x="${p.p[0]}" y="${p.p[1]}" width="${p.p[2]}" height="${p.p[3]}" rx="${p.r ?? 2}"/>`;
  if (p.t === 'c') return `<circle class="${c}${p.fill ? ' fill' : ''}" cx="${p.p[0]}" cy="${p.p[1]}" r="${p.p[2]}"/>`;
  return '';
}

function fDraw(r, pat) {
  const front = pat.v === 'front';
  const J = fJoints(r, front);
  let s = '';
  if (!pat.noFloor) s += `<path class="floor" d="M4,${FLOOR + 2}H196"/>`;
  s += (pat.props || []).map(fProp).join('');
  for (const c of pat.cable || []) {
    const to = J[c.to || 'H'];
    s += `<path class="cable" d="M${c.from[0]},${c.from[1]}L${fN(to[0])},${fN(to[1])}"/><circle class="pulley" cx="${c.from[0]}" cy="${c.from[1]}" r="4"/>`;
    if (front && c.mirror !== false && (c.to || 'H') === 'H') s += `<path class="cable" d="M${200 - c.from[0]},${c.from[1]}L${fN(J.H2[0])},${fN(J.H2[1])}"/><circle class="pulley" cx="${200 - c.from[0]}" cy="${c.from[1]}" r="4"/>`;
  }
  const legF = fPath([J.P2, J.K2, J.A2, J.T2]), armF = fPath(J.HE2 !== J.H2 ? [J.S2, J.E2, J.H2, J.HE2] : [J.S2, J.E2, J.H2]);
  const legN = fPath([J.P, J.K, J.A, J.T]), armN = fPath(J.HE !== J.H ? [J.S, J.E, J.H, J.HE] : [J.S, J.E, J.H]);
  const eqs = pat.eq || [];
  const eqBack = eqs.filter(e => e.back).map(e => fEq(e, J, front, r)).join('');
  s += eqBack;
  s += `<path class="lb far" d="${legF}"/><path class="lb far" d="${armF}"/>`;
  if (front) s += `<path class="lb" d="M${fN(J.S2[0])},${fN(J.S2[1])}L${fN(J.S[0])},${fN(J.S[1])}M${fN(J.P2[0])},${fN(J.P2[1])}L${fN(J.P[0])},${fN(J.P[1])}"/>`;
  s += `<path class="trunk" d="${fPath([J.hip, J.neck])}"/><circle class="headc" cx="${fN(J.head[0])}" cy="${fN(J.head[1])}" r="${FIGL.head}"/>`;
  s += `<path class="lb-out" d="${legN}"/><path class="lb" d="${legN}"/><path class="lb-out" d="${armN}"/><path class="lb" d="${armN}"/>`;
  for (const e of eqs) {
    if (e.back) continue;
    s += fEq(e, J, front, r);
    if (front && e.at === 'H' && e.mirror !== false) s += fEq({ ...e, at: 'H2' }, J, front, r);
  }
  return s;
}

/* ================= Пропси ================= */
const pl = (x1, y1, x2, y2, w = 6) => ({ t: 'l', p: [x1, y1, x2, y2], w });
const prc = (x, y, w, h, r = 2) => ({ t: 'r', p: [x, y, w, h], r });
const pci = (cx, cy, r, fill) => ({ t: 'c', p: [cx, cy, r], fill });
const fBench = (x1, x2, top) => [prc(x1, top, x2 - x1, 7, 3), pl(x1 + 10, top + 7, x1 + 10, FLOOR, 4), pl(x2 - 10, top + 7, x2 - 10, FLOOR, 4)];
const fSeat = (x = 92, back = true) => [prc(x - 26, 155, 52, 7, 3), pl(x, 162, x, FLOOR, 4), ...(back ? [pl(x - 12, 158, x - 12, 96, 7)] : [])];
const fBar = (y = 20, x1 = 55, x2 = 145) => [pl(x1, y, x2, y, 5), pl(x1, 0, x1, y, 3), pl(x2, 0, x2, y, 3)];
const fTower = x => [pl(x, 6, x, FLOOR, 5)];

/* ================= Базові пози ================= */
const ST = { x: 100, y: 108, tor: 180, F: [100, 186] };
const SEAT = { x: 92, y: 149, tor: 180, th: 90, sh: 0 };
const LB = { x: 112, y: 146, tor: 270, hd: 270, F: [158, 186] };
const LYF = { x: 115, y: 181, tor: 270, hd: 270, F: [160, 186] };
const INC = { x: 118, y: 148, tor: 228, hd: 228, F: [152, 186] };
const BENT = { x: 84, y: 112, tor: 118, hd: 122, F: [96, 186] };
const HANG = { x: 100, y: 119, tor: 182, H: [108, 22], F: [86, 178] };
const PUSHUP = { x: 100, y: 150, tor: 112, hd: 112, H: [145, 186], F: [28, 176], ft: 10 };
const PLANK = { x: 101, y: 166, tor: 103, hd: 100, F: [25, 183], ua: 0, fa: 90, ft: 0 };
const FS = { x: 100, y: 140, tor: 180, th: 35, sh: 4, lth: 14 };      // фронтально, сидячи
const FST = { x: 100, y: 108, tor: 180, F: [104, 186] };                // фронтально, стоячи
const HEADHANDS = { uaR: -20, faR: 74, uL: 0.4, fL: 0.56 };

const W = (...o) => Object.assign({}, ...o);

/* ================= Шаблони рухів ================= */
const FIG_PATTERNS = {
  bench: { a: W(LB, { H: [67, 94] }), b: W(LB, { H: [82, 134] }), props: fBench(36, 138, 151), eq: [{ at: 'H', t: 'bar' }], tip: 'Лопатки зведені, ноги впираються в підлогу. Опускайте вагу до низу грудей, лікті приблизно під 45° до тулуба.' },
  incline: { a: W(INC, { H: [84, 66] }), b: W(INC, { H: [100, 110] }), props: [prc(98, 155, 46, 7, 3), pl(112, 156, 74, 122, 8), pl(121, 162, 121, FLOOR, 4), pl(84, 132, 70, FLOOR, 4)], eq: [{ at: 'H', t: 'bar' }], tip: 'Лава під кутом 30–45°. Опускайте вагу до верху грудей і вичавлюйте вгору.' },
  decline: { a: { x: 120, y: 140, tor: 292, hd: 292, F: [152, 164], H: [78, 104] }, b: { x: 120, y: 140, tor: 292, hd: 292, F: [152, 164], H: [92, 148] }, props: [pl(52, 176, 132, 146, 8), pl(70, 170, 70, FLOOR, 4), pl(122, 152, 122, FLOOR, 4), pci(150, 160, 6, true)], eq: [{ at: 'H', t: 'bar' }], tip: 'Ноги зафіксовані валиком. Опускайте штангу до низу грудей.' },
  chestpress: { a: W(SEAT, { H: [112, 106] }), b: W(SEAT, { H: [143, 106] }), props: fSeat(), eq: [{ at: 'H', t: 'handle' }], tip: 'Спина притиснута до спинки. Вичавлюйте рукоятки вперед, не випрямляючи лікті до кінця.' },
  fly: { a: W(LB, { H: [67, 94] }), b: W(LB, { H: [72, 150], eb: 1, aL: 0.85 }), props: fBench(36, 138, 151), eq: [{ at: 'H', t: 'db' }], tip: 'Руки розводяться в сторони по дузі, лікті злегка зігнуті. Відчуйте розтягнення грудей.' },
  pullover: { a: W(LB, { H: [67, 94] }), b: W(LB, { H: [18, 138] }), props: fBench(36, 138, 151), eq: [{ at: 'H', t: 'db' }], tip: 'Руки майже прямі. Опускайте гантель за голову, доки не відчуєте розтягнення.' },
  pecdeck: { v: 'front', a: W(FS, { ua: 90, fa: 180 }), b: W(FS, { ua: 262, fa: 180, uL: 0.3, fL: 1 }), props: [prc(76, 146, 48, 7, 3), prc(88, 66, 24, 80, 4)], eq: [{ at: 'H', t: 'vpad' }], tip: 'Лікті на рівні плечей. Зводьте руки перед грудьми, повільно повертайте назад.' },
  rpecdeck: { v: 'front', a: W(FS, { H: [104, 96], eb: 1, aL: 0.75 }), b: W(FS, { ua: 90, fa: 90 }), props: [prc(76, 146, 48, 7, 3), prc(88, 66, 24, 80, 4)], eq: [{ at: 'H', t: 'handle' }], tip: 'Обличчям до тренажера. Розводьте прямі руки назад за рахунок задньої дельти.' },
  crossover: { v: 'front', a: W(FST, { H: [160, 36] }), b: W(FST, { H: [106, 118] }), props: [...fTower(188), ...fTower(12)], cable: [{ from: [188, 24] }], eq: [{ at: 'H', t: 'handle' }], tip: 'Корпус трохи нахилений. Зводьте руки вниз-перед собою по дузі, лікті злегка зігнуті.' },
  pushup: { a: W(PUSHUP), b: { x: 100, y: 167, tor: 100, hd: 100, H: [145, 186], F: [28, 177], ft: 10 }, tip: 'Тіло — пряма лінія від голови до п’ят. Опускайтесь, доки груди майже не торкнуться підлоги.' },
  dips: { a: { x: 92, y: 110, tor: 162, hd: 165, H: [106, 117], F: [70, 150] }, b: { x: 88, y: 134, tor: 156, hd: 160, H: [106, 117], F: [64, 176] }, noFloor: true, props: [pl(70, 122, 150, 122, 5), pl(140, 122, 140, 200, 4)], tip: 'Опускайтесь до кута в ліктях ~90°. Нахил корпусу вперед — більше на груди, рівно — на трицепс.' },
  pullup: { a: W(HANG), b: { x: 100, y: 84, tor: 186, hd: 180, H: [108, 22], uL: 0.6, F: [84, 146] }, noFloor: true, props: fBar(), tip: 'Тягніться грудьми до перекладини, лікті ведіть вниз. Опускайтесь повільно до прямих рук.' },
  hang: { a: W(HANG), b: W(HANG, { F: [92, 180] }), noFloor: true, props: fBar(), tip: 'Просто висіть на прямих руках, плечі активні. Тримайте час.' },
  pulldown: { a: W(SEAT, { H: [103, 52] }), b: W(SEAT, { tor: 190, hd: 185, H: [104, 98] }), props: [...fSeat(92, false), prc(112, 134, 24, 8, 3)], cable: [{ from: [100, 6] }], eq: [{ at: 'H', t: 'handle' }], tip: 'Тягніть рукоять до верху грудей, лікті вниз і назад. Не розгойдуйтесь.' },
  seatrow: { a: { x: 70, y: 168, tor: 165, hd: 170, F: [142, 176], H: [138, 140] }, b: { x: 70, y: 168, tor: 185, hd: 182, F: [142, 176], H: [94, 148] }, props: [prc(44, 174, 54, 6, 3), pl(150, 160, 150, FLOOR, 6)], cable: [{ from: [186, 146] }], eq: [{ at: 'H', t: 'handle' }], tip: 'Спина рівна. Тягніть рукоять до живота, зводячи лопатки.' },
  row: { a: W(BENT, { ua: 0, fa: 0 }), b: W(BENT, { H: [100, 118], eb: 1 }), eq: [{ at: 'H', t: 'bar' }], tip: 'Нахил ~45°, спина рівна. Тягніть вагу до живота, лікті вздовж тулуба.' },
  straightpd: { a: { x: 100, y: 110, tor: 168, hd: 170, F: [100, 186], ua: 140, fa: 140 }, b: { x: 100, y: 110, tor: 168, hd: 170, F: [100, 186], ua: 12, fa: 12 }, props: fTower(178), cable: [{ from: [178, 22] }], eq: [{ at: 'H', t: 'handle' }], tip: 'Руки прямі. Опускайте рукоять дугою до стегон за рахунок спини.' },
  deadlift: { a: { x: 76, y: 136, tor: 116, hd: 125, F: [100, 186], H: [112, 170] }, b: W(ST, { H: [103, 114] }), eq: [{ at: 'H', t: 'bar', r: 19 }], tip: 'Спина рівна весь час. Штанга йде близько до ніг. Вставайте, штовхаючи підлогу ногами.' },
  rdl: { a: W(ST, { H: [103, 114] }), b: { x: 82, y: 110, tor: 112, hd: 118, F: [100, 186], ua: 0, fa: 0 }, eq: [{ at: 'H', t: 'bar' }], tip: 'Коліна майже прямі. Відводьте таз назад, доки не відчуєте розтягнення задньої поверхні стегна.' },
  hyper: { a: { x: 96, y: 118, tor: 15, hd: 15, F: [42, 172], uaR: 200, faR: 270 }, b: { x: 96, y: 118, tor: 135, hd: 135, F: [42, 172], uaR: 200, faR: 270 }, props: [pl(102, 124, 76, 150, 9), pl(76, 150, 62, FLOOR, 4), pci(46, 180, 6, true)], tip: 'Опускайте корпус униз і піднімайте до прямої лінії з ногами. Не прогинайтесь надмірно.' },
  shrug: { a: W(ST, { ua: 0, fa: 0 }), b: W(ST, { ua: 0, fa: 0, sho: -6 }), eq: [{ at: 'H', t: 'bar' }], tip: 'Руки прямі. Піднімайте плечі вгору до вух, затримайтесь і опустіть.' },
  ohp: { a: W(ST, { H: [110, 62] }), b: W(ST, { H: [101, 11] }), eq: [{ at: 'H', t: 'bar' }], tip: 'Прес і сідниці напружені. Вичавлюйте штангу вгору над головою, голову трохи назад.' },
  pressSeat: { a: W(SEAT, { H: [101, 100] }), b: W(SEAT, { H: [93, 52] }), props: fSeat(), eq: [{ at: 'H', t: 'db' }], tip: 'Спина притиснута. Вичавлюйте вагу вгору, не б’ючи гантелями одна об одну.' },
  lateral: { v: 'front', a: W(FST, { ua: 10, fa: 12 }), b: W(FST, { ua: 88, fa: 92 }), eq: [{ at: 'H', t: 'db' }], tip: 'Лікті злегка зігнуті. Піднімайте руки в сторони до рівня плечей, не вище.' },
  frontRaise: { a: W(ST, { ua: 4, fa: 4 }), b: W(ST, { ua: 90, fa: 90 }), eq: [{ at: 'H', t: 'db' }], tip: 'Піднімайте руки перед собою до рівня плечей без ривка.' },
  rearFly: { a: W(BENT, { tor: 104, hd: 110, ua: 0, fa: 0 }), b: W(BENT, { tor: 104, hd: 110, ua: 160, fa: 165, aL: 0.32 }), eq: [{ at: 'H', t: 'db' }], tip: 'Корпус майже паралельно підлозі. Розводьте руки в сторони, зводячи лопатки.' },
  facepull: { v: 'front', a: W(FST, { ua: 84, fa: 84, aL: 0.32 }), b: W(FST, { ua: 92, fa: 178 }), eq: [{ at: 'H', t: 'rope' }], tip: 'Тягніть канат до обличчя, розводячи кінці, лікті високо.' },
  upright: { v: 'front', a: W(FST, { ua: -6, fa: -8 }), b: W(FST, { ua: 122, fa: 302 }), eq: [{ at: 'H', t: 'hbar', mirror: false }], tip: 'Тягніть штангу вздовж тіла до грудей, лікті вище за кисті.' },
  curl: { a: W(ST, { ua: 0, fa: 6 }), b: W(ST, { ua: 2, fa: 148 }), eq: [{ at: 'H', t: 'bar' }], tip: 'Лікті притиснуті до боків і не рухаються. Піднімайте вагу лише згинанням рук.' },
  preacher: { a: { x: 78, y: 149, tor: 172, th: 90, sh: 0, ua: 55, fa: 72 }, b: { x: 78, y: 149, tor: 172, th: 90, sh: 0, ua: 55, fa: 172 }, props: [...fSeat(78, false), pl(92, 120, 116, 138, 8), pl(116, 138, 116, FLOOR, 4)], eq: [{ at: 'H', t: 'ez' }], tip: 'Плече лежить на подушці. Не розгинайте руку до кінця внизу.' },
  concCurl: { a: { x: 80, y: 149, tor: 140, hd: 150, F: [132, 187], ua: 8, fa: 8 }, b: { x: 80, y: 149, tor: 140, hd: 150, F: [132, 187], ua: 8, fa: 168 }, props: fSeat(80, false), eq: [{ at: 'H', t: 'db' }], tip: 'Лікоть упирається у внутрішню частину стегна. Повільно піднімайте й опускайте.' },
  inclineCurl: { a: W(INC, { ua: -4, fa: -4 }), b: W(INC, { ua: -4, fa: 144 }), props: [prc(98, 155, 46, 7, 3), pl(112, 156, 74, 122, 8), pl(121, 162, 121, FLOOR, 4), pl(84, 132, 70, FLOOR, 4)], eq: [{ at: 'H', t: 'db' }], tip: 'Руки висять вертикально, плечі не рухаються. Сильне розтягнення біцепса внизу.' },
  pushdown: { a: W(ST, { tor: 174, ua: 4, fa: 118 }), b: W(ST, { tor: 174, ua: 4, fa: 4 }), props: fTower(140), cable: [{ from: [140, 10] }], eq: [{ at: 'H', t: 'handle' }], tip: 'Лікті притиснуті до боків. Розгинайте руки до кінця, повертайте повільно.' },
  french: { a: W(LB, { ua: 195, fa: 285 }), b: W(LB, { ua: 195, fa: 188 }), props: fBench(36, 138, 151), eq: [{ at: 'H', t: 'ez' }], tip: 'Плечі нерухомі. Опускайте штангу до лоба чи за голову, згинаючи лише лікті.' },
  ohExt: { a: W(SEAT, { ua: 186, fa: 334 }), b: W(SEAT, { ua: 188, fa: 184 }), props: fSeat(), eq: [{ at: 'H', t: 'db' }], tip: 'Лікті дивляться вгору й не розходяться. Опускайте гантель за голову.' },
  kickback: { a: { x: 84, y: 112, tor: 115, hd: 120, F: [96, 186], ua: 295, fa: 0 }, b: { x: 84, y: 112, tor: 115, hd: 120, F: [96, 186], ua: 295, fa: 295 }, eq: [{ at: 'H', t: 'db' }], tip: 'Плече паралельно підлозі й не рухається. Розгинайте руку назад до кінця.' },
  benchDips: { a: { x: 86, y: 136, tor: 178, hd: 180, H: [74, 141], F: [165, 186] }, b: { x: 84, y: 156, tor: 173, hd: 176, H: [74, 141], F: [165, 186] }, props: fBench(26, 80, 141), tip: 'Руки на лаві позаду. Опускайтесь до кута в ліктях ~90° і вичавлюйтесь угору.' },
  squat: { a: W(ST, { uaR: 155, faR: -52 }), b: { x: 76, y: 150, tor: 142, hd: 152, F: [100, 186], uaR: 155, faR: -52 }, eq: [{ at: 'S', t: 'bar', r: 12, dx: -11, dy: -2 }], tip: 'Ноги на ширині плечей, спина рівна. Присідайте до паралелі стегон з підлогою, коліна в напрямку носків.' },
  frontSquat: { a: W(ST, { uaR: -85, faR: 60 }), b: { x: 80, y: 150, tor: 160, hd: 165, F: [100, 186], uaR: -85, faR: 60 }, eq: [{ at: 'S', t: 'bar', r: 12, dx: 12, dy: 0 }], tip: 'Штанга на передній частині плечей, лікті високо. Корпус максимально вертикальний.' },
  goblet: { a: W(ST, { Hrel: [11, 14], eb: 1 }), b: { x: 78, y: 150, tor: 155, hd: 160, F: [100, 186], Hrel: [11, 14], eb: 1 }, eq: [{ at: 'H', t: 'db', dy: -2 }], tip: 'Тримайте гантель біля грудей. Присідайте глибоко, лікті між колінами.' },
  bwSquat: { a: W(ST, { ua: 90, fa: 90 }), b: { x: 76, y: 150, tor: 145, hd: 150, F: [100, 186], ua: 90, fa: 90 }, tip: 'Руки перед собою для балансу. Присідайте до паралелі, п’яти на підлозі.' },
  thruster: { a: { x: 80, y: 150, tor: 160, hd: 165, F: [100, 186], uaR: -85, faR: 60 }, b: W(ST, { Hrel: [0, -52] }), eq: [{ at: 'H', t: 'bar' }], tip: 'З присіду вибухово вставайте й одразу вичавлюйте штангу над головою.' },
  legpress: { a: { x: 72, y: 160, tor: 238, hd: 230, F: [114, 118], H: [82, 172], ft: 225 }, b: { x: 72, y: 160, tor: 238, hd: 230, F: [128, 104], H: [82, 172], ft: 225 }, props: [pl(64, 168, 24, 143, 9), prc(58, 162, 34, 8, 3), pl(70, 170, 70, FLOOR, 4), pl(96, 176, 182, 92, 4)], eq: [{ at: 'A', t: 'plat', foot: true }], tip: 'Поперек притиснутий. Не випрямляйте коліна до кінця вгорі.' },
  legpressCalf: { a: { x: 72, y: 160, tor: 238, hd: 230, F: [127, 105], H: [82, 172], ft: 225 }, b: { x: 72, y: 160, tor: 238, hd: 230, F: [127, 105], H: [82, 172], ft: 188 }, props: [pl(64, 168, 24, 143, 9), prc(58, 162, 34, 8, 3), pl(70, 170, 70, FLOOR, 4), pl(96, 176, 182, 92, 4)], eq: [{ at: 'T', t: 'plat', ang: 45, dx: 3, dy: -3 }], tip: 'Ноги прямі. Штовхайте платформу лише носками.' },
  lunge: { a: { x: 98, y: 110, tor: 180, F: [121, 186], F2: [74, 186], ua: 0, fa: 0 }, b: { x: 96, y: 140, tor: 178, F: [124, 186], F2: [58, 182], kb2: -1, ft2: 12, ua: 0, fa: 0 }, eq: [{ at: 'H', t: 'db' }], tip: 'Крок уперед, опускайтесь, доки заднє коліно майже не торкнеться підлоги. Корпус рівно.' },
  bulgarian: { a: { x: 100, y: 112, tor: 180, F: [122, 186], F2: [50, 150], kb2: -1, ft2: 300, ua: 0, fa: 0 }, b: { x: 98, y: 140, tor: 172, F: [124, 186], F2: [50, 150], kb2: -1, ft2: 300, ua: 0, fa: 0 }, props: fBench(28, 70, 152), eq: [{ at: 'H', t: 'db' }], tip: 'Задня нога на лаві. Опускайтесь прямо вниз, вага на передній нозі.' },
  stepup: { a: { x: 96, y: 112, tor: 172, F: [130, 146], F2: [94, 186], ua: 0, fa: 0 }, b: { x: 128, y: 68, tor: 180, F: [132, 146], F2: [116, 128], kb2: -1, ua: 0, fa: 0 }, props: [prc(112, 150, 60, 40, 3)], eq: [{ at: 'H', t: 'db' }], tip: 'Ставте всю стопу на платформу й піднімайтесь за рахунок передньої ноги.' },
  legExt: { a: W(SEAT, { sh: 2 }), b: W(SEAT, { sh: 84 }), props: fSeat(), eq: [{ at: 'A', t: 'pad', dx: 3, dy: -4 }], tip: 'Розгинайте ноги до кінця, затримайтесь на секунду вгорі.' },
  legCurl: { a: { x: 95, y: 141, tor: 90, hd: 85, th: 270, sh: 270, ua: 30, fa: 60 }, b: { x: 95, y: 141, tor: 90, hd: 85, th: 270, sh: 160, ua: 30, fa: 60 }, props: fBench(40, 156, 146), eq: [{ at: 'A', t: 'pad', dy: -7 }], tip: 'Таз притиснутий до лави. Згинайте ноги до сідниць, опускайте повільно.' },
  seatLegCurl: { a: W(SEAT, { sh: 88 }), b: W(SEAT, { sh: 345 }), props: fSeat(), eq: [{ at: 'A', t: 'pad', dy: 6 }], tip: 'Згинайте ноги під сидіння, коліна не рухаються.' },
  adductor: { v: 'front', a: W(FS, { th: 50, sh: 30 }), b: W(FS, { th: 8, sh: 2 }), props: [prc(76, 146, 48, 7, 3), prc(88, 70, 24, 76, 4)], eq: [{ at: 'K', t: 'vpad' }], tip: 'Зводьте ноги разом за рахунок внутрішньої поверхні стегон, повертайте повільно.' },
  abductor: { v: 'front', a: W(FS, { th: 8, sh: 2 }), b: W(FS, { th: 50, sh: 30 }), props: [prc(76, 146, 48, 7, 3), prc(88, 70, 24, 76, 4)], eq: [{ at: 'K', t: 'vpad' }], tip: 'Розводьте ноги в сторони за рахунок сідниць, затримайтесь у крайній точці.' },
  hipThrust: { a: { x: 92, y: 178, tor: 252, hd: 250, F: [134, 186], H: [92, 168] }, b: { x: 96, y: 138, tor: 268, hd: 260, F: [134, 186], H: [96, 132] }, props: fBench(20, 62, 146), eq: [{ at: 'hip', t: 'bar', dy: -9 }], tip: 'Лопатки на лаві. Піднімайте таз до прямої лінії «коліна — плечі», стискайте сідниці.' },
  glute: { a: W(LYF, { ua: 90, fa: 90 }), b: { x: 110, y: 152, tor: 300, hd: 270, F: [152, 186], ua: 84, fa: 92 }, tip: 'П’яти близько до таза. Піднімайте таз, стискаючи сідниці, і опускайте.' },
  cableKick: { a: { x: 100, y: 108, tor: 168, hd: 170, F: [102, 186], F2: [100, 186], H: [128, 96] }, b: { x: 100, y: 108, tor: 165, hd: 168, th: 318, sh: 318, F2: [100, 186], H: [128, 96] }, props: fTower(150), cable: [{ from: [150, 180], to: 'A' }], tip: 'Відводьте пряму ногу назад за рахунок сідниці, не прогинаючи поперек.' },
  calf: { a: W(ST, { ft: 90, ua: 0, fa: 0 }), b: W(ST, { y: 99, F: [100, 177], ft: 32, ua: 0, fa: 0 }), props: [prc(94, 186, 46, 4, 1)], eq: [{ at: 'H', t: 'db' }], tip: 'Підніміться на носки якомога вище, затримайтесь і опустіть п’яти нижче.' },
  seatCalf: { a: W(SEAT, { th: null, sh: null, F: [132, 187], ft: 90 }), b: W(SEAT, { th: null, sh: null, F: [132, 179], ft: 35 }), props: fSeat(92, false), eq: [{ at: 'K', t: 'pad', dy: -7 }], tip: 'Піднімайте п’яти якомога вище, коліна під валиком.' },
  crunch: { a: W(LYF, HEADHANDS), b: W(LYF, HEADHANDS, { tor: 238, hd: 228 }), tip: 'Поперек притиснутий до підлоги. Підкручуйте плечі до таза, не тягніть голову руками.' },
  cableCrunch: { a: { x: 100, y: 140, tor: 172, hd: 174, th: 0, sh: 270, ft: 330, uaR: -120, faR: 20 }, b: { x: 100, y: 140, tor: 120, hd: 110, th: 0, sh: 270, ft: 330, uaR: -120, faR: 20 }, props: fTower(60), cable: [{ from: [60, 12] }], eq: [{ at: 'H', t: 'rope' }], tip: 'Скручуйтесь униз за рахунок преса, таз нерухомий.' },
  hangLR: { a: W(HANG, { F: null, th: 2, sh: 2 }), b: W(HANG, { F: null, th: 92, sh: 92 }), noFloor: true, props: fBar(), tip: 'Піднімайте ноги без розгойдування до горизонталі або вище.' },
  lyingLR: { a: W(LYF, { F: null, th: 88, sh: 88, ft: 180, ua: 90, fa: 90 }), b: W(LYF, { F: null, th: 180, sh: 180, ft: 270, ua: 90, fa: 90 }), tip: 'Поперек притиснутий. Піднімайте прямі ноги вертикально, опускайте не торкаючись підлоги.' },
  twist: { v: 'front', a: { x: 100, y: 182, tor: 194, hd: 194, th: 146, sh: 28, lth: 22, H: [72, 176], H2: [80, 176], eb: 1, eb2: -1 }, b: { x: 100, y: 182, tor: 166, hd: 166, th: 146, sh: 28, lth: 22, H: [128, 176], H2: [120, 176], eb: -1, eb2: 1 }, eq: [{ at: 'mid', t: 'pad', r: 8, mirror: false }], tip: 'Ноги на вазі, корпус нахилений назад. Повертайте корпус з боку в бік.' },
  bicycle: { a: W(LYF, HEADHANDS, { tor: 250, hd: 240, F: null, th: 150, sh: 80, th2: 100, sh2: 100 }), b: W(LYF, HEADHANDS, { tor: 250, hd: 240, F: null, th: 100, sh: 100, th2: 150, sh2: 80 }), tip: 'Тягніть лікоть до протилежного коліна, по черзі.' },
  abWheel: { a: { x: 66, y: 148, tor: 125, hd: 130, th: 352, sh: 270, ft: 0, H: [104, 180] }, b: { x: 88, y: 164, tor: 98, hd: 95, th: 300, sh: 270, ft: 0, H: [182, 176] }, eq: [{ at: 'H', t: 'wheel', dy: 4 }], tip: 'Прес напружений, поперек не прогинається. Котіть ролик уперед і повертайтесь.' },
  plank: { a: W(PLANK), b: W(PLANK), tip: 'Тримайте тіло рівною лінією, прес і сідниці напружені.' },
  sidePlank: { a: W(PLANK, { y: 170, aL2: 0.95, ua2: 180, fa2: 180 }), b: W(PLANK, { aL2: 0.95, ua2: 180, fa2: 180 }), tip: 'Лікоть під плечем, тіло рівне, таз не провисає.' },
  wristCurl: { a: { x: 92, y: 149, tor: 160, hd: 165, th: 90, sh: 0, ua: 10, fa: 95, hn: 25 }, b: { x: 92, y: 149, tor: 160, hd: 165, th: 90, sh: 0, ua: 10, fa: 95, hn: 140 }, props: fSeat(92, false), eq: [{ at: 'HE', t: 'pad', r: 5 }], tip: 'Передпліччя на стегнах. Рухаються лише кисті.' },
  farmers: { a: W(ST, { F: [120, 186], F2: [80, 186], ua: 0, fa: 0 }), b: W(ST, { F: [80, 186], F2: [120, 186], ua: 0, fa: 0 }), eq: [{ at: 'H', t: 'db' }], tip: 'Тримайте важкі гантелі, плечі назад, ідіть рівним кроком.' },
  run: { a: { x: 100, y: 108, tor: 172, hd: 172, F: [126, 176], F2: [64, 170], ua: 320, fa: 30, ua2: 40, fa2: 130 }, b: { x: 100, y: 108, tor: 172, hd: 172, F: [64, 170], F2: [126, 176], ua: 40, fa: 130, ua2: 320, fa2: 30 }, tip: 'Рівний темп, корпус трохи нахилений уперед, руки працюють у такт.' },
  walk: { a: W(ST, { F: [118, 186], F2: [82, 186], ua: 345, fa: 355, ua2: 15, fa2: 30 }), b: W(ST, { F: [82, 186], F2: [118, 186], ua: 15, fa: 30, ua2: 345, fa2: 355 }), tip: 'Енергійний крок, спина рівна.' },
  bike: { a: { x: 85, y: 116, tor: 145, hd: 150, H: [136, 108], F: [106, 147], F2: [106, 183] }, b: { x: 85, y: 116, tor: 145, hd: 150, H: [136, 108], F: [106, 183], F2: [106, 147] }, props: [pl(74, 122, 96, 122, 6), pl(85, 124, 106, 165, 5), pl(106, 165, 136, 110, 5), pl(130, 106, 142, 106, 5), pl(62, FLOOR - 2, 150, FLOOR - 2, 6), pci(106, 165, 18)], tip: 'Сідло на рівні стегна, коліно злегка зігнуте внизу. Рівний темп.' },
  elliptical: { a: { x: 100, y: 96, tor: 178, F: [124, 174], F2: [78, 170], H: [120, 86], H2: [96, 96] }, b: { x: 100, y: 96, tor: 178, F: [78, 170], F2: [124, 174], H: [96, 96], H2: [120, 86] }, props: [pl(40, FLOOR - 2, 175, FLOOR - 2, 6), pl(160, FLOOR, 166, 90, 5)], cable: [{ from: [132, 178] }], tip: 'Рухайтесь плавно, працюйте і руками, і ногами.' },
  rowing: { a: { x: 88, y: 164, tor: 157, hd: 160, F: [142, 174], H: [166, 148], ftR: 100 }, b: { x: 62, y: 164, tor: 200, hd: 192, F: [140, 174], H: [92, 138], ftR: 100 }, props: [pl(20, 180, 186, 180, 5), pci(176, 150, 14), pl(150, 160, 150, 180, 6)], cable: [{ from: [170, 150] }], eq: [{ at: 'hip', t: 'seat' }, { at: 'H', t: 'handle' }], tip: 'Спершу ноги, потім корпус, потім руки. Повертайтесь у зворотному порядку.' },
  stairs: { a: { x: 100, y: 100, tor: 175, F: [116, 168], F2: [92, 182], ua: 20, fa: 90 }, b: { x: 100, y: 100, tor: 175, F: [116, 182], F2: [92, 168], ua: 20, fa: 90 }, props: [prc(70, 186, 70, 4, 1), pl(150, FLOOR, 150, 96, 5), pl(126, 96, 150, 96, 5)], eq: [{ at: 'A', t: 'handle', dy: 6 }], tip: 'Ставте на педаль всю стопу, не спирайтесь сильно на поручні.' },
  jumpRope: { v: 'front', a: W(FST, { ua: 18, fa: 50, rope: -50 }), b: W(FST, { y: 96, F: [104, 174], ua: 18, fa: 50, ft: 20, rope: 250 }), eq: [{ at: 'H', t: 'ropeArc', cx: 100, cy: -40, mirror: false }], tip: 'Стрибки на носках, кисті обертають скакалку, лікті біля тулуба.' },
  burpee: { a: W(ST), b: W(PUSHUP), tip: 'З положення стоячи — в упор лежачи, віджимання, назад і вистрибування вгору.' },
  kbSwing: { a: { x: 76, y: 114, tor: 122, hd: 128, F: [98, 186], ua: 352, fa: 345 }, b: W(ST, { ua: 90, fa: 90 }), eq: [{ at: 'H', t: 'kb' }], tip: 'Рух іде від таза: різко випрямляйтесь, гиря летить до рівня грудей.' },
  clean: { a: { x: 76, y: 136, tor: 116, hd: 125, F: [100, 186], H: [112, 170] }, b: W(ST, { uaR: -85, faR: 60 }), eq: [{ at: 'H', t: 'bar' }], tip: 'Вибухово тягніть штангу з підлоги й підхоплюйте її на груди, лікті вперед.' },
  boxJump: { a: { x: 84, y: 136, tor: 140, hd: 150, F: [96, 186], ua: 300, fa: 300 }, b: { x: 146, y: 80, tor: 180, F: [148, 156], ua: 60, fa: 110 }, props: [prc(120, 160, 56, 30, 3)], tip: 'Махом рук вистрибуйте на тумбу, приземляйтесь м’яко на всю стопу.' },
};

/* Вправа → шаблон руху (і заміна снаряду). */
const EX_FIG = {
  'bench-press': 'bench', 'close-grip-bench': ['bench', 'bar', 'Хват вужчий за плечі, лікті ближче до тулуба.'], 'db-bench': ['bench', 'db'], 'smith-bench': ['bench', 'bar', null, true],
  'incline-bench': 'incline', 'incline-db-bench': ['incline', 'db'], 'decline-bench': 'decline', 'chest-press-machine': 'chestpress',
  'db-fly': 'fly', 'pec-deck': 'pecdeck', 'cable-crossover': 'crossover', 'pullover': 'pullover', 'pushups': 'pushup', 'dips-chest': 'dips', 'dips-triceps': 'dips',
  'pullups': 'pullup', 'chinups': ['pullup', null, 'Хват долонями до себе, на ширині плечей.'], 'dead-hang': 'hang',
  'lat-pulldown': 'pulldown', 'close-pulldown': ['pulldown', null, 'Вузька рукоять, тягніть до низу грудей.'],
  'seated-row': 'seatrow', 'machine-row': 'seatrow', 'barbell-row': 'row', 't-bar-row': 'row', 'db-row': ['row', 'db', 'Одна рука й коліно на лаві, тягніть гантель до пояса.'],
  'straight-arm-pulldown': 'straightpd', 'deadlift': 'deadlift', 'sumo-deadlift': ['deadlift', 'bar', 'Ноги широко, носки назовні, хват між колінами.'],
  'hyperextension': 'hyper', 'shrugs': 'shrug', 'db-shrugs': ['shrug', 'db'],
  'ohp': 'ohp', 'db-shoulder-press': 'pressSeat', 'arnold-press': ['pressSeat', 'db', 'Внизу долоні до себе, під час жиму розвертайте їх вперед.'], 'machine-shoulder-press': ['pressSeat', 'handle'],
  'lateral-raise': 'lateral', 'cable-lateral': ['lateral', 'handle'], 'front-raise': 'frontRaise', 'rear-delt-fly': 'rearFly', 'reverse-pec-deck': 'rpecdeck',
  'face-pull': 'facepull', 'upright-row': 'upright',
  'barbell-curl': 'curl', 'ez-curl': ['curl', 'ez'], 'db-curl': ['curl', 'db'], 'hammer-curl': ['curl', 'db', 'Долоні дивляться одна на одну (нейтральний хват).'], 'cable-curl': ['curl', 'handle'], 'reverse-curl': ['curl', 'bar', 'Хват зверху (долоні вниз).'],
  'preacher-curl': 'preacher', 'concentration-curl': 'concCurl', 'incline-db-curl': 'inclineCurl',
  'triceps-pushdown': 'pushdown', 'rope-pushdown': ['pushdown', 'rope'], 'french-press': 'french', 'overhead-db-ext': 'ohExt', 'kickback': 'kickback', 'bench-dips': 'benchDips',
  'squat': 'squat', 'smith-squat': ['squat', 'bar', null, true], 'hack-squat': ['squat', 'bar', 'Спина притиснута до спинки тренажера.'], 'front-squat': 'frontSquat', 'goblet-squat': 'goblet', 'bw-squat': 'bwSquat', 'thrusters': 'thruster',
  'leg-press': 'legpress', 'leg-press-calf': 'legpressCalf', 'lunges': 'lunge', 'bulgarian-split': 'bulgarian', 'step-ups': 'stepup',
  'leg-extension': 'legExt', 'leg-curl': 'legCurl', 'seated-leg-curl': 'seatLegCurl', 'rdl': 'rdl', 'adductor': 'adductor', 'abductor': 'abductor',
  'hip-thrust': 'hipThrust', 'glute-bridge': 'glute', 'cable-kickback': 'cableKick',
  'standing-calf': 'calf', 'seated-calf': 'seatCalf',
  'crunches': 'crunch', 'cable-crunch': 'cableCrunch', 'hanging-leg-raise': 'hangLR', 'lying-leg-raise': 'lyingLR', 'russian-twist': 'twist', 'bicycle-crunch': 'bicycle', 'ab-wheel': 'abWheel', 'plank': 'plank', 'side-plank': 'sidePlank',
  'wrist-curl': 'wristCurl', 'farmers-walk': 'farmers',
  'treadmill': ['run', null, null, false, 'tread'], 'running': 'run', 'walking': 'walk', 'bike': 'bike', 'elliptical': 'elliptical', 'rowing': 'rowing', 'stairs': 'stairs', 'jump-rope': 'jumpRope',
  'burpees': 'burpee', 'kb-swing': 'kbSwing', 'thrusters': 'thruster', 'power-clean': 'clean', 'box-jump': 'boxJump',
};

/* Збирає шаблон руху для вправи з урахуванням снаряду. */
const figCache = {};
function figPattern(exId) {
  if (figCache[exId] !== undefined) return figCache[exId];
  const m = EX_FIG[exId];
  if (!m) return (figCache[exId] = null);
  const [pk, eqT, tip, smith, extra] = Array.isArray(m) ? m : [m];
  const base = FIG_PATTERNS[pk];
  if (!base) return (figCache[exId] = null);
  const pat = { ...base, eq: (base.eq || []).map(e => (eqT && ['bar', 'db', 'ez', 'handle', 'rope'].includes(e.t) ? { ...e, t: eqT } : e)), props: [...(base.props || [])] };
  if (smith) pat.props.unshift(pl(70, 6, 70, FLOOR, 3), pl(134, 6, 134, FLOOR, 3));
  if (extra === 'tread') pat.props.unshift(prc(24, FLOOR - 4, 152, 6, 3), pl(170, FLOOR - 2, 178, 96, 5), prc(166, 88, 24, 8, 3));
  pat.tip = tip ? tip + ' ' + (base.tip || '') : base.tip;
  const front = pat.v === 'front';
  pat.ra = fResolve(pat.a, front, pat.noFloor);
  pat.rb = fResolve(pat.b, front, pat.noFloor);
  // Кадр по фігурі (обидві пози), квадратний, з полями.
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const r of [pat.ra, pat.rb]) {
    const J = fJoints(r, front);
    for (const k of ['hip', 'neck', 'S', 'S2', 'E', 'E2', 'H', 'H2', 'P', 'P2', 'K', 'K2', 'A', 'A2', 'T', 'T2']) {
      const q = J[k]; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (const e of pat.eq || []) { const q = J[e.at]; if (!q) continue; const m = e.t === 'plat' ? 24 : e.t === 'bar' ? (e.r || 17) : 10; x0 = Math.min(x0, q[0] - m); x1 = Math.max(x1, q[0] + m); y0 = Math.min(y0, q[1] - m); y1 = Math.max(y1, q[1] + m); }
    x0 = Math.min(x0, J.head[0] - 10); x1 = Math.max(x1, J.head[0] + 10); y0 = Math.min(y0, J.head[1] - 10); y1 = Math.max(y1, J.head[1] + 10);
  }
  const pad = 12, side = Math.max(x1 - x0, y1 - y0) + pad * 2;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let vx = cx - side / 2, vy = cy - side / 2;
  vy = Math.min(vy, FLOOR + 8 - side);
  pat.vb = [vx, vy, side, side].map(n => Math.round(n)).join(' ');
  return (figCache[exId] = pat);
}
const hasFig = exId => !!figPattern(exId);
const figSvgCache = {};
function figSVG(exId, which, cls = '') {
  const key = exId + '|' + which + '|' + cls;
  if (typeof which !== 'number' && figSvgCache[key]) return figSvgCache[key];
  const pat = figPattern(exId);
  if (!pat) return '';
  if (typeof which !== 'number') return (figSvgCache[key] = `<svg class="fig ${cls}" viewBox="${pat.vb}" aria-hidden="true">${fDraw(which === 'b' ? pat.rb : pat.ra, pat)}</svg>`);
  const r = typeof which === 'number' ? fLerp(pat.ra, pat.rb, which) : which === 'b' ? pat.rb : pat.ra;
  return `<svg class="fig ${cls}" viewBox="${pat.vb}" aria-hidden="true">${fDraw(r, pat)}</svg>`;
}
const figViewBox = exId => (figPattern(exId) || {}).vb || '0 -14 200 214';
function figInner(exId, t) {
  const pat = figPattern(exId);
  return pat ? fDraw(fLerp(pat.ra, pat.rb, t), pat) : '';
}
