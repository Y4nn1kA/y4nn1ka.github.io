// Kennwerte, Pole, freie Bewegung und Vergrößerungsfunktionen des Einmassenschwingers (geschlossene Lösungen).
var at = 2 * Math.PI;
var Nn = 1e-12;

// Freier Einmassenschwinger mit Masse m [kg], Federsteifigkeit c [N/m] und viskoser Dämpfung d [N·s/m].
// Aus m·ẍ + d·ẋ + c·x = 0 folgen die Pole λ = −δ ± √(δ² − c/m) mit δ = d/(2m).
function rt({mass: n, stiffness: e, damping: t}) {
    let s = t / (2 * n), i = e / n, a = s * s - i, r = Math.max(s * s, Math.abs(i), Number.MIN_VALUE), l = Math.abs(a) <= Nn * r, h;
    if (l) h = [[-s, 0], [-s, 0]]; else if (a < 0) {
      let x = Math.sqrt(-a);
      h = [[-s, x], [-s, -x]]
    } else {
      let x = Math.sqrt(a);
      h = [[-s + x, 0], [-s - x, 0]]
    }

    // Bei m = 1 kg, c = 400 N/m und d = 4 N·s/m folgt ω₀ = 20 rad/s.
    // Das sind f₀ = 20/(2π) ≈ 3,18 Hz. Der Dämpfungsgrad D = d/(2√(cm)) beträgt 0,10.
    let c = e > 0,
      f = c ? Math.sqrt(i): null,
      o = c ? t / (2 * Math.sqrt(e * n)): null,
      d = c && Math.abs(o) < 1 && !l,
      u = d ? f * Math.sqrt(1 - o * o): null,
      m = Math.max(h[0][0], h[1][0]),
      p;
    return m < -1e-15 ? p = "stabil": m <= 1e-15 ? p = "grenzstabil": p = "instabil",
      {
      omega0: f,
      f0: c ? f / at: null,
      T0: c ? at / f: null,
      delta: s,
      D: o,
      d_krit: c ? 2 * Math.sqrt(e * n): null,
      omega_d: u,
      T_d: u ? at / u: null,
      Lambda: d && o > 0 ? at * o / Math.sqrt(1 - o * o): null,
      Q: c && o > 0 ? 1 / (2 * o): null,
      t_2: s > 0 ? Math.log(50) / s: null,
      poles: h,
      stability: p,
      regime: vs({c: e, d: t, D: o, critical: l})
    }
  }
function vs({c: n, d: e, D: t, critical: s}) {
    return n < 0 ? "instabil": n === 0 ? "ohne_rueckstellung": e < 0 ? "angefacht": e === 0 ? "ungedaempft": s ? "grenzfall": t < 1 ? "schwingend": "kriechend"
  }

// Freie Bewegung aus Anfangsweg und Anfangsgeschwindigkeit. Der Ausdruck unter der Wurzel entscheidet über die Lösungsform.
function Ae({mass: n, stiffness: e, damping: t}, s, i, a) {
    let r = t / (2 * n), l = e / n, h = r * r - l, c = Math.max(r * r, Math.abs(l), Number.MIN_VALUE);

    // Doppelter Pol bei D = 1. Der Faktor t im Ansatz (A + B·t)·exp(−δt) liefert die zweite unabhängige Lösung.
    if (Math.abs(h) <= Nn * c) {
      let b = Math.exp(-r * a), y = i + r * s;
      return {x: b * (s + y * a), v: b * (y - r * (s + y * a))}
    }

    // Im Schwingfall bestimmt ωd = √(c/m − δ²) die Periode. Der Faktor exp(−δt) bestimmt die Hüllkurve.
    if (h < 0) {
      let b = Math.sqrt(-h),
        y = Math.exp(-r * a),
        M = (i + r * s) / b,
        w = Math.cos(b * a),
        T = Math.sin(b * a),
        q = y * (s * w + M * T),
        _ = y * ((-s * b + -r * M) * T + (M * b - r * s) * w);
      return {x: q, v: _}
    }

    // Zwei reelle Pole ergeben zwei Exponentialterme. Bei D > 1 bestimmt der langsamere meist das späte Abklingen.
    let f = Math.sqrt(h), o = -r + f, d = -r - f, u = (i - d * s) / (o - d), m = (o * s - i) / (o - d), p = Math.exp(o * a), x = Math.exp(d * a);
    return {x: u * p + m * x, v: u * o * p + m * d * x}
  }

// η = Ω/ω₀. Bei Krafterregung ist V₁ das Verhältnis der Wegamplitude zur statischen Auslenkung F̂/c.
// Für sehr langsame Erregung muss V₁ gegen 1 gehen.
var Ln = (n, e) => Math.hypot(1 - n * n, 2 * e * n);
var Wt = (n, e) => 1 / Ln(n, e);

