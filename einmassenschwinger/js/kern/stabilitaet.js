// Stabilität der Verfahren: Verstärkungsmatrix, Spektralradius, Stabilitätsgrenzen.
import {As, Fs, ct} from "./schwinger.js";
import {Dn, Pn, Ps, qn} from "./integratoren.js";

// Der Betrag eines Eigenwerts gibt den Verstärkungsfaktor je Schritt an, sein Winkel die Phasenänderung.
// So kann ein Verfahren die Amplitude halten und trotzdem eine falsche Periode liefern. Bei Newmark mit β = 1/4, γ = 1/2 und h/T₀ = 0,1 ist sie rund 3,2 % zu lang.
function Ne(n, e, t) {
    let s = Ps(n, e, t), i = s.length === 2 ? Pn(s): qn(s), {rho: a, stable: r, oscillatory: l, principal: h} = zn(i), c = null, f = null;
    if (h) {
      let o = Math.atan2(Math.abs(h.im), h.re), d = Math.hypot(h.re, h.im);
      c = -Math.log(d) / o, f = t / o - 1
    }
    return {rho: a, xiAlg: c, periodError: f, stable: r, oscillatory: l, eigenvalues: i}
  }

// Beim linearen Newmark-Schritt folgen die Grenzen aus den Eigenwerten der
// Verstärkungsmatrix. Für D = 0 muss γ ≥ 1/2 gelten. Bei β < γ/2
// erreicht ein Eigenwert bei ω₀·h = 1/√(γ/2 − β) den Wert −1.
function newmarkStepLimit({beta, gamma}, {mass, stiffness, damping}) {
    const omegaSquared = stiffness / mass;
    const dampingPerMass = damping / mass;
    const determinantLimit = gamma < 0.5
      ? dampingPerMass / ((0.5 - gamma) * omegaSquared)
      : Infinity;
    const deficit = gamma / 2 - beta;
    if (deficit <= 0) return determinantLimit;

    // Die Bedingung für λ = −1 lautet
    // 1 + (γ − 1/2)·d·h/m − (γ/2 − β)·ω₀²·h² = 0.
    const linearTerm = (gamma - 0.5) * dampingPerMass;
    const root = Math.hypot(linearTerm, 2 * Math.sqrt(deficit * omegaSquared));
    const negativeEigenvalueLimit = linearTerm < 0
      ? 2 / (root - linearTerm)
      : (root + linearTerm) / (2 * deficit * omegaSquared);
    return Math.min(determinantLimit, negativeEigenvalueLimit);
  }
function hhtUnconditionallyStable({alpha}) {
    // γ und β werden in Dn aus α bestimmt.
    return alpha >= -1 / 3 && alpha <= 0;
  }
function Rn(scheme, params = {}) {
    if (scheme === "newmark") {
      return newmarkStepLimit(Dn(scheme, params), {mass: 1, stiffness: 1, damping: 0});
    }
    if (scheme === "hht") return hhtUnconditionallyStable(Dn(scheme, params)) ? Infinity : null;
    if (scheme === "rk4") return 2 * Math.SQRT2;
    return ct(scheme).omegaHLimit;
  }
function stableAtLimit(step, limit, spectralTest) {
    return limit === null ? spectralTest : step === 0 || step < limit;
  }

// ρ ist der größte Eigenwertbetrag. Für ρ > 1 wächst mindestens ein Anteil von Schritt zu Schritt.
// Bei ρ = 1 können mehrfache Eigenwerte mit zu wenigen Eigenvektoren ebenfalls zu Wachstum führen.
function zn(n) {
    let e = 0, t = null;
    for (let s of n) {
      let i = Math.hypot(s.re, s.im);
      if (!Number.isFinite(i)) return {rho: 1 / 0, stable: !1, oscillatory: !1, principal: null};
      e = Math.max(e, i), Math.abs(s.im) > As * Math.max(1, i) && (!t || i > Math.hypot(t.re, t.im)) && (t = s)
    }
    return {rho: e, stable: e <= 1 + Fs, oscillatory: t !== null, principal: t}
  }

// Jeden Basiszustand einmal mit dem gewählten Verfahren fortschreiben. Die Ergebnisse bilden die Spalten der Matrix für dieses m, c und d.
function Zt(n, {mass: e, stiffness: t, damping: s}, i) {
    let a = Cn({mass: e, stiffness: t, damping: s}), r = n.family === "ode" ? 2: 3, l = Array.from({length: r}, () => new Array(r).fill(0));
    for (let d = 0; d < r; d++) {
      let u = [0, 0, 0];
      u[d] = 1, r === 2 && (u[2] = a.accel(0, u[0], u[1]));
      let m = n.step({t: 0, q: u[0], v: u[1], a: u[2], w: new Float64Array(2)}, i, a), p = [m.q, m.v, m.a];
      for (let x = 0; x < r; x++) l[x][d] = p[x]
    }
    let h = r === 2 ? Pn(l): qn(l), {rho: c, stable: f, oscillatory: o} = zn(h);
    return {rho: c, stable: f, oscillatory: o, eigenvalues: h, matrix: l}
  }
function Bn(stepper, system) {
    const {mass, stiffness, damping} = system;
    if (stiffness <= 0 || damping < 0) return null;
    if (stepper.id === "newmark") return newmarkStepLimit(Dn(stepper.id, stepper.params), system);
    if (stepper.id === "hht") return hhtUnconditionallyStable(Dn(stepper.id, stepper.params)) ? Infinity : null;
    const omega0 = Math.sqrt(stiffness / mass);
    if (damping === 0) return Rn(stepper.id, stepper.params) / omega0;

    // Bei expliziten Verfahren die erste Stabilitätsgrenze am gedämpften
    // System näherungsweise aus dem Spektralradius bestimmen.
    const stable = step => Zt(stepper, system, step / omega0).stable;
    let lower = 0;
    let upper = 0.001;
    while (upper < 128 && stable(upper)) {
      lower = upper;
      upper *= 2;
    }
    if (stable(upper)) return null;
    for (let iteration = 0; iteration < 50; iteration++) {
      const midpoint = (lower + upper) / 2;
      if (stable(midpoint)) lower = midpoint;
      else upper = midpoint;
    }
    return (lower + upper) / (2 * omega0);
  }
function Hn({mass: n, stiffness: e, damping: t}, s = .1) {
    let i = 2 * Math.sqrt(Math.max(e, 0) * n), a = i > 0 ? t / i: 0, r = Math.min(Math.max(a, 0), s);
    return {mass: n, stiffness: e, damping: r * i, D: r}
  }
function Cn({mass: n, stiffness: e, damping: t}) {
    let s = {
      mass: n,
      internal: (i, a, r) => t * r + e * a,
      external: () => 0,
      accel: (i, a, r) => (s.external(i, a, r) - s.internal(i, a, r)) / n,
      workRates: (i, a, r) => [t * r * r, 0]
    };
    return s
  }

export {Bn, Cn, Hn, Ne, Rn, Zt, hhtUnconditionallyStable, newmarkStepLimit, stableAtLimit, zn};
