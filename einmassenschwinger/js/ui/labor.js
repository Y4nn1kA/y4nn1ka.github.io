// Integrator-Labor: Verfahren, Parameter, Stabilitätsanzeige.
import {zustand} from "../zustand.js";
import {pe} from "../kern/schwinger.js";
import {Bn, Ne, Rn, Zt, stableAtLimit} from "../kern/stabilitaet.js";
import {A, Xe, ge} from "./format.js";
import {Be, _t, kt} from "./regler.js";
import {F, Nt, Rt, Ve, g, ls, mi, pn, qt} from "./einstellungen.js";
import {Oe, _e, on} from "./bedienung.js";
import {Ri, Sn, ke} from "./diagramme-weitere.js";
import {un} from "./zeitverlauf.js";
import {H} from "./hand.js";

var St;
var Ft = {key: null, limit: null};
zustand.Tt = null;
var He = 4;
var Ye = Float64Array.from({length: ke}, (n, e) => He * e / (ke - 1));
zustand.ln = 0;
function vi() {
    zustand.rn = Be({
      id: "scheme",
      label: "Verfahren",
      options: pe.map(t => ({value: t.id, label: ls[t.id], title: `${t.name} \xB7 Ordnung ${t.order} \xB7 ${t.explicit ? "explizit": "implizit"}`})),
      value: g.lab.scheme,
      onChange: t => ds(t)
    }),
      F("lab-scheme").append(zustand.rn.el);
    let n = F("lab-params"),
      e = {
      beta: {
        name: "Verschiebungsgewicht",
        title: "\u03B2 gewichtet die neue Beschleunigung in der Verschiebung: \xBC Trapezregel (mit \u03B3 = \xBD), \u2159 lineare Beschleunigung, 0 zentrale Differenzen; bei D = 0 unbedingt stabil f\xFCr \u03B3 \u2265 1/2 und \u03B2 \u2265 \u03B3/2"
      },
      gamma: {
        name: "Geschwindigkeitsgewicht",
        title: "\u03B3 gewichtet die neue Beschleunigung in der Geschwindigkeit: \xBD ohne numerische D\xE4mpfung (2. Ordnung), > \xBD d\xE4mpft numerisch (1. Ordnung), < \xBD instabil"
      },
      alpha: {
        name: "D\xE4mpfungsparameter (\u2212\u2153 \u2026 0)",
        title: "\u03B1 von HHT: 0 = Trapezregel, \u2212\u2153 = st\xE4rkste Hochfrequenzd\xE4mpfung (\u03C1\u221E = (1+\u03B1)/(1\u2212\u03B1)); \u03B2 = (1\u2212\u03B1)\xB2/4, \u03B3 = (1\u22122\u03B1)/2 folgen daraus"
      }
    };
    for (let t of pe) for (let s of t.params) {
      if (Oe[s.id]) continue;
      let i = e[s.id] || {name: s.name, title: s.name},
        a = kt({
        id: s.id,
        symbol: s.symbol,
        name: i.name,
        unit: "",
        min: s.min,
        max: s.max,
        scale: "lin",
        value: g.lab.params[s.id],
        allowNegative: s.min < 0,
        title: i.title
      }, r => {
        g.lab.params[s.id] = r, _e(null), zustand.v.setStepper(Rt(), null), Te(!0)
      }, () => on(s.symbol));
      Oe[s.id] = a, n.append(a.el)
    }
    Oe.hOverT = kt({
      id: "hOverT",
      symbol: "h/T",
      name: "je schnellster Periode",
      unit: "",
      min: .002,
      max: .5,
      scale: "log",
      value: g.lab.hOverT,
      positive: !0,
      title: "Schrittweite h bezogen auf die schnellste Periode T = 2\u03C0/max(\u03C9\u2080, \u03A9) (Standard 0,005 = 200 Schritte je Periode); der Labor-Arbeitspunkt \u03C9\u2080\xB7h folgt aus dem tats\xE4chlichen h"
    }, t => {
      g.lab.hOverT = t, _e(null), pn(), Te(!1)
    }, () => on("h")),
      n.append(Oe.hOverT.el),
      xn(),
      St = _t(F("lab-readouts"), [
      {
        id: "rho",
        sym: "\u03C1",
        name: "Spektralradius",
        key: !0,
        title: "Spektralradius der Verst\xE4rkungsmatrix am unged\xE4mpften System (Lehrbuch, D = 0) bei \u03C9\u2080\xB7h"
      },
      {
        id: "xi",
        sym: "\u03BE<sub>alg</sub>",
        name: "alg. D\xE4mpfung",
        title: "algorithmische D\xE4mpfung \u2212ln|\u03BB|/arg \u03BB des Hauptpaars am unged\xE4mpften System (0 = energieerhaltend, < 0 = Anfachung)"
      },
      {
        id: "dT",
        sym: "\u0394T/T",
        name: "Periodenfehler",
        title: "Periodenfehler \u03C9\xB7h/arg \u03BB \u2212 1 am unged\xE4mpften System (positiv = numerische Periode zu lang)"
      }
    ])
  }
