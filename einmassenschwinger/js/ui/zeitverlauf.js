// Zeitverlauf und Phasenporträt.
import {zustand} from "../zustand.js";
import {A, ge} from "./format.js";
import {F, N, Ve, g, ls} from "./einstellungen.js";
import {I} from "./bedienung.js";
import {Li, Tn, U, Z, ae, cn, hn, tt, we, ye} from "./diagramme-aufbau.js";

// Freier und erzwungener Anteil addieren sich zum Gesamtweg. Beim freien Schwingfall begrenzt die exponentielle Hüllkurve die Ausschläge.
function Di() {
    let{Tw: n, ss: e, ampFinite: t, k: s, forced: i} = zustand.Y,
      a = g.p,
      r = zustand.v.t,
      l = r <= .85 * n ? 0: r - .85 * n,
      h = l + n,
      c = zustand.v.buffer,
      f = c.length,
      o = Z.T,
      d = Z.Q,
      u = Tn(o, l),
      m = Math.max(50, Math.floor(tt.w || 800)),
      p = [],
      x = [],
      b = `numerisch (${ls[g.lab.scheme]})`,
      y = hn(o, d, u, f, m, cn[0]),
      M = g.exc === "sensor" ? "z": "x";
    tt.y.spec.label = M;
    let w = zustand.v.stepInfo, T = w.T_fast / w.sampleInterval < 20, q = zustand.v.exactFrom, _ = !1, S = null, $ = null, k = null, z = null;
    if (q !== null) {
      let j = i && Number.isFinite(e.amplitude), ee = Math.min(ae, Math.ceil((r - l) / n * ae));
      for (let O = 0; O <= ae; O++) {
        let E = l + n * O / ae;
        U.t[O] = E;
        let B = E >= q ? zustand.v.exactAt(E): null;
        B && (_ = !0);
        let K = B ? B.q: NaN;
        if (U.q[O] = O <= ee ? K: NaN, U.fut[O] = O >= ee - 1 ? K: NaN, j && B && O <= ee) {
          let D = e.amplitude * Math.cos(a.Om * E - e.psi);
          U.xp[O] = D, U.xh[O] = K - D
        } else U.xp[O] = NaN, U.xh[O] = NaN
      }
      if (_) {
        if (T) S = U.t, $ = U.q, k = U.xh, z = U.xp; else {
          let O = y.x.length, E = Li;
          for (let B = 0; B < O; B++) {
            let K = y.x[B], D = K >= q ? zustand.v.exactAt(K): null;
            if (E.q[B] = D ? D.q: NaN, j && D) {
              let X = e.amplitude * Math.cos(a.Om * K - e.psi);
              E.xp[B] = X, E.xh[B] = D.q - X
            } else E.xp[B] = NaN, E.xh[B] = NaN
          }
          S = y.x, $ = E.q.subarray(0, O), k = E.xh.subarray(0, O), z = E.xp.subarray(0, O)
        }
        if (!i && s.delta > 0 && s.omega_d) {
          let O = zustand.v.exactAt(q), E = O ? Math.hypot(O.q, (O.v + s.delta * O.q) / s.omega_d): 0;
          for (let B = 0; B <= ae; B++) {
            let K = U.t[B], D = K >= q ? E * Math.exp(-s.delta * (K - q)): NaN;
            U.env[B] = D, U.envN[B] = -D
          }
          p.push({x: U.t, y: U.env, label: "H\xFCllkurve", color: N.ghost, width: 1, glow: !1, noHover: !0}, {x: U.t, y: U.envN, color: N.ghost, width: 1, glow: !1, noHover: !0, hideInLegend: !0})
        }
        p.push({x: U.t, y: U.fut, color: N.ghost, width: 1.5, glow: !1, noHover: !0, hideInLegend: !0}),
          j && (p.push({x: S, y: k, label: "homogene L\xF6sung x_h", color: N.s3, width: 1.5}),
          p.push({x: S, y: z, label: "station\xE4re L\xF6sung x_p", color: N.s2, width: 1.5})),
          b += " \xB7 exakt gestrichelt"
      }
    } else b += g.exc === "sensor" ? " \xB7 Sensor, keine exakte L\xF6sung": g.handBase ? " \xB7 Hand am Boden, keine exakte L\xF6sung": "";
    if (zustand.v.model.hasBase || g.handBase) {
      let j = hn(o, Z.U, u, f, m, cn[1]);
      p.push({x: j.x, y: j.y, label: "Fu\xDFpunkt u", color: N.s4, width: 1.5})
    }
    p.push({x: y.x, y: y.y, label: `${M} numerisch`, color: N.s1, width: 2.25, points: T}),
      _ && p.push({x: S, y: $, label: "exakt", color: N.ghost, width: 1.5, glow: !1, dash: [5, 4]}),
      T && (b += ` \xB7 ${A(w.T_fast / w.sampleInterval, 2)} Proben je Periode als Punkte`),
      i && t > 0 && x.push({y0: -t, y1: t, color: "rgba(251,166,42,0.06)"});
    let L = [{x: r, color: N.cross}], R = [], C = 1.12 * I.x, W = -1 / 0;
    for (let j of c.marks) j.t < l || j.t > h || (L.push({x: j.t, color: N.ghost, dash: [3, 3]}),
      j.t - W > .07 * n && (R.push({x: j.t, py: 22, dx: 3, text: j.label, color: N.ink2}), W = j.t));
    let V = zustand.v.state;
    tt.setData({
      series: p,
      bands: x,
      vlines: L,
      labels: R,
      markers: Number.isFinite(V.q) ? [{x: r, y: V.q, color: N.s1, r: 4, halo: !0}]: [],
      xDomain: [l, h],
      yDomain: [-C, C]
    }),
      Ot(F("z-note"), b)
  }
