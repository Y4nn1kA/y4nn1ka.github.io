// Grundwerte, gemeinsamer Zustand der Oberfläche und Listen der Regler.
import {zustand} from "../zustand.js";
import {pe} from "../kern/schwinger.js";
import {Gt} from "../kern/integratoren.js";
import {Yt, jn} from "../kern/modell.js";
import {P} from "./format.js";

var F = n => document.getElementById(n);
var N = {
    s1: P("--series-1"),
    s2: P("--series-2"),
    s3: P("--series-3"),
    s4: P("--series-4"),
    s5: P("--series-5"),
    ghost: P("--series-ghost"),
    axis: P("--chart-axis"),
    cross: P("--crosshair"),
    ink1: P("--ink-1"),
    ink2: P("--ink-2")
  };
var Ve = 2 * Math.PI;
var At = (n, e, t) => Math.max(e, Math.min(t, n));
var re = {m: 1, c: 400, d: 4, x0: .01, v0: 0, F: 2, Om: 18, uHat: .01};
var Je = {scheme: "rk4", hOverT: .005, params: {beta: .25, gamma: .5, alpha: -.1}};
var g = {
    p: {...re},
    exc: "force",
    lab: {scheme: Je.scheme, hOverT: Je.hOverT, params: {...Je.params}},
    running: !matchMedia("(prefers-reduced-motion: reduce)").matches,
    speed: .5,
    ampScale: "lin",
    handBase: !1,
    windowPeriods: null,
    sensor: {active: !1, axis: "x", accel: 0}
  };
var Nt = () => ({mass: g.p.m, stiffness: g.p.c, damping: g.p.d});
var hi = {
    sys: [
      {id: "m", symbol: "m", name: "Masse", unit: "kg", min: .01, max: 100, scale: "log", positive: !0},
      {id: "c", symbol: "c", name: "Federsteifigkeit", unit: "N/m", min: 1, max: 1e5, scale: "log", positive: !0},
      {id: "d", symbol: "d", name: "D\xE4mpferkonstante", unit: "N\xB7s/m", min: .01, max: 1e3, scale: "log0"}
    ],
    ab: [
      {id: "x0", symbol: "x<sub>0</sub>", name: "Anfangsauslenkung", unit: "m", min: -.05, max: .05, scale: "lin", allowNegative: !0},
      {id: "v0", symbol: "v<sub>0</sub>", name: "Anfangsgeschwindigkeit", unit: "m/s", min: -1, max: 1, scale: "lin", allowNegative: !0}
    ],
    err: [
      {id: "F", symbol: "F\u0302", name: "Kraftamplitude", unit: "N", min: .01, max: 1e3, scale: "log0"},
      {id: "uHat", symbol: "\xFB", name: "Fu\xDFpunktamplitude", unit: "m", min: 1e-4, max: .1, scale: "log0"},
      {id: "Om", symbol: "\u03A9", name: "Erregerkreisfrequenz", unit: "rad/s", min: .1, max: 1e3, scale: "log", positive: !0}
    ]
  };
var ui = new Set(["m", "c", "d", "F", "uHat", "Om"]);
var os = [
    {
      name: "Ausgangslage",
      title: "schwach ged\xE4mpft (D = 0,1), harmonische Kraft mit \u03B7 = 0,9: Einschwingen in die station\xE4re L\xF6sung",
      p: {...re},
      exc: "force"
    },
    {
      name: "Ruhelage",
      title: "Masse in Ruhe, keine Kraft: Es bewegt sich erst etwas, wenn du die Masse oder den Boden ziehst",
      p: {...re, x0: 0, v0: 0, F: 0},
      exc: "force"
    },
    {
      name: "Resonanz",
      title: "Erregung genau bei \u03C9\u2080 (\u03B7 = 1) mit D = 0,05: die Amplitude w\xE4chst bis x\u0302 = x_st/(2D), Feder- und Tr\xE4gheitskraft heben sich auf",
      p: {...re, d: 2, x0: 0, Om: 20},
      exc: "force"
    },
    {
      name: "Schwebung",
      title: "unged\xE4mpft und nahe der Resonanz (\u03B7 = 0,9): homogene und station\xE4re L\xF6sung \xFCberlagern sich zur Schwebung",
      p: {...re, d: 0, x0: 0, Om: 18},
      exc: "force"
    },

    // Bei diesem Beispiel ist Ω dreimal so groß wie ω₀. Mechanisch ist das eine tiefe Abstimmung.
    {
      name: "Tief abgestimmt",
      title: "Erregung weit \xFCber \u03C9\u2080 (\u03B7 = 3): die Masse folgt der Kraft kaum noch (V\u2081 \u2248 0,12), \u03C8 \u2248 180\xB0",
      p: {...re, x0: 0, Om: 60},
      exc: "force"
    },
    {
      name: "Freie Schwingung",
      title: "keine Erregung, Anfangsauslenkung 20 mm: Abklingen mit H\xFCllkurve e^(\u2212\u03B4t), \u039B messbar",
      p: {...re, x0: .02, F: 0},
      exc: "force"
    },
    {
      name: "Grenzfall",
      title: "aperiodischer Grenzfall D = 1: schnellste R\xFCckkehr in die Ruhelage ohne \xDCberschwingen",
      p: {...re, d: 40, x0: .02, F: 0},
      exc: "force"
    },
    {
      name: "Kriechfall",
      title: "Kriechfall D = 2: zwei reelle Pole, die Masse kriecht langsamer zur\xFCck als im Grenzfall",
      p: {...re, d: 80, x0: .02, F: 0},
      exc: "force"
    },
    {
      name: "Periodenfehler Newmark",
      title: "Newmark \xBC/\xBD (Trapezregel) bei h/T = 0,1: unbedingt stabil, aber die Periode wird um 3,2 % gestreckt \u2013 nach 7 Perioden l\xE4uft die numerische L\xF6sung sichtbar hinter der exakten her",
      p: {...re, d: .4, x0: .02, F: 0},
      exc: "force",
      lab: {scheme: "newmark", hOverT: .1},
      windowPeriods: 7
    },
    {
      name: "Fu\xDFpunkt-Isolation",
      title: "harmonische Fu\xDFpunkterregung mit \u03B7 = 3: die Masse bewegt sich weniger als der Boden (V_T < 1)",
      p: {...re, x0: 0, Om: 60, uHat: .01},
      exc: "base"
    }
  ];
