// Modell: Kräfte, Erregung (Kraft, Fußpunkt, Messwerte) und Interpolation des gezogenen Bodens.
var Bs = new Set(["absolute", "relative"]);
function $e(n, e) {
    if (typeof n != "number" || !Number.isFinite(n)) throw new TypeError(`makeModel: ${e} muss eine endliche Zahl sein (ist ${n})`);
    return n
  }
function dt(n, e, t) {
    if (typeof n != "function") throw new TypeError(`makeModel: Erregung "${t}" braucht die Funktion ${e}(t)`);
    return n
  }
function Hs(n, e) {
    if (!n || typeof n != "object") throw new TypeError("makeModel: Erregung muss ein Objekt sein");
    let t = n.type;
    switch (t) {case"force": case"baseHarmonic": return Object.freeze({
        type: t,
        amplitude: $e(n.amplitude, `${t}.amplitude`),
        omega: $e(n.omega, `${t}.omega`),
        phase: n.phase === void 0 ? 0: $e(n.phase, `${t}.phase`)
      }); case"baseSamples": if (e === "relative") throw new RangeError("makeModel: baseSamples ist nur in Absolutkoordinaten m\xF6glich (in Relativkoordinaten wird \xFC gebraucht \u2192 baseAccel)"); return Object.freeze({type: t, u: dt(n.u, "u", t), udot: dt(n.udot, "udot", t)}); case"baseAccel": if (e !== "relative") throw new RangeError('makeModel: baseAccel ist nur mit coordinate = "relative" zul\xE4ssig (Q = \u2212m\xB7\xFC)'); return Object.freeze({type: t, uddot: dt(n.uddot, "uddot", t)}); case"custom": return Object.freeze({type: t, F: dt(n.F, "F", t)}); default: throw new RangeError(`makeModel: unbekannte Erregungsart "${t}"`)
    }
  }

// Kräfte am Einmassenschwinger. x ist der absolute Weg der Masse, u der Weg des Fußpunkts, z = x − u die Relativbewegung.
function Yt({mass: n, stiffness: e, damping: t, excitations: s = [], coordinate: i = "absolute"} = {}) {
    if ($e(n, "mass"), n <= 0) throw new RangeError(`makeModel: mass muss > 0 sein (ist ${n})`);
    if ($e(e, "stiffness"), $e(t, "damping"), !Bs.has(i)) throw new RangeError(`makeModel: coordinate "${i}" unbekannt (absolute | relative)`);
    if (!Array.isArray(s)) throw new TypeError("makeModel: excitations muss eine Liste sein");
    let a = Object.freeze(s.map(k => Hs(k, i))),
      r = a.filter(k => k.type === "force"),
      l = a.filter(k => k.type === "custom"),
      h = a.filter(k => k.type === "baseHarmonic"),
      c = a.filter(k => k.type === "baseSamples"),
      f = a.filter(k => k.type === "baseAccel"),
      o = i === "relative",
      d = !o && h.length + c.length > 0,
      u = h.length + c.length > 0,
      m = 0,
      p = 0;
    function x(k) {
      let z = 0, L = 0;
      for (let R = 0; R < h.length; R++) {
        let C = h[R], W = C.omega * k + C.phase;
        z += C.amplitude * Math.cos(W), L -= C.amplitude * C.omega * Math.sin(W)
      }
      for (let R = 0; R < c.length; R++) {
        let C = c[R];
        z += C.u(k), L += C.udot(k)
      }
      m = z, p = L
    }
    function b(k) {
      let z = 0;
      for (let L = 0; L < r.length; L++) {
        let R = r[L];
        z += R.amplitude * Math.cos(R.omega * k + R.phase)
      }
      for (let L = 0; L < l.length; L++) z += l[L].F(k);
      return z
    }

    // In Relativkoordinaten gilt m·z̈ + d·ż + c·z = F − m·ü.
    // Beschleunigt der Boden bei unbelasteter Feder nach rechts, beschleunigt die Masse relativ zum Boden nach links.
    function y(k) {
      let z = b(k);
      if (o) {
        for (let L = 0; L < f.length; L++) z -= n * f[L].uddot(k);
        for (let L = 0; L < h.length; L++) {
          let R = h[L];
          z += n * R.amplitude * R.omega * R.omega * Math.cos(R.omega * k + R.phase)
        }
      }
      return z
    }

    // Feder und Dämpfer reagieren auf Relativweg und Relativgeschwindigkeit. Ihre Kräfte auf die Masse sind −c·(x − u) und −d·(ẋ − u̇).
    function M(k, z, L) {
      return d ? (x(k), t * (L - p) + e * (z - m)): t * L + e * z
    }

    // Beschleunigung = resultierende Kraft / Masse. Freie Schwingung bei x = 20 mm und v = 0: −400 N/m · 0,020 m / 1 kg = −8 m/s².
    function w(k, z, L) {
      return (y(k) - M(k, z, L)) / n
    }

    // Dämpferleistung P_D = d·(ẋ − u̇)² ≥ 0 für d ≥ 0. Mit F_int = c·(x − u) + d·(ẋ − u̇) gilt P_E = F·ẋ − F_int·u̇.
    // Das Minus gehört zur Reaktion am Fußpunkt. Bei festem Boden fällt der zweite Term weg.
    function T(k, z, L) {
      let R = y(k);
      if (d) {
        x(k);
        let C = L - p, W = z - m, V = t * C;
        return [V * C, R * L - (e * W + V) * p]
      }
      return [t * L * L, R * L]
    }

    // Die Feder speichert ½·c·(x − u)². In Absolutkoordinaten gehört ½·m·ẋ² zur Masse. Im Sensormodus wird die Bilanz mit ż geführt.
    // Bei festem Boden, 20 mm Auslenkung, c = 400 N/m und Start aus Ruhe stecken 0,08 J in der Feder.
    function q(k, z, L) {
      let R = z;
      return d && (x(k), R = z - m), {kin: .5 * n * L * L, pot: .5 * e * R * R}
    }

    // Der Trägheitsterm m·a wird hier aus den übrigen Kräften gebildet. Die Kraftsumme schließt dadurch auch bei einem ungenauen Zeitverlauf.
    function _(k, z, L) {
      let R = y(k), C = 0, W = 0;
      d && (x(k), C = m, W = p);
      let V = t * (L - W), j = e * (z - C);
      return {inertia: R - V - j, damping: V, spring: j, excitation: R, base: d ? {u: C, udot: W}: null}
    }
    function S(k) {
      return u ? (x(k), {u: m, udot: p}): {u: 0, udot: 0}
    }
    function $(k, z, L, R) {
      let C = 0, W = z;
      return u && (x(k), C = m, d && (W = z - m)), R[0] = C, R[1] = y(k), R[2] = .5 * n * L * L, R[3] = .5 * e * W * W, R
    }
    return {
      mass: n,
      stiffness: e,
      damping: t,
      coordinate: i,
      excitations: a,
      hasBase: d,
      isLinear: !0,
      linear: Object.freeze({mass: n, stiffness: e, damping: t}),
      internal: M,
      external: y,
      accel: w,
      workRates: T,
      energy: q,
      forces: _,
      baseAt: S,
      sample: $
    }
  }