function Dt(n) {
    if (!Number.isFinite(n)) return A(n);
    let e = n - 1;
    return Math.abs(e) < 1e-9 ? "1": Math.abs(e) < .001 ? `1 ${e > 0 ? "+": "\u2212"} ${A(Math.abs(e), 2)}`: A(n, 4)
  }
function ki(n, e) {
    let t = qt[n];
    return n === "newmark" ? `${t.name} \u03B2 = ${A(e.beta, 3)}, \u03B3 = ${A(e.gamma, 3)}`: n === "hht" ? `${t.name} \u03B1 = ${A(e.alpha, 3)}`: t.name
  }
function xn() {
    let n = qt[g.lab.scheme], e = new Set(n.params.map(t => t.id));
    for (let[t, s]of Object.entries(Oe)) t !== "hOverT" && (s.el.hidden = !e.has(t))
  }
function ds(n) {
    g.lab.scheme = n, _e(null), xn(), zustand.v.setStepper(Rt(), "Verfahren"), Te(!0), zustand.Q = !0
  }
function yn() {
    let n = zustand.Y.k.omega0;
    return n ? n * zustand.v.stepInfo.h: 0
  }
var an = {key: null, limit: null};
function Mn() {
    let n = Nt(),
      e = zustand.v.stepInfo.h,
      t = zustand.v.stepper,
      s = Zt(t, n, e),
      i = `${g.lab.scheme}|${g.lab.params.beta}|${g.lab.params.gamma}|${g.lab.params.alpha}|${n.mass}|${n.stiffness}|${n.damping}`;
    an.key !== i && (an = {key: i, limit: Bn(t, n)});
    let a = an.limit, r = zustand.v.stepInfo.T_fast;
    return {rho: s.rho, stable: t.id === "newmark" || n.damping === 0
      ? stableAtLimit(e, a, s.stable) : s.stable, hLim: a, hOverTLim: Number.isFinite(a) ? a / r: a, h: e}
  }
function Te(n) {
    let e = g.lab.scheme, t = g.lab.params, s = yn(), i = Ne(e, t, s), a = p => Math.abs(p) < 1e-9 ? 0: p;
    St.set("rho", Dt(i.rho)), St.set("xi", i.xiAlg === null ? null: A(a(i.xiAlg), 3));
    let r = i.periodError === null ? null: 100 * a(i.periodError);
    St.set("dT", r === null ? null: Math.abs(r) < .001 ? "\u2248 0": (r > 0 ? "+": "") + A(r, 2), "%");
    let l = `${e}|${t.beta}|${t.gamma}|${t.alpha}`;
    Ft.key !== l && (Ft = {key: l, limit: Rn(e, t)});
    let h = Ft.limit, c = Mn(), f = F("chip-lab-sys");
    f.dataset.tone = c.stable ? "ok": "crit",
      f.querySelector("span").textContent = `Verfahren am System: ${c.stable ? "stabil": "instabil"} (\u03C1 = ${Dt(c.rho)})`,
      f.title = c.hLim === null ? "Spektralradius am aktuellen Arbeitspunkt. Keine allgemeine Schrittgrenze angegeben.": c.hLim === Infinity ? "Spektralradius der Verst\xE4rkungsmatrix des gew\xE4hlten Verfahrens am aktuellen System (m, c, d) mit dem tats\xE4chlichen h; unbedingt stabil": c.hLim === 0 ? "Spektralradius am aktuellen System: f\xFCr kein h stabil": `Spektralradius am aktuellen System (m, c, d) mit dem tats\xE4chlichen h; Grenze h/T < ${A(c.hOverTLim, 3)} (h < ${A(c.hLim * 1e3, 3)} ms)`;
    let o = F("chip-lab-stab"), d, u;
    h === null ? (d = "Lehrbuch, D = 0: Stabilität am Arbeitspunkt", u = i.stable ? "ok" : "crit"):
      h === Infinity ? (d = "Lehrbuch, D = 0: unbedingt stabil", u = "ok"): h === 0 ? (d = "Lehrbuch, D = 0: nie stabil", u = "crit"): stableAtLimit(s, h, i.stable) ? (d = `Lehrbuch, D = 0: stabil f\xFCr \u03C9\xB7h < ${A(h, 3)}`, u = "ok"): (d = `Lehrbuch, D = 0: instabil (\u03C9\xB7h \u2265 ${A(h, 3)})`, u = "crit"),
      o.dataset.tone = u,
      o.querySelector("span").textContent = d;
    let m = F("chip-lab-wh");
    m.querySelector("span").textContent = `\u03C9\u2080\xB7h = ${A(s, 3)}`,
      m.dataset.tone = Number.isFinite(h) && h > 0 && s > .8 * h ? "warn": "accent",
      F("lab-note").textContent = mi[e],
      Ri(n),
      n && Sn()
  }
