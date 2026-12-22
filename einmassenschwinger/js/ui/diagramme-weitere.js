// Energie, Pole, Stabilität, Konvergenz, Dämpfungsfälle und Vergrößerungsfunktion.
import {zustand} from "../zustand.js";
import {$n, Ae, Vt, Wt, jt, ot, pe} from "../kern/schwinger.js";
import {Hn, Ne} from "../kern/stabilitaet.js";
import {On} from "../kern/konvergenz.js";
import {A, Xe} from "./format.js";
import {F, N, Nt, Ve, g, qt} from "./einstellungen.js";
import {Ft, He, Ye, yn} from "./labor.js";
import {Pt, Tn, Z, _n, cn, hn, kn, ne, nt, ve, vn, wn} from "./diagramme-aufbau.js";
import {Ot} from "./zeitverlauf.js";

var ke = 161;
var me = {lo: 0, hi: 0};
function qi() {
    let{Tw: n} = zustand.Y, e = zustand.v.t, t = e <= .85 * n ? 0: e - .85 * n, s = zustand.v.buffer.length, i = Z.T, a = Z.K, r = Z.P, l = Z.WD, h = Z.WE, c = Tn(i, t), f = 0, o = 0;
    for (let w = c; w < s; w++) {
      let T = a[w] + r[w];
      ne.tot[w] = T, T > o && (o = T), l[w] > o && (o = l[w]), l[w] < f && (f = l[w]), h[w] > o && (o = h[w]), h[w] < f && (f = h[w])
    }
    me.hi = Math.max(o, me.hi * .995), me.lo = Math.min(f, me.lo * .995);
    let d = Math.max(50, Math.floor(Pt.w || 400)),
      u = (w, T) => hn(i, w, c, s, d, cn[T]),
      m = u(ne.tot, 2),
      p = u(a, 3),
      x = u(r, 4),
      b = u(h, 5),
      y = u(l, 6),
      M = Math.max(me.hi - me.lo, 1e-12);
    Pt.setData({
      series: [
        {x: m.x, y: m.y, label: "E_ges gesamt", legendLabel: "E_ges", legendTitle: "gesamt: E_kin + E_pot", color: N.ink1, width: 2.25},
        {
          x: p.x,
          y: p.y,
          label: "E_kin kinetisch",
          legendLabel: "E_kin",
          legendTitle: "kinetische Energie \xBD\xB7m\xB7\u1E8B\xB2",
          color: N.s2,
          width: 1.5
        },
        {
          x: x.x,
          y: x.y,
          label: "E_pot potentiell",
          legendLabel: "E_pot",
          legendTitle: "potentielle Energie \xBD\xB7c\xB7(x\u2212u)\xB2",
          color: N.s1,
          width: 1.5
        },
        {x: y.x, y: y.y, label: "W_D dissipiert", legendLabel: "W_D", legendTitle: "dissipierte Arbeit des D\xE4mpfers", color: N.s5, width: 1.5},
        {x: b.x, y: b.y, label: "W_E zugef\xFChrt", legendLabel: "W_E", legendTitle: "zugef\xFChrte Arbeit der Erregung", color: N.s3, width: 1.5}
      ],
      vlines: [{x: e, color: N.cross}],
      xDomain: [t, t + n],
      yDomain: [me.lo - .06 * M, me.hi + .08 * M]
    })
  }