// Die Bewegung des gezogenen Bodens liefert Stützpunkte für u(t). Die Ableitung derselben Interpolation liefert u̇(t) für den Dämpfer.
function jn({maxSamples: n = 4096, interpolation: e = "linear"} = {}) {
    if (!Number.isInteger(n) || n < 2) throw new RangeError("makeBaseSampler: maxSamples muss \u2265 2 sein");
    if (e !== "linear" && e !== "cubic") throw new RangeError(`makeBaseSampler: interpolation "${e}" unbekannt (linear | cubic)`);
    let t = e === "cubic",
      s = new Float64Array(n),
      i = new Float64Array(n),
      a = new Float64Array(n),
      r = 0,
      l = 0,
      h = 0,
      c = u => {
      let m = r + u;
      return m >= n && (m -= n), m
    };
    function f(u) {
      if (l === 0 || u < s[c(0)]) return -1;
      if (u >= s[c(l - 1)]) return l - 1;
      let m = Math.min(h, l - 2);
      for (; m > 0 && u < s[c(m)]; ) m--;
      for (; m < l - 2 && u >= s[c(m + 1)]; ) m++;
      return h = m, m
    }
    function o(u) {
      let m = f(u);
      if (m < 0) return l === 0 ? 0: i[c(0)];
      if (m >= l - 1) return i[c(l - 1)];
      let p = c(m), x = c(m + 1), b = s[x] - s[p], y = (u - s[p]) / b;
      if (!t) return i[p] + (i[x] - i[p]) * y;
      let M = y * y, w = M * y;
      return (2 * w - 3 * M + 1) * i[p] + (w - 2 * M + y) * b * a[p] + (-2 * w + 3 * M) * i[x] + (w - M) * b * a[x]
    }
    function d(u) {
      let m = f(u);
      if (m < 0 || m >= l - 1) return 0;
      let p = c(m), x = c(m + 1), b = s[x] - s[p];
      if (!t) return (i[x] - i[p]) / b;
      let y = (u - s[p]) / b, M = y * y;
      return (6 * M - 6 * y) * (i[p] - i[x]) / b + (3 * M - 4 * y + 1) * a[p] + (3 * M - 2 * y) * a[x]
    }
    return {
      push(u, m) {
        if (!Number.isFinite(u) || !Number.isFinite(m)) return !1;
        let p = l > 0 ? c(l - 1): -1;
        if (l > 0 && u <= s[p]) return !1;
        let x = l > 0 ? (m - i[p]) / (u - s[p]): 0, b;
        return l < n ? (b = c(l), l++): (b = r, r = r + 1 === n ? 0: r + 1, h > 0 && h--), s[b] = u, i[b] = m, a[b] = x, !0
      },
      clear() {
        r = 0, l = 0, h = 0
      },
      get length() {
        return l
      },
      get lastTime() {
        return l ? s[c(l - 1)]: null
      },
      u: o,
      udot: d,
      excitation: Object.freeze({type: "baseSamples", u: o, udot: d})
    }
  }

export {$e, Bs, Hs, Yt, dt, jn};