var _i = {
    ungedaempft: ["unged\xE4mpft", "accent"],
    schwingend: ["schwach ged\xE4mpft", "accent"],
    grenzfall: ["aperiodischer Grenzfall", "accent"],
    kriechend: ["Kriechfall", "accent"],
    angefacht: ["angefacht", "warn"],
    instabil: ["instabil", "crit"],
    ohne_rueckstellung: ["ohne R\xFCckstellung", "warn"]
  };
var Ti = {stabil: ["System stabil", "ok"], grenzstabil: ["System grenzstabil", "warn"], instabil: ["System instabil", "crit"]};
var fe;
function Ei() {
    fe = _t(F("readouts"), [
      {id: "w0", sym: "\u03C9<sub>0</sub>", name: "Eigenkreisfreq.", key: !0, title: "unged\xE4mpfte Eigenkreisfrequenz"},
      {id: "f0", sym: "f<sub>0</sub>", name: "Eigenfrequenz", key: !0, title: "unged\xE4mpfte Eigenfrequenz"},
      {id: "wd", mehr: !0, sym: "\u03C9<sub>d</sub>", name: "ged\xE4mpft", key: !0, title: "ged\xE4mpfte Eigenkreisfrequenz"},
      {id: "fd", mehr: !0, sym: "f<sub>d</sub>", name: "ged\xE4mpft", title: "ged\xE4mpfte Eigenfrequenz"},
      {id: "D", sym: "D", name: "D\xE4mpfungsgrad", key: !0, title: "D\xE4mpfungsgrad (Lehrsches D\xE4mpfungsma\xDF)"},
      {id: "delta", mehr: !0, sym: "\u03B4", name: "Abklingkonst.", title: "Abklingkonstante"},
      {id: "Lambda", mehr: !0, sym: "\u039B", name: "log. Dekrement", title: "logarithmisches Dekrement"},
      {id: "t2", mehr: !0, sym: "t<sub>2%</sub>", name: "Abklingzeit", title: "2-%-Zeit aus der langsamsten Abklingrate. Bei reellen Polen nur eine Sch\xE4tzung."},
      {id: "eta", sym: "\u03B7", name: "Frequenzverh.", title: "Frequenzverh\xE4ltnis \u03A9/\u03C9\u2080"},
      {id: "V", sym: "V<sub>1</sub>", name: "Vergr\xF6\xDFerung", title: "Vergr\xF6\xDFerungsfunktion V\u2081 bei Krafterregung"},
      {id: "psi", mehr: !0, sym: "\u03C8", name: "Phasenwinkel", title: "Nacheilwinkel der station\xE4ren Antwort"},
      {id: "xs", sym: "x\u0302", name: "Amplitude stat.", title: "Amplitude der station\xE4ren L\xF6sung"},
      {
        id: "xm", mehr: !0,
        sym: "x\u0302<sub>m</sub>",
        name: "gemessen",
        title: "gemessene Amplitude: Mittel der Betr\xE4ge der letzten beiden Extrema im Puffer; \u201E\u2013\u201C bei Divergenz oder unter 10 Proben je Periode"
      },
      {
        id: "fm", mehr: !0,
        sym: "f<sub>m</sub>",
        name: "gemessen",
        title: "gemessene Frequenz aus den letzten drei Nulldurchg\xE4ngen \u2013 bei freier Schwingung f_d mit dem Periodenfehler des Verfahrens, bei Erregung station\xE4r \u2248 \u03A9/2\u03C0"
      },
      {
        id: "Lm", mehr: !0,
        sym: "\u039B<sub>m</sub>",
        name: "gemessen",
        title: "gemessenes logarithmisches Dekrement aus zwei Extrema gleicher Art \u2013 nur bei freier Schwingung definiert (zeigt die algorithmische D\xE4mpfung des Verfahrens)"
      }
    ])
  }
function ps() {
    let n = g.p,
      e = g.exc === "force" && n.F > 0 || g.exc === "base" && n.uHat > 0 || g.exc === "sensor" || g.handBase,
      t = zustand.v.stepInfo,
      s = t.T_fast / t.sampleInterval,
      i = !!(H && H.kind === "mass");
    return {free: !e && !i, valid: !t.diverged && s >= 10 && !i, samplesPerPeriod: s}
  }

