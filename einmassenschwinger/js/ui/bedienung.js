// Kopfleiste, Beispiele, Erregungsart, Regler und Kennwerte verdrahten.
import {zustand} from "../zustand.js";
import {Wt, jt, lt, ot, rt} from "../kern/schwinger.js";
import {Be, kt} from "./regler.js";
import {At, F, Je, Nt, Rt, Ve, g, hi, le, os, re, ui} from "./einstellungen.js";
import {fs, wi} from "./sensor.js";
import {Bt, Ei, Te, vi, xn} from "./labor.js";
import {En} from "./diagramme-weitere.js";
import {Ht, Si} from "./pruefstand.js";
import {bs} from "./diagramme-aufbau.js";
import {Fn, It, We} from "./hand.js";

// Die 2-%-Zeit folgt hier aus ln(50) geteilt durch den kleinsten positiven Betrag der Polrealteile.
// Im Grenzfall enthält x(t) zusätzlich den Faktor (A + B·t). Bei m = 1 kg, c = 400 N/m und 20 mm aus Ruhe sind nach den angezeigten 0,196 s noch 1,96 mm übrig, das 2-%-Band endet bei 0,40 mm.
function gn() {
    let n = g.p,
      e = rt(Nt()),
      t = g.exc === "force" && n.F > 0 || g.exc === "base" && n.uHat > 0,
      s = t && e.omega0 ? n.Om / e.omega0: null,
      i = {amplitude: 0, psi: 0},
      a = null;
    t && (g.exc === "force" ? (i = lt(Nt(), n.F, n.Om), a = Wt(s, e.D ?? 0)): (a = ot(s, e.D ?? 0), i = {amplitude: n.uHat * a, psi: jt(s, e.D ?? 0)}));
    let r = Number.isFinite(i.amplitude) ? i.amplitude: 0,
      l = Math.min(...e.poles.map(o => Math.abs(o[0])).filter(o => o > 0), 1 / 0),
      h = Number.isFinite(l) ? Math.log(50) / l: null,
      c = e.T0 ?? 1,
      f;
    g.windowPeriods ? f = g.windowPeriods * c: h && e.delta > 0 ? f = At(1.5 * h, 4 * c, 40 * c): t && e.omega0 && Math.abs(e.omega0 - n.Om) > 1e-9 ? f = At(1.25 * Ve / Math.abs(e.omega0 - n.Om), 8 * c, 40 * c): f = 12 * c,
      t && !g.windowPeriods && (f = Math.max(f, Math.min(6 * Ve / n.Om, 40 * c))),
      zustand.Y = {k: e, ss: i, ampFinite: r, V: a, eta: s, tSettle: h, Tw: f, T0: c, forced: t}
  }
var I = {x: .001, v: .01, force: 1, ref: .001};
function fi() {
    let{k: n, Tw: e, ampFinite: t} = zustand.Y, s = n.omega0 || 1, i = 0, a = 0, r = zustand.v.exactFrom;
    if (r !== null) for (let h = 0; h <= 600; h++) {
      let c = zustand.v.exactAt(r + 2 * e * h / 600);
      c && (i = Math.max(i, Math.abs(c.q)), a = Math.max(a, Math.abs(c.v)))
    } else {
      let l = zustand.v.state;
      i = Math.hypot(l.q, l.v / s) + t, a = i * s
    }
    // Ruhelage (alles null): Maßstab ±20 mm statt ±1 µm, damit sich die Masse von Hand sinnvoll ziehen lässt.
    I.x = Math.max(i, t, g.exc === "base" ? g.p.uHat: 0) || .02,
      I.v = Math.max(a, I.x * s, 1e-6),
      I.force = Math.max(g.p.c * I.x, g.p.d * I.v, g.exc === "force" ? g.p.F: 0, 1e-9),
      cs()
  }
function di(n, e, t = 0) {
    let s = Math.max(Math.abs(n), Math.abs(t));
    s > I.x && (I.x = 1.1 * s), Math.abs(e) > I.v && (I.v = 1.1 * Math.abs(e))
  }
function pi() {
    let n = g.p, e = g.exc === "force" && n.c > 0 ? n.F / n.c: 0, t = g.exc === "base" ? n.uHat: 0;
    return Math.max(I.x, e, t, Math.abs(n.x0), .001)
  }