function En() {
    let{k: n, eta: e, forced: t} = zustand.Y,
      s = n.D ?? 0,
      i = g.exc === "base",
      a = i ? ot: Wt,
      r = i ? jt: Vt,
      l = Math.max(3, 1.3 * (e || 0)),
      h = 600,
      c = Float64Array.from({length: h + 1}, (E, B) => l * B / h),
      f = Float64Array.from({length: h + 1}, (E, B) => 10 ** (-1.5 + (Math.log10(l) + 1.5) * (B / h))),
      o = g.ampScale === "log" ? f: c,
      d = [.05, .1, .2, .3, .5, 1].filter(E => Math.abs(E - s) > .001),
      u = d.map(E => ({x: o, y: o.map(B => a(B, E)), color: N.ghost, width: 1, glow: !1, noHover: !0}));
    u.push({x: o, y: o.map(E => a(E, s)), label: `D = ${A(s, 3)}`, color: N.s1, width: 2.25});
    let m = $n(s), p = (i ? m.VTmax: m.V1max) ?? 1, x = [];
    t && e !== null && x.push({x: e, y: a(e, s), color: N.s2, r: 4.5, halo: !0});
    let b = [{x: 1, color: N.axis}];
    i && b.push({x: Math.SQRT2, color: N.axis, dash: [3, 3]});
    let y = g.ampScale === "log",
      M = y ? [Math.max(.001, a(l, s) * .5), Math.max(p, a(e || 1, s), 2) * 2]: [0, Math.min(Math.max(p * 1.15, (e !== null ? a(e, s): 0) * 1.15, 3), 30)],
      w = [],
      T = ve.R || {l: 40, t: 18, r: 440, b: 138},
      q = T.b - T.t,
      _ = T.r - T.l,
      S = y ? Math.log10(o[0]): o[0],
      $ = y ? Math.log10(l): l,
      k = E => ((y ? Math.log10(E): E) - S) / ($ - S) * _,
      z = E => (y ? (Math.log10(M[1]) - Math.log10(E)) / (Math.log10(M[1]) - Math.log10(M[0])): (M[1] - E) / (M[1] - M[0])) * q,
      L = E => y ? 10 ** (Math.log10(M[1]) - E / q * (Math.log10(M[1]) - Math.log10(M[0]))): M[1] - E / q * (M[1] - M[0]),
      R = [...d.map(E => ({Dk: E, s: u[d.indexOf(E)], cur: !1})), {Dk: s, s: u[u.length - 1], cur: !0}].map(E => {
      let B = 0;
      for (let K = 1; K < E.s.y.length; K++) E.s.y[K] > E.s.y[B] && (B = K);
      return {...E, x: o[B], y: Math.min(E.s.y[B], L(8))}
    }).sort((E, B) => B.y - E.y),
      C = [],
      W = 52,
      V = 16,
      j = E => C.some(B => !(E.x1 <= B.x0 || B.x1 <= E.x0 || E.y1 <= B.y0 || B.y1 <= E.y0)),
      ee = i ? m.etaMaxVT: m.etaResV1;
    if (ee !== null && ee > 0) {
      b.push({x: ee, color: N.s2, dash: [4, 4]}),
        w.push({x: ee, pyBottom: 10, text: i ? `\u03B7_max = ${A(ee, 3)}`: `\u03B7_res = ${A(ee, 3)}`, align: "left", dx: 5, color: N.s2});
      let E = k(ee);
      C.push({x0: E + 2, x1: E + 2 + 80, y0: q - 18, y1: q - 2})
    }
    R.forEach((E, B) => {
      let D = E.x <= o[0] + .12 * (l - o[0]) ? ["right"]: B % 2 === 0 ? ["right", "left"]: ["left", "right"],
        X = k(E.x),
        J = z(E.y),
        te = (Fe, ce) => Fe === "right" ? {x0: X + 4, x1: X + 4 + W, y0: ce - V / 2, y1: ce + V / 2}: {x0: X - 4 - W, x1: X - 4, y0: ce - V / 2, y1: ce + V / 2},
        G = null;
      for (let Fe of D) {
        let ce = null;
        for (let st = 0; st < 24 && ce === null; st++) {
          let An = (st % 2 === 0 ? 1: -1) * Math.ceil(st / 2) * V, it = J + An;
          it < 8 || it > q - 8 || j(te(Fe, it)) || (ce = {py: it, shift: Math.abs(An)})
        }
        ce && (!G || ce.shift < G.shift - 1) && (G = {side: Fe, ...ce})
      }
      if (G || (G = {side: D[0], py: Math.min(Math.max(J, 8), q - 8), shift: 0}), !E.cur && G.shift > 2 * V) return ;
      let Se = G.py;
      C.push(te(G.side, Se)),
        w.push({
        x: E.x,
        y: L(Se),
        text: `D = ${A(E.Dk, 2)}`,
        align: G.side === "right" ? "left": "right",
        dx: G.side === "right" ? 6: -6,
        color: E.cur ? N.s1: N.ink2,
        leader: G.shift > V / 2 ? {x: E.x, y: E.y}: null
      })
    }),
      ve.y.spec.label = i ? "V_T": "V_1",
      y ? (ve.x.spec.scale = "log", ve.setData({series: u, markers: x, vlines: b, labels: w, xDomain: [o[0], l], yDomain: M})): ve.setData({series: u, markers: x, vlines: b, labels: w, xDomain: [0, l], yDomain: M});
    let O = d.map(E => ({x: o, y: o.map(B => Xe(r(B, E))), color: N.ghost, width: 1, glow: !1, noHover: !0}));
    O.push({x: o, y: o.map(E => Xe(r(E, s))), label: `D = ${A(s, 3)}`, color: N.s1, width: 2.25}),
      nt.x.spec.scale = g.ampScale === "log" ? "log": "lin",
      nt.y.spec.label = i ? "\u03C8_T": "\u03C8",
      nt.setData({
      series: O,
      markers: t && e !== null ? [{x: e, y: Xe(r(e, s)), color: N.s2, r: 4.5, halo: !0}]: [],
      vlines: b,
      hlines: [{y: 90, color: N.axis}],
      xDomain: [o[0], l],
      yDomain: [0, 180]
    })
  }

