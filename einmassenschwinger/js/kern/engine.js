// Simulationsschleife: Schrittweite, Unterschritte, Abtastung in den Ringpuffer, Abbruch bei Divergenz.
import {Ae, lt, rt} from "./schwinger.js";
import {Le, he, mt} from "./ringpuffer.js";

var Rs = 2 * Math.PI;
var Wn = 1e9;
var zs = 1e-6;
var Vn = 1;
var ft = class{
    constructor({model: e, stepper: t, stepsPerPeriod: s = 200, maxSubsteps: i = 2e4, sampleEvery: a = 2, window: r = null, capacity: l = 4096, divergenceLimit: h = 1 / 0} = {}) {
      if (!e || typeof e.accel != "function" || typeof e.workRates != "function") throw new TypeError("Engine: model mit accel/workRates fehlt");
      if (!t || typeof t.step != "function") throw new TypeError("Engine: stepper mit step(state, h, model) fehlt");
      if (!(s > 0)) throw new RangeError(`Engine: stepsPerPeriod ${s} ung\xFCltig`);
      this._model = e,
        this._stepper = t,
        this.maxSubsteps = i,
        this._sampleEvery = Math.max(1, Math.round(a)),
        this._mode = "stepsPerPeriod",
        this._N = s,
        this._hFixed = 0,
        this._h = 0,
        this._Tfast = Vn,
        this._lambdaMax = 0,
        this._omegaMax = 0,
        this._s = {t: 0, q: 0, v: 0, a: 0, w: new Float64Array(2)},
        this._tBase = 0,
        this._n = 0,
        this._tTarget = 0,
        this._stepCount = 0,
        this._diverged = !1,
        this._scale = 1,
        this._qLimit = 1 / 0,
        this.setDivergenceLimit(h),
        this._E0 = 0,
        this._Eref = 0,
        this._ref = {t: 0, q: 0, v: 0},
        this._exact = null,
        this._row = new Float64Array(Le.length),
        this._probe = new Float64Array(4),
        this._window = r,
        this.buffer = new mt(r ? 16: l),
        this._updateStepSize(),
        this.reset()
    }
    reset({q0: e = 0, v0: t = 0, t0: s = 0} = {}) {
      let i = this._s;
      i.t = s,
        i.q = e,
        i.v = t,
        i.w[0] = 0,
        i.w[1] = 0,
        i.a = this._model.accel(s, e, t),
        this._tBase = s,
        this._n = 0,
        this._tTarget = s,
        this._stepCount = 0,
        this._diverged = !1,
        this._scale = Math.max(1, Math.abs(e)),
        this.buffer.clear(),
        this.buffer.setSpacing(this._h * this._sampleEvery),
        this._reference(),
        this._sample()
    }
    setModel(e, t = "Parameter") {
      if (!e || typeof e.accel != "function") throw new TypeError("Engine.setModel: model fehlt");
      this._model = e;
      let s = this._s;
      s.a = e.accel(s.t, s.q, s.v), this._updateStepSize(), this._reference(), t !== null && this.buffer.addMark(s.t, t)
    }
    setStepper(e, t = "Verfahren") {
      if (!e || typeof e.step != "function") throw new TypeError("Engine.setStepper: stepper fehlt");
      this._stepper = e;
      let s = this._s;
      Number.isFinite(s.q) && Number.isFinite(s.v) && (s.a = this._model.accel(s.t, s.q, s.v)),
        t !== null && this.buffer.addMark(s.t, t)
    }
    setStepsPerPeriod(e) {
      if (!(e > 0) || !Number.isFinite(e)) throw new RangeError(`Engine.setStepsPerPeriod: N = ${e} ung\xFCltig`);
      this._mode = "stepsPerPeriod", this._N = e, this._updateStepSize()
    }
    setStepSize(e) {
      if (!(e > 0) || !Number.isFinite(e)) throw new RangeError(`Engine.setStepSize: h = ${e} ung\xFCltig`);
      this._mode = "stepSize", this._hFixed = e, this._updateStepSize()
    }
    setSampleEvery(e) {
      if (!(e >= 1) || !Number.isFinite(e)) throw new RangeError(`Engine.setSampleEvery: k = ${e} ung\xFCltig`);
      this._sampleEvery = Math.round(e), this.buffer.setSpacing(this._h * this._sampleEvery), this._applyCapacity()
    }
    setWindow(e) {
      if (!(e > 0) || !Number.isFinite(e)) throw new RangeError(`Engine.setWindow: ${e} ung\xFCltig`);
      this._window = e, this._applyCapacity()
    }
    setCapacity(e) {
      this._window = null, this.buffer.resize(e)
    }
    setDivergenceLimit(e) {
      if (Number.isNaN(e) || e <= 0) throw new RangeError(`Engine.setDivergenceLimit: ${e} ung\xFCltig`);
      this._qLimit = e
    }
    get divergenceLimit() {
      return this._qLimit
    }
    setState({q: e = this._s.q, v: t = this._s.v} = {}, s = "Hand") {
      if (!Number.isFinite(e) || !Number.isFinite(t)) throw new RangeError(`Engine.setState: q = ${e}, v = ${t} ung\xFCltig`);
      let i = this._s;
      i.q = e,
        i.v = t,
        (!Number.isFinite(i.w[0]) || !Number.isFinite(i.w[1])) && (i.w[0] = 0, i.w[1] = 0),
        i.a = this._model.accel(i.t, e, t),
        this._diverged = !1,
        this._scale = Math.max(this._scale, Math.abs(e)),
        this._reference(),
        s !== null && this.buffer.addMark(i.t, s)
    }
    advance(e) {
      if (this._diverged) return {steps: 0, throttled: !1};
      e > 0 && (this._tTarget += e);
      let t = this._h, s = this._tTarget + zs * t, i = this.maxSubsteps, a = 0;
      for (; this._tBase + (this._n + 1) * t <= s; ) {
        if (a >= i) return {steps: a, throttled: !0};
        if (this._step(), a++, this._diverged) break
      }
      return {steps: a, throttled: !1}
    }
    stepOnce() {
      return this._diverged ? !1: (this._step(), this._s.t > this._tTarget && (this._tTarget = this._s.t), !0)
    }
    syncTarget() {
      this._tTarget = this._s.t
    }
    get lag() {
      return Math.max(0, this._tTarget - this._s.t)
    }
    get targetTime() {
      return this._tTarget
    }
    get model() {
      return this._model
    }
    get stepper() {
      return this._stepper
    }
    get sampleEvery() {
      return this._sampleEvery
    }
    get t() {
      return this._s.t
    }
    get state() {
      let e = this._s;
      return {t: e.t, q: e.q, v: e.v, a: e.a, W_D: e.w[0], W_E: e.w[1]}
    }

    // Kontrolle in Joule: E_kin + E_pot + W_D − W_E muss den Anfangswert ergeben. Der relative Fehler bezieht sich auf eine Referenzenergie.
    // Handeingriffe und Modellwechsel setzen diesen Vergleich neu an.
    get energy() {
      let e = this._s, t = this._model.energy(e.t, e.q, e.v), s = t.kin + t.pot;
      s > this._Eref && (this._Eref = s);
      let i = Math.abs(s + e.w[0] - e.w[1] - this._E0) / Math.max(this._Eref, 1e-12);
      return {kin: t.kin, pot: t.pot, total: s, W_D: e.w[0], W_E: e.w[1], E0: this._E0, balanceError: i}
    }
    get forces() {
      let e = this._s;
      return this._model.forces(e.t, e.q, e.v)
    }
    get stepInfo() {
      let e = this._h;
      return {
        h: e,
        hOverT: e / this._Tfast,
        hLambdaMax: e * this._lambdaMax,
        T_fast: this._Tfast,
        diverged: this._diverged,
        stepsPerPeriod: this._Tfast / e,
        lambdaMax: this._lambdaMax,
        omegaMax: this._omegaMax,
        sampleInterval: e * this._sampleEvery
      }
    }

    // Drei aufeinanderfolgende Nulldurchgänge umfassen eine Periode. Für Λ zwei gleichartige Spitzen vergleichen: ln(|x_alt|/|x_neu|).
    // Die angezeigte Amplitude ist der Mittelwert der Beträge der letzten beiden Extrema.
    get measurements() {
      let e = this.buffer, t = e.length, s = {amplitude: null, frequency: null, Lambda: null};
      if (t < 3) return s;
      let i = e.raw("q"), a = e.raw("t"), r = e.capacity, l = e.offset, h = [], c = [], f = l + t - 1;
      f >= r && (f -= r);
      for (let o = t - 1; o >= 1 && (h.length < 3 || c.length < 3); o--) {
        let d = f === 0 ? r - 1: f - 1, u = i[d], m = i[f];
        if (c.length < 3 && u < 0 != m < 0 && m !== u && c.push(a[d] + (a[f] - a[d]) * (-u / (m - u))), h.length < 3 && o <= t - 2) {
          let p = f + 1 === r ? 0: f + 1, x = i[p], b = m - u, y = x - m;
          if (b > 0 && y < 0 || b < 0 && y > 0) {
            let M = u - 2 * m + x, w = M !== 0 ? .5 * (u - x) / M: 0;
            h.push({t: a[f] + w * (a[p] - a[f]), x: m - .25 * (u - x) * w, isMax: b > 0})
          }
        }
        f = d
      }
      h.length >= 2 && (s.amplitude = .5 * (Math.abs(h[0].x) + Math.abs(h[1].x))),
        c.length >= 3 && c[0] > c[2] && (s.frequency = 1 / (c[0] - c[2]));
      for (let o = 1; o < h.length; o++) if (h[o].isMax === h[0].isMax) {
        let d = h[0].x, u = h[o].x;
        u !== 0 && d !== 0 && u < 0 == d < 0 && (s.Lambda = Math.log(Math.abs(u) / Math.abs(d)));
        break
      }
      return s
    }
    get exactFrom() {
      return this._exact ? this._ref.t: null
    }

    // Gesamtweg = freie Bewegung + harmonische Antwort. Die Anfangswerte des freien Anteils gleichen Weg und Geschwindigkeit bei Beginn des Vergleichs ab.
    exactAt(e) {
      let t = this._exact;
      if (!t) return null;
      let s = e - this._ref.t;
      if (s < -1e-12 * Math.max(1, Math.abs(this._ref.t))) return null;
      let i = 0, a = 0;
      for (let l = 0; l < t.harmonics.length; l++) {
        let h = t.harmonics[l], c = h.omega * e + h.phi - h.psi;
        i += h.A * Math.cos(c), a -= h.A * h.omega * Math.sin(c)
      }
      let r = Ae(this._model.linear, t.xh0, t.vh0, s);
      return {q: r.x + i, v: r.v + a}
    }
    _step() {
      let e = this._s, t = this._h, s = this._stepper.step(e, t, this._model);
      s !== e && (e.q = s.q, e.v = s.v, e.a = s.a, s.w !== e.w && (e.w[0] = s.w[0], e.w[1] = s.w[1])), this._n++, e.t = this._tBase + this._n * t;
      let i = e.q, a = e.v;
      if (!(Number.isFinite(i) && Number.isFinite(a) && Number.isFinite(e.a) && Number.isFinite(e.w[0]) && Number.isFinite(e.w[1])) || Math.abs(i) > Wn * this._scale || Math.abs(i) > this._qLimit || Math.abs(a) > Wn * this._scale * Math.max(1, this._omegaMax)) {
        this._diverged = !0;
        return
      }
      ++this._stepCount % this._sampleEvery === 0 && this._sample()
    }
    _sample() {
      let e = this._s, t = this._row, s = this._probe, i = this._model;
      if (typeof i.sample == "function") i.sample(e.t, e.q, e.v, s); else {
        let r = i.energy(e.t, e.q, e.v);
        s[0] = typeof i.baseAt == "function" ? i.baseAt(e.t).u: 0, s[1] = i.external(e.t, e.q, e.v), s[2] = r.kin, s[3] = r.pot
      }
      t[he.t] = e.t,
        t[he.q] = e.q,
        t[he.v] = e.v,
        t[he.a] = e.a,
        t[he.F] = s[1],
        t[he.kin] = s[2],
        t[he.pot] = s[3],
        t[he.W_D] = e.w[0],
        t[he.W_E] = e.w[1],
        t[he.u] = s[0];
      let a = s[2] + s[3];
      a > this._Eref && (this._Eref = a), this.buffer.push(t)
    }
    _reference() {
      let e = this._s, t = this._model.energy(e.t, e.q, e.v), s = t.kin + t.pot;
      this._E0 = s + e.w[0] - e.w[1],
        this._Eref = s,
        this._ref.t = e.t,
        this._ref.q = e.q,
        this._ref.v = e.v,
        this._exact = this._prepareExact()
    }

    // Eine geschlossene Vergleichslösung gibt es hier für freie und harmonische Bewegung.
    // Bei ungedämpfter Resonanz wächst die Amplitude mit der Zeit. Der stationäre Ansatz liefert dann keine Referenz.
    _prepareExact() {
      let e = this._model;
      if (e.isLinear !== !0 || !e.linear || !Array.isArray(e.excitations)) return null;
      let{mass: t, stiffness: s, damping: i} = e.linear, a = e.coordinate === "relative", r = [];
      for (let f of e.excitations) {
        let o, d;
        if (f.type === "force") o = f.amplitude, d = f.phase; else if (f.type === "baseHarmonic") a ? (o = t * f.amplitude * f.omega * f.omega, d = f.phase): (o = f.amplitude * Math.hypot(s, i * f.omega), d = f.phase + Math.atan2(i * f.omega, s)); else return null;
        let{amplitude: u, psi: m} = lt(e.linear, o, f.omega);
        if (!Number.isFinite(u) || !Number.isFinite(m)) return null;
        r.push({A: u, omega: f.omega, phi: d, psi: m})
      }
      let l = this._ref, h = 0, c = 0;
      for (let f of r) {
        let o = f.omega * l.t + f.phi - f.psi;
        h += f.A * Math.cos(o), c -= f.A * f.omega * Math.sin(o)
      }
      return {harmonics: r, xh0: l.q - h, vh0: l.v - c}
    }

    // Die schnellste Zeitskala kommt vom größten Polbetrag oder von der Erregerkreisfrequenz. Auch ein schnell abklingender reeller Pol begrenzt den Zeitschritt.
    _updateStepSize() {
      let e = this._model, t = 0;
      if (e.linear) {
        let a = rt(e.linear).poles;
        for (let r = 0; r < a.length; r++) {
          let l = Math.hypot(a[r][0], a[r][1]);
          l > t && (t = l)
        }
      }
      let s = t;
      if (Array.isArray(e.excitations)) for (let a of e.excitations)(a.type === "force" || a.type === "baseHarmonic") && Math.abs(a.omega) > s && (s = Math.abs(a.omega));
      this._lambdaMax = t, this._omegaMax = s, this._Tfast = s > 0 && Number.isFinite(s) ? Rs / s: Vn;
      let i = this._mode === "stepsPerPeriod" ? this._Tfast / this._N: this._hFixed;
      i !== this._h && (this._h = i, this._tBase = this._s.t, this._n = 0, this.buffer.setSpacing(i * this._sampleEvery)),
        this._applyCapacity()
    }
    _applyCapacity() {
      if (!this._window) return ;
      let e = this._h * this._sampleEvery, t = Math.min(1e7, Math.max(16, Math.ceil(this._window / e) + 2));
      t !== this.buffer.capacity && this.buffer.resize(t)
    }
  };

export {Rs, Vn, Wn, ft, zs};