function cs() {
    I.ref = pi(), zustand.v.setDivergenceLimit(Math.max(1e4 * I.ref, 1))
  }
var et = {};
var Lt;
var ns;
var ie;
var sn;
var Oe = {};
function gi() {
    for (let[t, s]of Object.entries(hi)) {
      let i = F(`params-${t}`);
      for (let a of s) {
        let r = ui.has(a.id),
          l = kt({...a, value: g.p[a.id]}, h => {
          g.p[a.id] = h, _e(null), r ? It(null): We()
        }, h => {
          r && on(a.symbol.replace(/<[^>]+>/g, ""))
        });
        et[a.id] = l, i.append(l.el)
      }
    }
    Lt = Be({
      id: "exc",
      label: "Erregungsart",
      options: [
        {value: "force", label: "Kraft", title: "harmonische Kraft F(t) = F\u0302 cos \u03A9t an der Masse"},
        {
          value: "base",
          label: "Fu\xDFpunkt",
          title: "harmonische Fu\xDFpunktbewegung u(t) = \xFB cos \u03A9t \xFCber Feder und D\xE4mpfer"
        }
      ],
      value: g.exc,
      onChange: t => zt(t)
    }),
      F("exc-mode").append(Lt.el),
      Mi(),
      bn();
    let n = F("presets");
    for (let t of os) {
      let s = document.createElement("button");
      s.type = "button",
        s.className = "preset",
        s.textContent = t.name,
        t.title && (s.title = t.title),
        s.setAttribute("aria-pressed", "false"),
        s.addEventListener("click", () => hs(t)),
        n.append(s)
    }
    _e("Ausgangslage"),
      ns = Be({
      id: "speed",
      label: "Zeitraffer",
      options: [.1, .25, .5, 1, 2, 5].map(t => ({
        value: t,
        label: `${String(t).replace(".", ",")}\xD7`,
        title: `Zeitraffer ${String(t).replace(".", ",")}\xD7 (Simulationszeit je Wandzeit)`
      })),
      value: g.speed,
      onChange: t => {
        g.speed = t, zustand.v.syncTarget()
      }
    }),
      F("speed-slot").append(ns.el),
      F("btn-step").addEventListener("click", () => us()),
      F("btn-base-reset").addEventListener("click", () => bi());
    let e = Be({
      id: "ampscale",
      label: "Skala der Vergr\xF6\xDFerung",
      options: [{value: "lin", label: "linear"}, {value: "log", label: "log"}],
      value: g.ampScale,
      onChange: t => {
        g.ampScale = t, bs(), En()
      }
    });
    e.el.classList.add("seg--small"),
      F("freq-tools").append(e.el),
      F("btn-run").addEventListener("click", () => {
      if (zustand.v.stepInfo.diverged) {
        We(), $t(!0);
        return
      }
      $t(!g.running)
    }),
      F("btn-reset").addEventListener("click", () => We()),
      vi(),
      Ei(),
      Si()
  }
function hs(n) {
    g.p = {...re, ...n.p};
    for (let[t, s]of Object.entries(et)) s.set(g.p[t]);
    fs(), g.exc = n.exc ?? "force", g.windowPeriods = n.windowPeriods ?? null, Lt.select(g.exc), bn();
    let e = {...Je, ...n.lab ?? {}};
    g.lab.scheme = e.scheme,
      g.lab.hOverT = e.hOverT,
      g.lab.params = {...Je.params, ...e.params ?? {}},
      zustand.rn.select(g.lab.scheme);
    for (let[t, s]of Object.entries(Oe)) s.set(t === "hOverT" ? g.lab.hOverT: g.lab.params[t]);
    xn(), zustand.v.setStepper(Rt(), null), _e(n.name), We(), Te(!0)
  }
function _e(n) {
    for (let e of F("presets").children) e.setAttribute("aria-pressed", String(e.textContent === n))
  }
function zt(n) {
    n !== "sensor" && fs(),
      g.exc = n,
      g.windowPeriods = null,
      Lt.select(n === "sensor" ? null: n),
      bn(),
      _e(null),
      g.handBase && (g.handBase = !1, le.clear()),
      n !== "sensor" && de(null),
      It("Erregung")
  }
