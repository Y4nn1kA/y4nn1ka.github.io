// Prüfstand: Bilanzfehler, Abweichung zur exakten Lösung, eingebetteter Prüfbericht.
import {zustand} from "../zustand.js";
import {A, ge} from "./format.js";
import {_t} from "./regler.js";
import {F, g, le} from "./einstellungen.js";
import {xi} from "./bedienung.js";
import {Dt, Mn, ki, yn} from "./labor.js";
import {Ot, un} from "./zeitverlauf.js";
import {H} from "./hand.js";

var ue;
zustand.Ee = {steps: 0, throttled: !1};
zustand.Me = 0;
var oe = {fps: 0, frames: 0, t0: 0};

// Der Prüfbericht ist in der Datei hinterlegt. Bilanzfehler und Wegabweichung daneben werden für den laufenden Versuch berechnet.
function Si() {
    ue = _t(F("pruef-readouts"), [
      {
        id: "eps",
        sym: "\u03B5<sub>E</sub>",
        name: "Bilanzfehler",
        key: !0,
        title: "Energiebilanzfehler |E_kin + E_pot + W_D \u2212 W_E \u2212 E\u2080| / E_ref (Ziel < 10\u207B\u2076); w\xE4chst mit h^p \u2013 bei Verfahren 2. Ordnung sind 10\u207B\u2074 bei 200 Schritten je Periode normal"
      },
      {
        id: "dx",
        sym: "|\u0394x|",
        name: "Abw. exakt",
        title: "Abweichung der numerischen von der exakten L\xF6sung (Spitzenwert der letzten Sekunden); unter 1 pm als \u201E< 1 pm\u201C"
      },
      {
        id: "h",
        sym: "h",
        name: "Schrittweite",
        title: "Schrittweite der Zeitintegration: h = (h/T)\xB7T_schnell mit T_schnell = 2\u03C0/max(\u03C9\u2080, \u03A9)"
      },
      {
        id: "hT0",
        sym: "h/T<sub>0</sub>",
        name: "je Eigenperiode",
        title: "Schrittweite bezogen auf die Eigenperiode T\u2080 = 2\u03C0/\u03C9\u2080 (aus dem tats\xE4chlichen h); \u03C9\u2080\xB7h = 2\u03C0\xB7h/T\u2080 ist der Arbeitspunkt des Labors"
      },
      {
        id: "hl",
        sym: "h\xB7|\u03BB|<sub>max</sub>",
        name: "Stabilit\xE4tsma\xDF",
        title: "Schrittweite mal betragsgr\xF6\xDFter Eigenwert des linearen Systems (stark ged\xE4mpft: reeller Pol)"
      },
      {id: "n", sym: "n", name: "Schritte je Bild", title: "Integrationsschritte im letzten Bild (h\xF6chstens 20 000, sonst gedrosselt)"},
      {id: "fps", sym: "f<sub>B</sub>", name: "Bilder je s", title: "gemessene Bildrate der Darstellung"}
    ]);
    let n = typeof window < "u" ? window.__PRUEFBERICHT__: null, e = F("pruef-tally"), t = F("pruef-items");
    if (!n || !Array.isArray(n.eintraege)) {
      e.textContent = "\u2013";
      let i = document.createElement("li");
      i.dataset.status = "fail",
        i.innerHTML = '<span class="mark">\xB7</span><span class="id">\u2013</span><span class="titel">Pr\xFCfbericht nicht eingebettet (npm run build)</span>',
        t.append(i);
      return
    }
    e.textContent = `${n.bestanden} / ${n.gesamt}`;
    let s = document.createDocumentFragment();
    for (let i of n.eintraege) {
      let a = document.createElement("li");
      a.dataset.status = i.status;
      let r = document.createElement("span");
      r.className = "mark", r.textContent = i.status === "ok" ? "\u2713": i.status === "naeherung" ? "\u2248": "\u2717";
      let l = document.createElement("span");
      l.className = "id", l.textContent = i.id;
      let h = document.createElement("span");
      h.className = "titel", h.textContent = i.titel, h.title = i.title || i.titel, a.append(r, l, h), s.append(a)
    }
    t.append(s)
  }

// Der Bilanzfehler dient hier als Hinweis auf die Ursache des Abbruchs. Er allein entscheidet nicht sicher zwischen physikalischem und numerischem Wachstum.
function Fi() {
    if (!zustand.v.stepInfo.diverged) return null;
    let e = zustand.v.energy.balanceError;
    return Number.isFinite(e) && e < .001 ? "range": "numeric"
  }
