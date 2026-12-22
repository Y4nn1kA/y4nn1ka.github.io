// Diagramme anlegen und Datenpuffer für die Anzeige.
import {zustand} from "../zustand.js";
import {se} from "./diagramm.js";
import {wt} from "./skizze.js";
import {vt} from "./kraeftebilanz.js";
import {F, g} from "./einstellungen.js";
import {Bi} from "./hand.js";

var tt;
var we;
var Pt;
var ve;
var nt;
var wn;
var vn;
var kn;
var _n;
var xe;
var Ct;
function Ni() {
    tt = new se(F("ch-time"), {
      x: {label: "t", unit: "s", prefix: !1},
      y: {label: "x", unit: "m"},
      legend: F("lg-time"),
      ariaLabel: "Zeitverlauf der Auslenkung: numerisch und exakt"
    }),
      we = new se(F("ch-phase"), {
      x: {label: "x", unit: "m", prefix: !1},
      y: {label: "v/\u03C9_0", unit: "m", prefix: !1},
      legend: F("lg-phase"),
      crosshair: "none",
      equalAspect: !0,
      ariaLabel: "Phasenportr\xE4t"
    }),
      Pt = new se(F("ch-energy"), {
      x: {label: "t", unit: "s", prefix: !1},
      y: {label: "E", unit: "J"},
      legend: F("lg-energy"),
      ariaLabel: "Energie: gesamt, kinetisch, potentiell, dissipierte und zugef\xFChrte Arbeit",
      yTicks: 4
    }),
      bs(),
      nt = new se(F("ch-phs"), {x: {label: "\u03B7", unit: ""}, y: {label: "\u03C8", unit: "\xB0", ticks: [0, 45, 90, 135, 180]}, ariaLabel: "Phasengang", yTicks: 3}),
      wn = new se(F("ch-cases"), {x: {label: "t", unit: "s", prefix: !1}, y: {label: "x", unit: "m"}, legend: F("lg-cases"), ariaLabel: "Vergleich der D\xE4mpfungsf\xE4lle"}),
      vn = new se(F("ch-poles"), {
      x: {label: "Re \u03BB", unit: "s\u207B\xB9"},
      y: {label: "Im \u03BB", unit: "s\u207B\xB9"},
      crosshair: "none",
      equalAspect: !0,
      aspectAnchor: "right",
      ariaLabel: "Polplan"
    }),
      kn = new se(F("ch-stab"), {
      x: {label: "\u03C9\xB7h", unit: ""},
      y: {label: "\u03C1", unit: ""},
      ariaLabel: "Labor Stabilit\xE4t: Spektralradius \xFCber \u03C9\xB7h f\xFCr alle Verfahren (Lehrbuchkurve am unged\xE4mpften System)",
      yTicks: 4
    }),
      _n = new se(F("ch-conv"), {
      x: {label: "h/T", unit: "", scale: "log"},
      y: {label: "Fehler", unit: "m", scale: "log", prefix: !1},
      legend: F("lg-conv"),
      ariaLabel: "Labor Konvergenz: Fehler \xFCber der Schrittweite (log-log)",
      yTicks: 4
    }),
      xe = new wt(F("system-canvas")),
      Ct = new vt(F("force-balance"), {onHighlight: n => {
      zustand.fn = n, zustand.Q = !0
    }}),
      Bi()
  }
function bs() {
    let n = F("ch-amp");
    n.replaceChildren(),
      ve = new se(n, {
      x: {label: "\u03B7", unit: ""},
      y: {label: g.exc === "base" ? "V_T": "V_1", unit: "", scale: g.ampScale},
      ariaLabel: "Amplitudengang",
      yTicks: 4
    })
  }
var ne = {cap: 0, t: null, q: null, v: null, u: null, kin: null, pot: null, tot: null, wd: null, we: null};
var Z = {T: null, Q: null, V: null, U: null, K: null, P: null, WD: null, WE: null};
var Ie = 4096;
var cn = Array.from({length: 7}, () => ({x: new Float64Array(Ie), y: new Float64Array(Ie)}));
var ae = 600;
var U = {
    t: new Float64Array(ae + 1),
    q: new Float64Array(ae + 1),
    fut: new Float64Array(ae + 1),
    xh: new Float64Array(ae + 1),
    xp: new Float64Array(ae + 1),
    env: new Float64Array(ae + 1),
    envN: new Float64Array(ae + 1)
  };
var Li = {q: new Float64Array(Ie), xp: new Float64Array(Ie), xh: new Float64Array(Ie)};
var ye = {x: new Float64Array(1), y: new Float64Array(1)};
function $i() {
    let n = zustand.v.buffer.capacity;
    if (n !== ne.cap) {
      ne.cap = n;
      for (let e of["t", "q", "v", "u", "kin", "pot", "tot", "wd", "we"]) ne[e] = new Float64Array(n)
    }
  }
function Tn(n, e) {
    let t = 0, s = n.length;
    for (; t < s; ) {
      let i = t + s >> 1;
      n[i] < e ? t = i + 1: s = i
    }
    return t
  }
function hn(n, e, t, s, i, a) {
    let r = s - t;
    if (i = Math.min(i, Ie - 2 >> 1), r <= 0) return {x: n.subarray(0, 0), y: e.subarray(0, 0)};
    if (r <= 2 * i) return {x: n.subarray(t, s), y: e.subarray(t, s)};
    let l = 0;
    for (let h = 0; h < i; h++) {
      let c = t + Math.floor(r * h / i), f = t + Math.floor(r * (h + 1) / i);
      if (f <= c) continue;
      let o = c, d = c;
      for (let p = c + 1; p < f; p++) e[p] < e[o] && (o = p), e[p] > e[d] && (d = p);
      let u = Math.min(o, d), m = Math.max(o, d);
      a.x[l] = n[u], a.y[l++] = e[u], m !== u && (a.x[l] = n[m], a.y[l++] = e[m])
    }
    return (l === 0 || a.x[l - 1] !== n[s - 1]) && (a.x[l] = n[s - 1], a.y[l++] = e[s - 1]), {x: a.x.subarray(0, l), y: a.y.subarray(0, l)}
  }

export {$i, Ct, Li, Ni, Pt, Tn, U, Z, _n, ae, bs, cn, hn, kn, ne, nt, tt, ve, vn, we, wn, xe, ye};