function bi() {
    g.handBase && (g.handBase = !1, le.clear(), It("Boden"))
  }
function bn() {
    let n = g.exc === "sensor";
    et.F.el.hidden = g.exc !== "force",
      et.uHat.el.hidden = g.exc !== "base",
      et.Om.el.hidden = n,
      F("sensor-tools").hidden = !n,
      F("err-eq").textContent = n ? "\xFC vom Sensor \xB7 z = x \u2212 u": g.exc === "base" ? "u(t) = \xFB cos \u03A9t": "F(t) = F\u0302 cos \u03A9t"
  }
function $t(n) {
    g.running = n, n && zustand.v.syncTarget();
    let e = F("btn-run");
    e.setAttribute("aria-pressed", String(n)),
      e.querySelector("span").textContent = n ? "Pause": "Start",
      e.querySelector("svg").innerHTML = n ? '<rect x="2" y="1.5" width="3" height="9"/><rect x="7" y="1.5" width="3" height="9"/>': '<path d="M2.5 1.5v9l8-4.5z"/>',
      F("btn-step").disabled = n,
      zustand.Q = !0
  }
function xi() {
    let n = F("btn-run"), e = n.querySelector("span"), t = zustand.v.stepInfo.diverged, s = t ? "Neustart": g.running ? "Pause": "Start";
    e.textContent !== s && (e.textContent = s), n.classList.toggle("btn--restart", t)
  }
function us() {
    g.running || zustand.v.stepInfo.diverged || (zustand.v.stepOnce(), zustand.Ee = {steps: 1, throttled: !1}, zustand.Q = !0, Fn(), Ht(), Bt())
  }
function yi(n) {
    zustand.v.buffer.addMark(zustand.v.t, n), zustand.Q = !0
  }
var je = new Map;
function on(n) {
    let e = je.get(n);
    if (e) {
      clearTimeout(e.timer), e.timer = setTimeout(() => ss(n), 400);
      return
    }
    let t = setTimeout(() => ss(n), 400);
    je.set(n, {t: zustand.v.t, timer: t})
  }
function ss(n) {
    let e = je.get(n);
    if (!e) return ;
    je.delete(n);
    let t = zustand.v.buffer.marks;
    if (e.t < (zustand.v.buffer.length ? zustand.v.buffer.get("t", 0): -1 / 0)) return ;
    let s = t.length;
    for (; s > 0 && t[s - 1].t > e.t; ) s--;
    t.splice(s, 0, {t: e.t, label: n}), zustand.Q = !0
  }
function Mi() {
    if (typeof DeviceMotionEvent > "u") return ;
    ie = document.createElement("button"),
      ie.type = "button",
      ie.className = "btn",
      ie.id = "btn-sensor",
      ie.setAttribute("aria-pressed", "false"),
      ie.title = "Beschleunigungssensor des Ger\xE4ts als Fu\xDFpunkterregung (Seismometer-Modus, Relativkoordinate)",
      ie.textContent = "Handy-Sensor",
      ie.addEventListener("click", () => {
      g.sensor.active ? zt("force"): wi()
    }),
      F("exc-mode").append(ie),
      sn = Be({
      id: "axis",
      label: "Sensorachse",
      options: ["x", "y", "z"].map(e => ({value: e, label: e})),
      value: g.sensor.axis,
      onChange: e => {
        g.sensor.axis = e, de()
      }
    }),
      sn.el.classList.add("seg--small");
    let n = document.createElement("span");
    n.className = "exc-label", n.textContent = "Achse", F("sensor-tools").append(n, sn.el)
  }
function de(n = null) {
    let e = F("sensor-note");
    n === null && g.sensor.active && (n = `<b>Handy-Sensor aktiv:</b> Beschleunigung der Achse ${g.sensor.axis} wird als \xFC des Rahmens \xFCbernommen (Q = \u2212m\xB7\xFC); die Skizze zeigt die Relativkoordinate z = x \u2212 u.`),
      e.hidden = !n,
      n && (e.innerHTML = n)
  }

export {$t, I, Oe, _e, cs, de, di, fi, gi, gn, hs, ie, je, on, us, xi, yi, zt};