function Ai(n) {
    let e = `t = ${A(zustand.v.t, 3)} s`;
    if (n === "range") return `Anzeigebereich verlassen bei ${e}: die L\xF6sung w\xE4chst physikalisch (\u03B5_E = ${A(zustand.v.energy.balanceError, 2)} bleibt klein) \u2013 Parameter \xE4ndern oder Neustart.`;
    let t = Mn(), s = ki(g.lab.scheme, g.lab.params), i = yn();
    if (t.hLim === null) return `Abbruch bei ${e}. Spektralradius am Arbeitspunkt: ${Dt(t.rho)}. Zeitschritt und Parameter prüfen.`;
    return t.hLim === Infinity ? `divergiert bei ${e} \u2013 ${s} ist am linearen System unbedingt stabil; Ursache ist nicht die Schrittweite (Neustart).`: t.hLim === 0 ? `divergiert bei ${e} \u2013 ${s} ist an diesem System f\xFCr kein h stabil (\u03C1 = ${Dt(t.rho)}): anderes Verfahren w\xE4hlen, dann Neustart.`: `divergiert bei ${e} \u2013 \u03C9\u2080\xB7h = ${A(i, 3)}, \u03C1 = ${Dt(t.rho)} \u2265 1 (${s}): h/T < ${A(t.hOverTLim, 3)} w\xE4hlen, dann Neustart.`
  }
function Ht() {
    let n = zustand.v.energy, e = zustand.v.stepInfo, t = n.balanceError, s = e.diverged;
    ue.set("eps", Number.isFinite(t) ? A(t, 2): null);
    let i = zustand.v.exactAt(zustand.v.t);
    if (i && Number.isFinite(zustand.v.state.q) && !s) {
      let w = Math.abs(zustand.v.state.q - i.q);
      if (zustand.Me = Math.max(w, zustand.Me * .985), zustand.Me < 1e-12) ue.set("dx", "< 1", "pm"); else {
        let T = ge("m", zustand.Me);
        ue.set("dx", A(zustand.Me / T.factor, 3), T.unit)
      }
    } else zustand.Me = 0, ue.set("dx", null);
    let a = ge("s", e.h);
    ue.set("h", A(e.h / a.factor, 4), a.unit);
    let r = zustand.Y.k.T0;
    ue.set("hT0", r ? A(e.h / r, 3): null),
      ue.set("hl", A(e.hLambdaMax, 3)),
      ue.set("n", s ? null: String(zustand.Ee.steps)),
      ue.set("fps", oe.fps ? A(oe.fps, 3): null);
    let l = Fi(), h = F("chip-run"), c, f = "accent", o = zustand.v.stepper.newton;
    l === "numeric" ? (c = "divergiert", f = "crit"): l === "range" ? (c = "Anzeigebereich verlassen", f = "warn"): H && H.kind === "mass" ? c = "gehalten": o && o.converged === !1 ? (c = "Newton nicht konvergiert", f = "warn"): g.running ? zustand.Ee.throttled || zustand.v.lag > e.h ? (c = "gedrosselt", f = "warn"): c = "l\xE4uft": c = "pausiert",
      h.dataset.tone = f,
      h.querySelector("span").textContent = c;
    let d = F("chip-balance"), u, m;
    Number.isFinite(t) ? t < 1e-6 ? (u = "ok", m = "< 10\u207B\u2076 \xB7 gut"): t < .001 ? (u = "warn", m = "< 10\u207B\xB3 \xB7 m\xE4\xDFig"): (u = "crit", m = "\u2265 10\u207B\xB3 \xB7 schlecht"): (u = "accent", m = "\u2013"),
      d.dataset.tone = u,
      un(d.querySelector("span"), `\u03B5<sub>E</sub> ${m}`);
    let p = F("chip-exact"), x = zustand.v.exactFrom !== null;
    p.querySelector("span").textContent = x ? "exakte L\xF6sung vorhanden": g.exc === "sensor" ? "keine exakte L\xF6sung (Sensor)": g.handBase ? "keine exakte L\xF6sung (Hand am Boden)": "keine exakte L\xF6sung",
      p.dataset.tone = "accent";
    let b = F("chip-base-held"), y = g.handBase && !(H && H.kind === "base");
    if (b.hidden = !y, F("btn-base-reset").hidden = !g.handBase, y) {
      let w = le.length ? le.u(zustand.v.t): 0, T = ge("m", Math.abs(w) || .001);
      b.querySelector("span").textContent = `Boden gehalten bei u = ${A(w / T.factor, 3)} ${T.unit}`
    }
    let M = F("div-note");
    if (l) {
      let w = Ai(l);
      M.hidden = !1, M.dataset.tone = l === "range" ? "warn": "crit", Ot(M, w)
    } else M.hidden = !0;
    xi(), un(F("e-note"), `\u03B5<sub>E</sub> = ${Number.isFinite(t) ? A(t, 2): "\u2013"}`)
  }

export {Ht, Si, oe};