var ls = {
    rk4: "Runge\u2013Kutta 4",
    newmark: "Newmark-\u03B2",
    hht: "HHT-\u03B1",
    central: "Zentrale Diff.",
    eulerSymplectic: "Euler sympl.",
    eulerExplicit: "Euler explizit"
  };
var mi = {
    rk4: "Klassisches Runge\u2013Kutta-Verfahren 4. Ordnung: bei h/T \u2264 0,1 praktisch exakt, d\xE4mpft ab h/T \u2248 0,2 sp\xFCrbar; f\xFCr D = 0 stabil f\xFCr \u03C9\xB7h < 2\u221A2 \u2248 2,83, stark ged\xE4mpft (reelle Pole) f\xFCr h\xB7|\u03BB|max < 2,79.",
    newmark: "Newmark-\u03B2: \u03B2 = \xBC, \u03B3 = \xBD ist die Trapezregel \u2013 unbedingt stabil (auch mit D\xE4mpfung), keine numerische D\xE4mpfung, die Periode wird gestreckt; \u03B3 > \xBD d\xE4mpft numerisch und kostet eine Ordnung; \u03B3 < \xBD ist f\xFCr jedes h instabil.",
    hht: "HHT-\u03B1 d\xE4mpft hohe Frequenzen ohne Ordnungsverlust (\u03C1\u221E = (1+\u03B1)/(1\u2212\u03B1)) und ist f\xFCr \u2212\u2153 \u2264 \u03B1 \u2264 0 unbedingt stabil \u2013 mit und ohne D\xE4mpfung.",
    central: "Zentrale Differenzen (Velocity-Verlet): explizit, 2. Ordnung, verk\xFCrzen die Periode; f\xFCr D = 0 stabil nur f\xFCr \u03C9\xB7h < 2 (h/T < 1/\u03C0 \u2248 0,318), mit D\xE4mpfung zus\xE4tzlich h\xB7\u03B4 < 1 (\u03B4 = d/2m).",
    eulerSymplectic: "Euler symplektisch: 1. Ordnung, die Energie bleibt beschr\xE4nkt (driftet nicht), gleiche Hauptwurzeln wie zentrale Differenzen; f\xFCr D = 0 stabil f\xFCr \u03C9\xB7h < 2, mit D\xE4mpfung f\xFCr \u03C9\u2080\xB7h < 2(\u221A(1+D\xB2) \u2212 D).",
    eulerExplicit: "Euler explizit: f\xFCr D = 0 nie stabil (\u03C1 = \u221A(1 + (\u03C9\xB7h)\xB2) > 1, das Verfahren erzeugt Energie); mit D\xE4mpfung stabil f\xFCr \u03C9\u2080\xB7h < 2D (D < 1)."
  };
var qt = Object.fromEntries(pe.map(n => [n.id, n]));
var le = jn({interpolation: "cubic"});
function dn() {
    let{m: n, c: e, d: t, F: s, Om: i, uHat: a} = g.p;
    if (g.exc === "sensor") return Yt({mass: n, stiffness: e, damping: t, coordinate: "relative", excitations: [{type: "baseAccel", uddot: () => g.sensor.accel}]});
    let r = [];
    return g.exc === "force" && s > 0 && r.push({type: "force", amplitude: s, omega: i}),
      g.exc === "base" && a > 0 && r.push({type: "baseHarmonic", amplitude: a, omega: i}),
      g.handBase && r.push(le.excitation),
      Yt({mass: n, stiffness: e, damping: t, excitations: r})
  }
var Rt = () => Gt(g.lab.scheme, g.lab.params);
function pn() {
    zustand.v.setStepsPerPeriod(1 / g.lab.hOverT), zustand.v.setSampleEvery(Math.max(1, Math.round(1 / g.lab.hOverT / 100)))
  }

export {At, F, Je, N, Nt, Rt, Ve, dn, g, hi, le, ls, mi, os, pn, qt, re, ui};
