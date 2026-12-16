// Zeitintegration: Euler, symplektischer Euler, RK4, Newmark und HHT; ein Schritt je Verfahren.
import {Es, Ss, Ts, ct, ht} from "./schwinger.js";

// Newmark gewichtet die Beschleunigungen am Anfang und Ende des Schritts.
// Bei HHT legt α beide Gewichte fest. Mit α = 0 ergibt sich Newmark mit β = 1/4 und γ = 1/2.
function Dn(n, e = {}) {
    if (n === "hht") {
      let{alpha: t} = ht(ct("hht"), e);
      return {beta: (1 - t) * (1 - t) / 4, gamma: (1 - 2 * t) / 2, alpha: t}
    }
    if (n === "newmark") {
      let{beta: t, gamma: s} = ht(ct("newmark"), e);
      return {beta: t, gamma: s, alpha: 0}
    }
    return null
  }
var ut = n => n.w ? [n.w[0] || 0, n.w[1] || 0]: [0, 0];
var Kt = (n, e) => Number.isFinite(n.a) ? n.a: e.accel(n.t, n.q, n.v);
var Ut = (n, e, t, s) => n.workRates ? n.workRates(e, t, s): [0, 0];

// Arbeit je Schritt aus mittlerer Leistung an beiden Schrittenden mal Schrittweite. Watt mal Sekunde ergibt Joule.
function Xt(n, e, t, s, i, a, r, l, h) {
    let c = Ut(n, s, i, a), f = Ut(n, r, l, h);
    return Float64Array.from([e[0] + .5 * t * (c[0] + f[0]), e[1] + .5 * t * (c[1] + f[1])])
  }

// Euler verwendet die Steigung am Schrittanfang. RK4 wertet vier Steigungen aus und gewichtet sie mit 1, 2, 2, 1.
// Weg, Geschwindigkeit und Arbeit werden hier mit demselben Verfahren integriert.
function Ns(n) {
    return (e, t, s) => {
      let i = ut(e),
        a = [e.q, e.v, i[0], i[1]],
        r = (f, o) => {
        let d = Ut(s, f, o[0], o[1]);
        return [o[1], s.accel(f, o[0], o[1]), d[0], d[1]]
      },
        l = e.t,
        h;
      if (n === "rk4") {
        let f = r(l, a), o = r(l + t / 2, a.map((m, p) => m + t / 2 * f[p])), d = r(l + t / 2, a.map((m, p) => m + t / 2 * o[p])), u = r(l + t, a.map((m, p) => m + t * d[p]));
        h = a.map((m, p) => m + t / 6 * (f[p] + 2 * o[p] + 2 * d[p] + u[p]))
      } else {
        let f = r(l, a);
        h = a.map((o, d) => o + t * f[d])
      }
      let c = l + t;
      return {t: c, q: h[0], v: h[1], a: s.accel(c, h[0], h[1]), w: Float64Array.from([h[2], h[3]])}
    }
  }

// Gesucht ist die Beschleunigung am Schrittende. Aus ihr folgen Weg und Geschwindigkeit.
// Die Newton-Iteration passt die Beschleunigung an, bis die Korrektur klein genug ist.
function Ls({beta: n, gamma: e, alpha: t}, s) {
    return (i, a, r) => {
      let{t: l, q: h, v: c} = i,
        f = Kt(i, r),
        o = ut(i),
        d = l + a,
        u = a * a,
        m = t !== 0 ? r.accel(l, h, c): 0,
        p = _ => h + a * c + u * (.5 - n) * f + u * n * _,
        x = _ => c + a * (1 - e) * f + a * e * _,
        b = _ => _ - (1 + t) * r.accel(d, p(_), x(_)) + t * m,
        y = f,
        M = !1,
        w = 0;
      for (; w < Ss; ) {
        w += 1;
        let _ = b(y), S = Es * Math.max(1, Math.abs(y)), $ = (b(y + S) - b(y - S)) / (2 * S);
        (!Number.isFinite($) || $ === 0) && ($ = 1);
        let k = -_ / $;
        if (y += k, Math.abs(k) <= Ts * Math.max(1, Math.abs(y))) {
          M = !0;
          break
        }
      }
      s.iterations = w, s.converged = M;
      let T = p(y), q = x(y);
      return {t: d, q: T, v: q, a: y, w: Xt(r, o, a, l, h, c, d, T, q)}
    }
  }

// Der neue Weg folgt aus x + h·v + h²·a/2. Für die Geschwindigkeit zählt auch die Beschleunigung am Schrittende.
// Bei Dämpfung hängt diese wieder von der Geschwindigkeit ab. Deshalb wird hier nachkorrigiert.
function $s(n, e, t) {
    let{t: s, q: i, v: a} = n, r = Kt(n, t), l = ut(n), h = s + e, c = i + e * a + .5 * e * e * r, f = a + e * r, o = t.accel(h, c, f), d = a + .5 * e * (r + o);
    return o = t.accel(h, c, d), d = a + .5 * e * (r + o), o = t.accel(h, c, d), {t: h, q: c, v: d, a: o, w: Xt(t, l, e, s, i, a, h, c, d)}
  }