function un(n, e) {
    n.innerHTML !== e && (n.innerHTML = e)
  }
function Ot(n, e) {
    n.textContent !== e && (n.textContent = e)
  }

// Durch v/ω₀ haben beide Achsen die Einheit Meter. Beim freien, ungedämpften Schwinger ergibt sich damit ein Kreis.
function Pi() {
    let{k: n, ss: e, forced: t} = zustand.Y,
      s = g.p,
      i = n.omega0 || 1,
      a = ge("m", Math.max(I.x, I.v / i)),
      r = 1 / a.factor,
      l = 2.5 * (n.T_d || n.T0 || 1),
      h = zustand.v.buffer.length,
      c = Z.T,
      f = Z.Q,
      o = Z.V,
      d = Math.max(0, Tn(c, zustand.v.t - l)),
      u = h - d;
    ye.x.length < u && (ye.x = new Float64Array(u * 2), ye.y = new Float64Array(u * 2));
    for (let b = 0; b < u; b++) ye.x[b] = f[d + b] * r, ye.y[b] = o[d + b] / i * r;
    let m = [];
    if (t && Number.isFinite(e.amplitude) && zustand.v.exactFrom !== null) {
      let y = new Float64Array(201), M = new Float64Array(201);
      for (let w = 0; w <= 200; w++) {
        let T = Ve * w / 200;
        y[w] = e.amplitude * Math.cos(T) * r, M[w] = -e.amplitude * s.Om * Math.sin(T) / i * r
      }
      m.push({x: y, y: M, label: "station\xE4re Bahn", color: N.s2, width: 1.25, alpha: .75, glow: !1})
    }
    m.push({x: ye.x.subarray(0, u), y: ye.y.subarray(0, u), label: "Trajektorie", color: N.s1, width: 2});
    let p = 1.12 * Math.max(I.x, I.v / i) * r;
    we.x.spec.unit = a.unit,
      we.y.spec.unit = a.unit,
      we.x.spec.label = g.exc === "sensor" ? "z": "x",
      we.y.spec.label = g.exc === "sensor" ? "\u017C/\u03C9_0": "v/\u03C9_0";
    let x = zustand.v.state;
    we.setData({
      series: m,
      markers: Number.isFinite(x.q) ? [{x: x.q * r, y: x.v / i * r, color: N.s1, r: 4, halo: !0}]: [],
      xDomain: [-p, p],
      yDomain: [-p, p],
      hlines: [{y: 0, color: N.axis}],
      vlines: [{x: 0, color: N.axis}]
    })
  }

export {Di, Ot, Pi, un};
