'use strict';

/* ============================================================
   Animierte Strichfiguren für alle Übungen.
   Jede Übung hat eine Start- (a) und eine End-Pose (b); die Figur
   wird zwischen beiden hin- und herbewegt (Schleife).

   Koordinaten: viewBox 240×140, Boden bei y=124, Figur schaut nach rechts.
   Winkel in Grad, mathematisch: 0° = rechts, 90° = oben, 180° = links, 270° = unten.
   Pose-Felder:
     t, h      Rumpfwinkel (Hüfte→Hals) / Kopfwinkel
     hip | pin Hüftposition  oder  {j:'A'|'K', at:[x,y]} = Knöchel/Knie festgenagelt
     arm/leg   [Oberarm/-schenkel, Unterarm/-schenkel] als Winkel
     hand/foot Zielpunkt (2-Gelenk-IK), ab/lb = Beugerichtung (±1)
     arm2/leg2/hand2/foot2  das hintere Körper-Seite (Standard: wie vorne)
   ============================================================ */

(function () {
  const D = Math.PI / 180;
  const L = { torso: 38, th: 28, sh: 28, up: 19, fo: 18, head: 13 };
  const dir = a => [Math.cos(a * D), -Math.sin(a * D)];
  const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function ik(root, tgt, l1, l2, bend) {
    const dx = tgt[0] - root[0], dy = root[1] - tgt[1];
    let d = Math.hypot(dx, dy);
    d = clamp(d, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
    const base = Math.atan2(dy, dx);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const a1 = base + bend * A;
    const ex = l1 * Math.cos(a1), ey = l1 * Math.sin(a1);
    const a2 = Math.atan2(dy - ey, dx - ex);
    return [a1 / D, a2 / D];
  }

  function norm(o) {
    const p = { t: o.t, h: o.h == null ? o.t : o.h };
    if (o.pin) p.pin = o.pin; else p.hip = o.hip;
    p.arm = o.hand ? { to: o.hand, b: o.ab == null ? -1 : o.ab } : { a: o.arm || [-90, 0] };
    p.arm2 = o.hand2 ? { to: o.hand2, b: o.ab2 == null ? p.arm.b || -1 : o.ab2 } : (o.arm2 ? { a: o.arm2 } : null);
    p.leg = o.foot ? { to: o.foot, b: o.lb == null ? 1 : o.lb } : { a: o.leg || [o.t + 180, o.t + 180] };
    p.leg2 = o.foot2 ? { to: o.foot2, b: o.lb2 == null ? p.leg.b || 1 : o.lb2 } : (o.leg2 ? { a: o.leg2 } : null);
    return p;
  }

  function legOffset(pin, a) {
    const th = dir(a[0]), sh = dir(a[1]);
    return pin.j === 'K' ? [th[0] * L.th, th[1] * L.th] : [th[0] * L.th + sh[0] * L.sh, th[1] * L.th + sh[1] * L.sh];
  }

  function resolve(P) {
    if (P._r) return P._r;
    const legN = P.leg, legF = P.leg2 || P.leg, armN = P.arm, armF = P.arm2 || P.arm;
    let hip = P.hip;
    if (P.pin) { const o = legOffset(P.pin, legN.a); hip = [P.pin.at[0] - o[0], P.pin.at[1] - o[1]]; }
    const neck = add(hip, dir(P.t), L.torso);
    const lim = (root, l, l1, l2) => l.a ? l.a : ik(root, l.to, l1, l2, l.b);
    return (P._r = { hip, t: P.t, h: P.h, arm: lim(neck, armN, L.up, L.fo), arm2: lim(neck, armF, L.up, L.fo), leg: lim(hip, legN, L.th, L.sh), leg2: lim(hip, legF, L.th, L.sh) });
  }

  function mix(A, B, k) {
    const m = (x, y) => x + (y - x) * k, mv = (u, v) => u.map((e, i) => m(e, v[i]));
    // Winkel immer auf dem kürzesten Weg mischen (sonst schwingt z. B. 0° → 270° über 135°)
    const ma = (x, y) => x + (((y - x + 540) % 360) - 180) * k, mva = (u, v) => u.map((e, i) => ma(e, v[i]));
    const ra = resolve(A), rb = resolve(B);
    const t = ma(A.t, B.t), h = ma(A.h, B.h);
    const limbAng = n => mva(ra[n], rb[n]);
    const legs = { leg: limbAng('leg'), leg2: limbAng('leg2') };
    let hip;
    if (A.pin && B.pin && A.leg.a && B.leg.a) {
      const at = mv(A.pin.at, B.pin.at);
      const o = legOffset(A.pin, legs.leg);
      hip = [at[0] - o[0], at[1] - o[1]];
    } else hip = mv(ra.hip, rb.hip);
    const neck = add(hip, dir(t), L.torso);
    const sameIk = (x, y) => x && y && x.to && y.to;
    const lim = (name, root, l1, l2, la, lb, fallback) => {
      const x = la, y = lb;
      if (sameIk(x, y)) return ik(root, mv(x.to, y.to), l1, l2, x.b);
      return fallback;
    };
    const arm = lim('arm', neck, L.up, L.fo, A.arm, B.arm, limbAng('arm'));
    const arm2 = lim('arm2', neck, L.up, L.fo, A.arm2 || A.arm, B.arm2 || B.arm, limbAng('arm2'));
    const leg = lim('leg', hip, L.th, L.sh, A.leg, B.leg, legs.leg);
    const leg2 = lim('leg2', hip, L.th, L.sh, A.leg2 || A.leg, B.leg2 || B.leg, legs.leg2);
    return { hip, t, h, arm, arm2, leg, leg2 };
  }

  function joints(S) {
    const hip = S.hip, neck = add(hip, dir(S.t), L.torso), head = add(neck, dir(S.h), L.head);
    const chain = (root, a, l1, l2) => { const m = add(root, dir(a[0]), l1); return [m, add(m, dir(a[1]), l2)]; };
    const [E, W] = chain(neck, S.arm, L.up, L.fo), [E2, W2] = chain(neck, S.arm2, L.up, L.fo);
    const [K, A] = chain(hip, S.leg, L.th, L.sh), [K2, A2] = chain(hip, S.leg2, L.th, L.sh);
    const foot = (ank, a) => add(ank, dir(a[1] + 90), 8);
    return { hip, neck, head, E, W, E2, W2, K, A, K2, A2, F: foot(A, S.leg), F2: foot(A2, S.leg2) };
  }

  /* ---------- Requisiten ---------- */
  const ST = 'fill="#e9e2d3" stroke="#b9b09f" stroke-width="2"';
  const LN = 'stroke="#b9b09f" stroke-width="3" stroke-linecap="round"';
  const wall = `<rect x="199" y="4" width="14" height="120" ${ST}/>`;
  const counter = `<rect x="162" y="82" width="76" height="8" rx="2" ${ST}/><line x1="230" y1="90" x2="230" y2="124" ${LN}/><line x1="170" y1="90" x2="170" y2="124" ${LN} opacity=".45"/>`;
  const sofa = `<rect x="150" y="100" width="88" height="24" rx="5" ${ST}/><rect x="216" y="66" width="22" height="58" rx="6" ${ST}/>`;
  const table = `<rect x="168" y="68" width="70" height="7" rx="2" ${ST}/><line x1="232" y1="75" x2="232" y2="124" ${LN}/><line x1="188" y1="75" x2="188" y2="124" ${LN} opacity=".45"/>`;
  const bar = `<line x1="108" y1="18" x2="192" y2="18" stroke="#8c8574" stroke-width="5" stroke-linecap="round"/><line x1="108" y1="18" x2="108" y2="6" ${LN}/><line x1="192" y1="18" x2="192" y2="6" ${LN}/>`;
  const chair = `<rect x="68" y="96" width="46" height="6" rx="2" ${ST}/><line x1="72" y1="102" x2="72" y2="124" ${LN}/><line x1="110" y1="102" x2="110" y2="124" ${LN}/><line x1="70" y1="96" x2="70" y2="58" ${LN}/>`;
  const stool = `<rect x="62" y="96" width="42" height="6" rx="2" ${ST}/><line x1="67" y1="102" x2="67" y2="124" ${LN}/><line x1="99" y1="102" x2="99" y2="124" ${LN}/>`;
  const frame = `<line x1="166" y1="14" x2="166" y2="124" stroke="#b9b09f" stroke-width="8" stroke-linecap="round"/>`;

  /* ---------- Posen ---------- */
  const F = {};
  const def = (k, props, a, b, mids) => { F[k] = { props, a: norm(a), b: norm(b), frames: [norm(a), ...(mids || []).map(norm), norm(b)] }; };

  // Drücken
  def('push:0', wall, { pin: { j: 'A', at: [125, 119] }, t: 68, hand: [197, 31] }, { pin: { j: 'A', at: [125, 119] }, t: 55, hand: [197, 31] });
  def('push:1', counter, { pin: { j: 'A', at: [112, 119] }, t: 52, hand: [176, 82] }, { pin: { j: 'A', at: [112, 119] }, t: 42, hand: [176, 82] });
  def('push:2', sofa, { pin: { j: 'A', at: [100, 119] }, t: 36, hand: [174, 100] }, { pin: { j: 'A', at: [100, 119] }, t: 22, hand: [174, 100] });
  def('push:3', '', { pin: { j: 'K', at: [110, 119] }, t: 33, leg: [213, 150], hand: [160, 120] }, { pin: { j: 'K', at: [110, 119] }, t: 18, leg: [198, 150], hand: [160, 120] });
  def('push:4', '', { pin: { j: 'A', at: [70, 119] }, t: 22.5, hand: [160, 120] }, { pin: { j: 'A', at: [70, 119] }, t: 8, hand: [160, 120] });

  // Ziehen
  def('pull:0', '', { hip: [95, 116], t: 0, leg: [180, 180], arm: [0, 0] }, { hip: [95, 113], t: 9, h: 18, leg: [168, 168], arm: [16, 16] });
  def('pull:1', table, { pin: { j: 'A', at: [96, 119] }, t: -12, leg: [180, 270], hand: [170, 71] }, { pin: { j: 'A', at: [96, 119] }, t: 30, leg: [180, 270], hand: [170, 71] });
  def('pull:2', table, { pin: { j: 'A', at: [60, 119] }, t: 8.8, hand: [170, 71] }, { pin: { j: 'A', at: [60, 119] }, t: 24, hand: [170, 71] });
  def('pull:3', bar, { hip: [150, 94], t: 90, leg: [270, 150], hand: [158, 19], ab: -1 }, { hip: [150, 60], t: 90, leg: [270, 150], hand: [158, 19], ab: -1 });
  def('pull:4', bar, { hip: [150, 94], t: 90, leg: [270, 160], hand: [158, 19], ab: -1 }, { hip: [150, 60], t: 90, leg: [270, 160], hand: [158, 19], ab: -1 });

  // Beine
  def('squat:0', chair,
    { pin: { j: 'A', at: [120, 119] }, t: 78, leg: [0, -100], arm: [0, 0] },
    { pin: { j: 'A', at: [120, 119] }, t: 90, leg: [-90, -90], arm: [0, 0] },
    [{ pin: { j: 'A', at: [120, 119] }, t: 42, leg: [-32, -95], arm: [10, 10] }]);
  def('squat:1', '', { pin: { j: 'A', at: [110, 119] }, t: 90, leg: [-90, -90], arm: [0, 0] }, { pin: { j: 'A', at: [110, 119] }, t: 55, leg: [-10, 250], arm: [0, 0] });
  def('squat:2', '', { pin: { j: 'A', at: [110, 119] }, t: 90, leg: [270, 270], leg2: [270, 270] }, { pin: { j: 'A', at: [110, 119] }, t: 90, leg: [-5, 270], leg2: [250, 190] });
  def('squat:3', stool, { hip: [136, 66], t: 88, foot: [150, 119], lb: 1, foot2: [92, 94], lb2: 1 }, { hip: [122, 92], t: 78, foot: [150, 119], lb: 1, foot2: [92, 94], lb2: 1 });
  def('squat:4', frame, { hip: [125, 63], t: 90, foot: [125, 119], lb: 1, leg2: [-35, -35], hand: [158, 38] }, { hip: [104, 96], t: 55, foot: [125, 119], lb: 1, leg2: [2, 2], hand: [158, 54] });

  // Po & Hüfte
  def('hinge:0', '', { hip: [102, 119], t: 0, h: 0, foot: [70, 119], lb: -1, arm: [184, 184] }, { hip: [108, 90], t: -48, h: -5, foot: [70, 119], lb: -1, arm: [184, 184] });
  def('hinge:1', '', { hip: [108, 90], t: -48, h: -5, foot: [70, 119], lb: -1, arm: [184, 184] }, { hip: [108, 90], t: -48, h: -5, foot: [70, 119], lb: -1, leg2: [70, 250], arm: [184, 184] });
  def('hinge:2', '', { hip: [102, 119], t: 0, h: 0, foot: [70, 119], lb: -1, leg2: [135, 135], arm: [184, 184] }, { hip: [108, 90], t: -48, h: -5, foot: [70, 119], lb: -1, leg2: [132, 132], arm: [184, 184] });
  def('hinge:3', sofa.replace('y="100"', 'y="102"'), { hip: [114, 112], t: 18, h: 10, foot: [70, 119], lb: -1, leg2: [140, 140], arm: [185, 185] }, { hip: [115, 88], t: -19, h: 10, foot: [70, 119], lb: -1, leg2: [161, 161], arm: [185, 185] });

  // Rumpf
  def('core:0', '', { hip: [100, 119], t: 0, h: 0, leg: [90, 180], arm: [90, 90] }, { hip: [100, 119], t: 0, h: 0, leg: [90, 180], leg2: [178, 180], arm: [8, 0], arm2: [90, 90] });
  def('core:1', '', { pin: { j: 'K', at: [89, 119] }, t: 17.6, leg: [197.6, 150], hand: [170, 118] }, { pin: { j: 'K', at: [89, 119] }, t: 20, leg: [200, 150], hand: [170, 118] });
  def('core:2', '', { pin: { j: 'A', at: [60, 119] }, t: 12.3, hand: [170, 118] }, { pin: { j: 'A', at: [60, 119] }, t: 15, hand: [170, 118] });
  def('core:3', '', { hip: [100, 119], t: 0, h: 0, leg: [180, 180], arm: [0, 0] }, { hip: [100, 118], t: 14, h: 18, leg: [164, 164], arm: [14, 14] });

  /* ---------- Zeichnen ---------- */
  const f1 = n => Math.round(n * 10) / 10;
  const pts = (...p) => p.map(q => f1(q[0]) + ',' + f1(q[1])).join(' ');
  const SW = 7;
  const NEAR = '#1f7a6d', FAR = '#8fbfb6', TORSO = '#155b51', HEAD = '#ff7a45';

  function svgFor(key) {
    const fx = F[key]; if (!fx) return '';
    return `<svg class="fig" data-fx="${key}" viewBox="0 0 240 140" role="img" aria-label="Animierte Darstellung der Übung">
      <line x1="0" y1="125" x2="240" y2="125" stroke="#cfc7b6" stroke-width="2"/>
      ${fx.props}
      <polyline class="fl" fill="none" stroke="${FAR}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline class="fa" fill="none" stroke="${FAR}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"/>
      <line class="ff" stroke="${FAR}" stroke-width="${SW - 1}" stroke-linecap="round"/>
      <line class="to" stroke="${TORSO}" stroke-width="${SW + 2}" stroke-linecap="round"/>
      <polyline class="nl" fill="none" stroke="${NEAR}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"/>
      <line class="nf" stroke="${NEAR}" stroke-width="${SW - 1}" stroke-linecap="round"/>
      <polyline class="na" fill="none" stroke="${NEAR}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"/>
      <circle class="hd" r="8.5" fill="${HEAD}"/>
    </svg>`;
  }

  function poseAt(fx, k) {
    const n = fx.frames.length - 1, x = clamp(k, 0, 1) * n, i = Math.min(n - 1, Math.floor(x));
    return mix(fx.frames[i], fx.frames[i + 1], x - i);
  }

  function paint(svg, k) {
    const fx = F[svg.dataset.fx]; if (!fx) return;
    const els = svg._e || (svg._e = {
      fl: svg.querySelector('.fl'), fa: svg.querySelector('.fa'), ff: svg.querySelector('.ff'), to: svg.querySelector('.to'),
      nl: svg.querySelector('.nl'), nf: svg.querySelector('.nf'), na: svg.querySelector('.na'), hd: svg.querySelector('.hd')
    });
    const J = joints(poseAt(fx, k));
    els.fl.setAttribute('points', pts(J.hip, J.K2, J.A2));
    els.fa.setAttribute('points', pts(J.neck, J.E2, J.W2));
    els.ff.setAttribute('x1', f1(J.A2[0])); els.ff.setAttribute('y1', f1(J.A2[1])); els.ff.setAttribute('x2', f1(J.F2[0])); els.ff.setAttribute('y2', f1(J.F2[1]));
    els.to.setAttribute('x1', f1(J.hip[0])); els.to.setAttribute('y1', f1(J.hip[1])); els.to.setAttribute('x2', f1(J.neck[0])); els.to.setAttribute('y2', f1(J.neck[1]));
    els.nl.setAttribute('points', pts(J.hip, J.K, J.A));
    els.nf.setAttribute('x1', f1(J.A[0])); els.nf.setAttribute('y1', f1(J.A[1])); els.nf.setAttribute('x2', f1(J.F[0])); els.nf.setAttribute('y2', f1(J.F[1]));
    els.na.setAttribute('points', pts(J.neck, J.E, J.W));
    els.hd.setAttribute('cx', f1(J.head[0])); els.hd.setAttribute('cy', f1(J.head[1]));
  }

  const ease = x => x * x * (3 - 2 * x);
  function phase(ms) {
    const u = (ms % 3800) / 3800;
    if (u < .36) return ease(u / .36);
    if (u < .5) return 1;
    if (u < .86) return 1 - ease((u - .5) / .36);
    return 0;
  }

  let raf = 0;
  function loop(ts) {
    const list = document.querySelectorAll('svg.fig');
    if (!list.length) { raf = 0; return; }
    const k = phase(ts);
    list.forEach(s => paint(s, s.dataset.k != null ? +s.dataset.k : k));
    raf = requestAnimationFrame(loop);
  }

  window.Fig = {
    has: key => !!F[key],
    pose: (key, k) => { const fx = F[key]; return fx ? joints(poseAt(fx, k)) : null; },
    phase,
    keys: () => Object.keys(F),
    html(key) {
      if (!F[key]) return '';
      if (!raf) raf = requestAnimationFrame(loop);
      const is3d = localStorage.getItem('ss-3d') !== '0';
      return `<div class="figwrap" data-fx="${key}">${svgFor(key)}<button type="button" class="f-toggle" data-act="toggle3d" aria-label="Zwischen 2D und 3D wechseln">${is3d ? '2D' : '3D'}</button></div>`;
    },
    // Für die Vorschau: statisch an Position k
    static(key, k) { const d = document.createElement('div'); d.innerHTML = svgFor(key); const s = d.firstChild; s.dataset.k = k; paint(s, k); return s.outerHTML; },
    start() { if (!raf) raf = requestAnimationFrame(loop); }
  };
  // Neue Figuren, die per innerHTML eingefügt werden, anstoßen
  new MutationObserver(() => { if (!raf && document.querySelector('svg.fig')) raf = requestAnimationFrame(loop); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