// Für den Vergleich bleiben m, c und die Anfangswerte in allen vier Kurven gleich. Nur d ändert sich.
function xs() {
    let n = g.p,
      {k: e} = zustand.Y,
      t = e.omega0,
      s = n.x0 === 0 && n.v0 === 0 ? .01: n.x0,
      i = n.v0,
      a = e.D,
      r = a > 0 && a < 1 ? a: .1,
      l = [
      {D: 0, name: "unged\xE4mpft", color: N.s4, key: "ungedaempft"},
      {D: r, name: "schwach ged\xE4mpft", color: N.s1, key: "schwingend"},
      {D: 1, name: "aperiodischer Grenzfall", color: N.s2, key: "grenzfall"},
      {D: 2, name: "Kriechfall", color: N.s3, key: "kriechend"}
    ],
      h = 4 * Ve / t,
      c = 500,
      f = Float64Array.from({length: c + 1}, (d, u) => h * u / c),
      o = l.map(d => {
      let u = {mass: n.m, stiffness: n.c, damping: 2 * d.D * Math.sqrt(n.c * n.m)}, m = d.key === e.regime, p = `D = ${A(d.D, 2)}`;
      return {
        x: f,
        y: f.map(x => Ae(u, s, i, x).x),
        label: `${p} ${d.name}`,
        legendLabel: p,
        legendTitle: d.name,
        color: d.color,
        width: m ? 2.5: 1.5,
        alpha: m ? 1: .85
      }
    });
    wn.setData({series: o, xDomain: [0, h]})
  }
function ys() {
    let{k: n} = zustand.Y, e = n.omega0, t = 300, s = [], i = [], a = [], r = [];
    for (let p = 0; p <= t; p++) {
      let x = p / t;
      s.push([-x * e, e * Math.sqrt(1 - x * x)]), i.push([-x * e, -e * Math.sqrt(1 - x * x)])
    }
    for (let p = 0; p <= t; p++) {
      let x = 1 + 2 * p / t;
      a.push(-e * (x - Math.sqrt(x * x - 1))), r.push(-e * (x + Math.sqrt(x * x - 1)))
    }
    let l = p => ({x: p.map(x => x[0]), y: p.map(x => x[1]), color: N.ghost, width: 1.25, glow: !1, noHover: !0}),
      h = [l(s), l(i), {x: a, y: a.map(() => 0), color: N.ghost, width: 1.25, glow: !1, noHover: !0}, {x: r, y: r.map(() => 0), color: N.ghost, width: 1.25, glow: !1, noHover: !0}],
      c = [];
    for (let p = 0; p <= t; p += 25) c.push({x: a[p], y: 0, color: N.ghost, r: 1.5}, {x: r[p], y: 0, color: N.ghost, r: 1.5});
    for (let[p, x]of n.poles) c.push({x: p, y: x, color: N.s1, r: 5, halo: !0});
    let f = Math.min(-1.25 * e, ...n.poles.map(p => p[0] * 1.1)),
      o = Math.max(.35 * e, ...n.poles.map(p => p[0] * 1.1)),
      d = (p, x) => `${A(p, 3)}${x !== 0 ? ` ${x > 0 ? "+": "\u2212"} ${A(Math.abs(x), 3)}i`: ""}`,
      u = n.poles.every(p => p[1] === 0),
      m = n.poles.map(([p, x], b) => ({
      x: p,
      y: x,
      text: `\u03BB_${b + 1} = ${d(p, x)}`,
      color: N.ink2,
      align: u && b === 1 ? "left": "right",
      dx: u && b === 1 ? 10: -10,
      dy: u ? b === 0 ? -14: 14: x >= 0 ? 13: -13
    }));
    vn.setData({series: h, markers: c, labels: m, xDomain: [f, o], yDomain: [-1.2 * e, 1.2 * e], vlines: [{x: 0, color: N.axis}], hlines: [{y: 0, color: N.axis}]})
  }