// Bei bewegtem Boden kommen c·u und d·u̇ als Anregung hinzu. Daher hat V_T = x̂/û einen anderen Zähler.
// Für η = √2 gilt V_T = 1. Oberhalb davon bewegt sich die Masse weniger als der Fußpunkt.
var ot = (n, e) => Math.hypot(1, 2 * e * n) / Ln(n, e);
var Vt = (n, e) => Math.atan2(2 * e * n, 1 - n * n);
var jt = (n, e) => Vt(n, e) - Math.atan(2 * e * n);

// Das Maximum von V₁ liegt bei η = √(1 − 2D²), solange 0 < D < 1/√2.
// Die Halbwertsfrequenzen gehören zur Amplitude V₁,max/√2. Eine untere positive Frequenz gibt es nur, wenn die Kurve diesen Wert erreicht.
function $n(n) {
    let e = {etaResV1: null, V1max: null, etaResV3: null, etaMaxVT: null, VTmax: null, etaHp1: null, etaHp2: null};
    if (n <= 0) return e;
    if (n < Math.SQRT1_2) {
      e.etaResV1 = Math.sqrt(1 - 2 * n * n), e.V1max = 1 / (2 * n * Math.sqrt(1 - n * n)), e.etaResV3 = 1 / e.etaResV1;
      let t = 2 * n * Math.sqrt(Math.max(0, 1 - n * n)), s = 1 - 2 * n * n - t, i = 1 - 2 * n * n + t;
      e.etaHp1 = s > 0 ? Math.sqrt(s): null, e.etaHp2 = Math.sqrt(i)
    }
    return e.etaMaxVT = Math.sqrt((Math.sqrt(1 + 8 * n * n) - 1) / (4 * n * n)), e.VTmax = ot(e.etaMaxVT, n), e
  }

// Harmonische Kraft am festen Fußpunkt. Die dynamische Steifigkeit hat die Anteile c − mΩ² und dΩ, beide in N/m.
// Im Beispiel „Resonanz“ gilt Ω = 20 rad/s. Feder- und Trägheitsterm heben sich stationär auf.
// Damit folgt x̂ = F̂/(dΩ) = 2/(2·20) m = 50 mm. Der Weg eilt der Kraft um 90° nach.
function lt({mass: n, stiffness: e, damping: t}, s, i, a = 0) {
    let r = e - n * i * i, l = t * i;
    return {amplitude: s / Math.hypot(r, l), psi: Math.atan2(l, r), phase: a}
  }
var ks = 2 * Math.PI;
var pe = [
    {id: "rk4", name: "Runge\u2013Kutta 4", family: "ode", order: 4, explicit: !0, stability: "conditional", omegaHLimit: 2.828, params: []},
    {
      id: "newmark",
      name: "Newmark-\u03B2",
      family: "structural",
      order: 2,
      explicit: !1,
      stability: "depends",
      omegaHLimit: null,
      params: [{id: "beta", symbol: "\u03B2", name: "Beta", min: 0, max: .5, value: .25, step: .01}, {id: "gamma", symbol: "\u03B3", name: "Gamma", min: 0, max: 1, value: .5, step: .01}]
    },
    {
      id: "hht",
      name: "HHT-\u03B1",
      family: "structural",
      order: 2,
      explicit: !1,
      stability: "unconditional",
      omegaHLimit: null,
      params: [{id: "alpha", symbol: "\u03B1", name: "Alpha", min: -1 / 3, max: 0, value: -.1, step: .01}]
    },
    {
      id: "central",
      name: "Zentrale Differenzen",
      family: "structural",
      order: 2,
      explicit: !0,
      stability: "conditional",
      omegaHLimit: 2,
      params: []
    },
    {
      id: "eulerSymplectic",
      name: "Euler symplektisch",
      family: "structural",
      order: 1,
      explicit: !0,
      stability: "conditional",
      omegaHLimit: 2,
      params: []
    },
    {id: "eulerExplicit", name: "Euler explizit", family: "ode", order: 1, explicit: !0, stability: "never", omegaHLimit: 0, params: []}
  ];
var _s = new Map(pe.map(n => [n.id, n]));
var Ts = 1e-12;
var Es = 1e-6;
var Ss = 25;
var Fs = 1e-9;
var As = 1e-7;
function ct(n) {
    let e = _s.get(n);
    if (!e) throw new Error(`Unbekanntes Verfahren: ${n}`);
    return e
  }
function ht(n, e = {}) {
    let t = {};
    for (let s of n.params) {
      let i = e ? e[s.id]: void 0, a = i == null || i === "" ? NaN: Number(i);
      t[s.id] = Number.isFinite(a) ? a: s.value
    }
    return t
  }

export {$n, Ae, As, Es, Fs, Ln, Nn, Ss, Ts, Vt, Wt, _s, at, ct, ht, jt, ks, lt, ot, pe, rt, vs};