// Beim symplektischen Euler zuerst v mit der alten Beschleunigung bestimmen, dann x mit dem neuen v.
function Ds(n, e, t) {
    let{t: s, q: i, v: a} = n, r = Kt(n, t), l = ut(n), h = s + e, c = a + e * r, f = i + e * c, o = t.accel(h, f, c);
    return {t: h, q: f, v: c, a: o, w: Xt(t, l, e, s, i, a, h, f, c)}
  }
function Gt(n, e = {}) {
    let t = ct(n), s = ht(t, e), i = {iterations: 0, converged: !0}, a;
    switch (n) {case"rk4": case"eulerExplicit": a = Ns(n); break; case"newmark": case"hht": a = Ls(Dn(n, s), i); break; case"central": a = $s; break; case"eulerSymplectic": a = Ds; break; default: throw new Error(`Unbekanntes Verfahren: ${n}`)
    }
    return {id: n, params: s, family: t.family, step: a, newton: i}
  }

// Ein Schritt am freien, ungedämpften Schwinger ergibt die Verstärkungsmatrix. Ihr Parameter ω₀·h ist dimensionslos.
// Bei explizitem Euler gilt ρ = √(1 + (ω₀h)²). Ohne Dämpfung wächst daher die Amplitude bei jedem positiven h.
function Ps(n, e, t) {
    let s = ct(n), i = t * t, a = (c, f, o = 1) => c.map((d, u) => d + o * f[u]);
    if (n === "rk4" || n === "eulerExplicit") {
      if (n === "eulerExplicit") return [[1, 1], [-i, 1]];
      let c = 1 - i / 2 + i * i / 24, f = 1 - i / 6;
      return [[c, f], [-i * f, c]]
    }
    if (n === "newmark" || n === "hht") {
      let{beta: c, gamma: f, alpha: o} = Dn(n, ht(s, e)), d = [1, 1, .5 - c], u;
      if (n === "newmark") {
        let x = -i / (1 + i * c);
        u = d.map(b => x * b)
      } else {
        let x = 1 + (1 + o) * i * c;
        u = a([o * i, 0, 0], d.map(b => (1 + o) * i * b), -1).map(b => b / x)
      }
      let m = a(d, u, c), p = a([0, 1, 1 - f], u, f);
      return [m, p, u]
    }
    if (n === "central") {
      let c = [1, 1, .5], f = c.map(d => -i * d), o = a([0, 1, .5], f, .5);
      return [c, o, f]
    }
    let r = [0, 1, 1], l = a([1, 0, 0], r), h = l.map(c => -i * c);
    return [l, r, h]
  }
function Pn(n) {
    let e = n[0][0] + n[1][1], t = n[0][0] * n[1][1] - n[0][1] * n[1][0], s = e * e / 4 - t;
    if (s < 0) {
      let a = Math.sqrt(-s);
      return [{re: e / 2, im: a}, {re: e / 2, im: -a}]
    }
    let i = Math.sqrt(s);
    return [{re: e / 2 + i, im: 0}, {re: e / 2 - i, im: 0}]
  }
function qn(n) {
    let[[e, t, s], [i, a, r], [l, h, c]] = n,
      f = e + a + c,
      o = e * a - t * i + (e * c - s * l) + (a * c - r * h),
      d = e * (a * c - r * h) - t * (i * c - r * l) + s * (i * h - a * l),
      u = -f,
      m = o,
      p = -d,
      x = (S, $) => ({re: S.re * $.re - S.im * $.im, im: S.re * $.im + S.im * $.re}),
      b = (S, $) => ({re: S.re - $.re, im: S.im - $.im}),
      y = (S, $) => {
      let k = $.re * $.re + $.im * $.im;
      return {re: (S.re * $.re + S.im * $.im) / k, im: (S.im * $.re - S.re * $.im) / k}
    },
      M = S => Math.hypot(S.re, S.im),
      w = S => {
      let $ = {re: S.re + u, im: S.im};
      return $ = x($, S), $.re += m, $ = x($, S), $.re += p, $
    },
      T = Math.max(1, Math.abs(u), Math.abs(m), Math.abs(p)),
      q = {re: .4, im: .9},
      _ = [{re: T, im: 0}];
    _.push(x(_[0], q)), _.push(x(_[1], q));
    for (let S = 0; S < 200; S++) {
      let $ = 0;
      for (let k = 0; k < 3; k++) {
        let z = {re: 1, im: 0};
        for (let R = 0; R < 3; R++) R !== k && (z = x(z, b(_[k], _[R])));
        M(z) === 0 && (z = {re: 1e-300, im: 0});
        let L = y(w(_[k]), z);
        _[k] = b(_[k], L), $ = Math.max($, M(L) / Math.max(1, M(_[k])))
      }
      if (!($ > 1e-16)) break
    }
    return _
  }

export {$s, Dn, Ds, Gt, Kt, Ls, Ns, Pn, Ps, Ut, Xt, qn, ut};