var Et = {key: null, y: new Float64Array(ke)};
function Ri(n) {
    if (!zustand.Tt) {
      zustand.Tt = {};
      for (let c of pe) {
        let f = new Float64Array(ke);
        for (let o = 0; o < ke; o++) f[o] = Ne(c.id, {}, Ye[o]).rho;
        zustand.Tt[c.id] = f
      }
    }
    let e = g.lab.scheme, t = g.lab.params, s = `${e}|${t.beta}|${t.gamma}|${t.alpha}`;
    if (n || Et.key !== s) {
      for (let c = 0; c < ke; c++) Et.y[c] = Ne(e, t, Ye[c]).rho;
      Et.key = s
    }
    let i = [];
    for (let c of pe) c.id !== e && i.push({x: Ye, y: zustand.Tt[c.id], label: c.name, color: N.ghost, width: 1, glow: !1, hideInLegend: !0});
    i.push({x: Ye, y: new Float64Array(ke).fill(1), label: "Grenze \u03C1 = 1", color: N.axis, width: 1, glow: !1, dash: [4, 4], noHover: !0}),
      i.push({x: Ye, y: Et.y, label: qt[e].name, color: N.s1, width: 2.25});
    let a = yn(), r = Ne(e, t, a);
    kn.setData({
      series: i,
      markers: [{x: Math.min(a, He), y: Math.min(r.rho, 1.95), color: N.s2, r: 4.5, halo: !0}],
      vlines: [{x: a, color: N.cross, dash: [3, 3]}],
      labels: [{x: Math.min(a, He), py: 22, dx: a > .75 * He ? -4: 4, align: a > .75 * He ? "right": "left", text: `\u03C9_0\xB7h = ${A(a, 2)}`, color: N.s2}],
      xDomain: [0, He],
      yDomain: [0, 2]
    });
    let l = Ft.limit,
      h = l === 1 / 0 ? "unbedingt stabil": l === 0 ? "\u03C1 > 1 f\xFCr jedes h": l === null ? "": `Grenze \u03C9\xB7h = ${A(l, 3)}`;
    Ot(F("stab-note"), `Lehrbuch, D = 0 \xB7 ${h}`)
  }
function Sn() {
    clearTimeout(zustand.ln), zustand.ln = setTimeout(Ms, 150)
  }

// Vergleich nach der Zeit 5·T₀ mit T₀ = 2π/ω₀. Für diesen Versuch liegt D zwischen 0 und 0,1.
// Bei Newmark gilt die eingeblendete Ordnung 2 nur für γ = 0,5. Mit β = 0,27 und γ = 0,55 ergibt sich ungefähr Ordnung 1.
function Ms() {
    let n = g.lab.scheme,
      e = qt[n],
      t = e.order >= 2 ? [.02, .01, .005, .0025]: [.002, .001, 5e-4, 25e-5],
      s = g.p,
      i = s.x0 !== 0 ? s.x0: .01,
      a = Hn(Nt()),
      r = On(n, g.lab.params, a, i, s.v0, 5, t),
      l = r.points.filter(u => Number.isFinite(u.error) && u.error > 1e-12),
      h = Float64Array.from(l, u => u.hOverT),
      c = Float64Array.from(l, u => u.error),
      f = [{
      x: h,
      y: c,
      label: "Fehler nach 5 Perioden",
      legendLabel: "Fehler, 5 T_0",
      legendTitle: "Zustandsfehler \u221A(\u0394q\xB2 + (\u0394v/\u03C9\u2080)\xB2) nach 5 Perioden freier Schwingung",
      color: N.s1,
      width: 2
    }],
      o = l.map(u => ({x: u.hOverT, y: u.error, color: N.s1, r: 4})),
      d = l.length >= 2 ? r.order: null;
    if (d !== null) {
      let u = Ve / Math.sqrt(a.stiffness / a.mass),
        m = l.reduce((M, w) => M + Math.log(w.h), 0) / l.length,
        p = l.reduce((M, w) => M + Math.log(w.error), 0) / l.length,
        x = M => Math.exp(p + d * (Math.log(M * u) - m)),
        b = h[h.length - 1] / 1.3,
        y = h[0] * 1.3;
      f.unshift({
        x: [b, y],
        y: [x(b), x(y)],
        label: `Ausgleichsgerade p = ${A(d, 3)}`,
        legendLabel: `p = ${A(d, 3)} (erwartet ${e.order})`,
        legendTitle: `Steigung der Ausgleichsgeraden im log-log-Diagramm = Konvergenzordnung; Theorie: ${e.order}`,
        color: N.s2,
        width: 1.25,
        glow: !1,
        dash: [5, 4],
        noHover: !0
      })
    }
    _n.setData({series: f, markers: o, xDomain: [t[t.length - 1] / 1.6, t[0] * 1.6]}),
      Ot(F("conv-note"), d === null ? `frei, D = ${A(a.D, 2)} \xB7 keine Ordnung`: `frei, D = ${A(a.D, 2)}`)
  }

export {En, Ms, Ri, Sn, ke, me, qi, xs, ys};