// Bei Fußpunkterregung kann der Nacheilwinkel größer als 90° sein.
// Im Beispiel „Fußpunkt-Isolation“ ergeben η = 3 und D = 0,1 rund 144,75°.
function gs() {
    let{k: n, ss: e, eta: t, tSettle: s, V: i, forced: a} = zustand.Y, r = g.p, [l, h] = _i[n.regime], c = F("chip-regime");
    c.dataset.tone = h, c.querySelector("b").textContent = l;
    let[f, o] = Ti[n.stability], d = F("chip-stab");
    d.dataset.tone = o, d.querySelector("span").textContent = f;
    let u = g.exc === "base";
    fe.label("V", u ? "V<sub>T</sub>": "V<sub>1</sub>", "Vergr\xF6\xDFerung", u ? "Vergr\xF6\xDFerungsfunktion V_T (Durchl\xE4ssigkeit) bei Fu\xDFpunkterregung \xFCber Feder und D\xE4mpfer": "Vergr\xF6\xDFerungsfunktion V\u2081 bei Krafterregung"),
      fe.label("psi", u ? "\u03C8<sub>T</sub>": "\u03C8", "Phasenwinkel", u ? "Nacheilwinkel \u03C8_T der Masse gegen\xFCber dem Fu\xDFpunkt": "Nacheilwinkel der station\xE4ren Antwort gegen\xFCber der Kraft (0 \u2026 180\xB0)"),
      fe.label("fm", void 0, a ? "gemessen \u2248 \u03A9/2\u03C0": "gemessen");
    let m = fe, p = (b, y = 4) => b == null || Number.isNaN(b) ? null: A(b, y);
    if (m.set("w0", p(n.omega0), "rad/s"),
      m.set("f0", p(n.f0), "Hz"),
      m.set("wd", p(n.omega_d), "rad/s"),
      m.set("fd", p(n.omega_d ? n.omega_d / Ve: null), "Hz"),
      m.set("D", p(n.D)),
      m.set("delta", p(n.delta), "s\u207B\xB9"),
      m.set("Lambda", p(n.Lambda)),
      m.set("t2", p(s), "s"),
      m.set("eta", p(t)),
      m.set("V", a ? p(i): null),
      m.set("psi", a ? `${p(Xe(e.psi))}\xB0`: null),
      a && Number.isFinite(e.amplitude)) {
      let b = ge("m", e.amplitude || .001);
      m.set("xs", p(e.amplitude / b.factor), b.unit)
    } else m.set("xs", a ? "\u221E": null);
    let x = g.exc === "sensor" ? "m\xB7z\u0308 + d\xB7\u017C + c\xB7z = \u2212m\xB7\xFC": g.handBase ? "m\xB7\u1E8D + d\xB7(\u1E8B\u2212u\u0307) + c\xB7(x\u2212u) = " + (g.exc === "force" && r.F > 0 ? "F\u0302\xB7cos \u03A9t": "0"): g.exc === "base" && r.uHat > 0 ? "m\xB7\u1E8D + d\xB7(\u1E8B\u2212u\u0307) + c\xB7(x\u2212u) = 0": g.exc === "force" && r.F > 0 ? "m\xB7\u1E8D + d\xB7\u1E8B + c\xB7x = F\u0302\xB7cos \u03A9t": "m\xB7\u1E8D + d\xB7\u1E8B + c\xB7x = 0";
    F("sys-eq").textContent = x,
      un(F("freq-note"), u ? "Fu\xDFpunkterregung \xFCber Feder und D\xE4mpfer \xB7 V<sub>T</sub> und \u03C8<sub>T</sub>": "Krafterregung \xB7 Amplituden- und Phasengang")
  }
function Bt() {
    let n = ps(), e = n.valid ? zustand.v.measurements: {amplitude: null, frequency: null, Lambda: null};
    if (e.amplitude !== null) {
      let t = ge("m", e.amplitude);
      fe.set("xm", A(e.amplitude / t.factor, 4), t.unit)
    } else fe.set("xm", null);
    fe.set("fm", e.frequency === null ? null: A(e.frequency, 4), "Hz"),
      fe.set("Lm", n.free && e.Lambda !== null ? A(e.Lambda, 3): null),
      fe.label("Lm", void 0, void 0, n.free ? "gemessenes logarithmisches Dekrement aus zwei Extrema gleicher Art (zeigt die algorithmische D\xE4mpfung des Verfahrens)": "\u039B ist nur bei freier Schwingung definiert \u2013 bei Erregung, Hand am Boden oder Sensor \u201E\u2013\u201C")
  }

export {Bt, Dt, Ei, Ft, He, Mn, Te, Ye, ds, gs, ki, ps, vi, xn, yn};
