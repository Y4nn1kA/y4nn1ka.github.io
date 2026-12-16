// Animationsschleife und Start der Seite.
import {zustand} from "../zustand.js";
import {pe} from "../kern/schwinger.js";
import {ft} from "../kern/engine.js";
import {Rt, dn, g, le, os} from "./einstellungen.js";
import {$t, I, gi, gn, hs, us, zt} from "./bedienung.js";
import {Bt, Mn, Te, ds, ps} from "./labor.js";
import {Ms} from "./diagramme-weitere.js";
import {Ht, oe} from "./pruefstand.js";
import {Ct, Ni, Pt, _n, kn, nt, tt, ve, vn, we, wn, xe} from "./diagramme-aufbau.js";
import {Fn, H, We} from "./hand.js";
import {leisteEinrichten} from "./leiste.js";

var is = performance.now();
var as = 0;
zustand.Q = !0;

// Die Animation gibt die verstrichene Zeit vor. Die Simulation rechnet sie in Schritten der eingestellten Größe h ab.
function ws(n) {
    let e = Math.min(.05, (n - is) / 1e3);
    if (is = n,
      oe.frames++,
      n - oe.t0 >= 1e3 && (oe.fps = oe.frames * 1e3 / (n - oe.t0), oe.frames = 0, oe.t0 = n),
      g.running && !(H && H.kind === "mass")) {
      let t = e * g.speed;
      H && H.kind === "base" && le.push(zustand.v.targetTime + t, H.u), zustand.Ee = zustand.v.advance(t), zustand.Q = !0
    }
    zustand.Q && (Fn(), zustand.Q = !1), n - as > 100 && (Ht(), Bt(), as = n), requestAnimationFrame(ws)
  }
function rs(n) {
    let e = zustand.v.stepInfo.h, t = n;
    for (; t > 1e-12; ) {
      let s = Math.min(t, Math.max(e * 5e3, .05)), i = zustand.v.advance(s);
      if (zustand.Ee = i, t -= s, zustand.v.stepInfo.diverged) break;
      if (i.throttled) for (; zustand.v.advance(0).throttled; );
    }
    zustand.Q = !0, Fn(), Ht(), Bt()
  }
async function Ii() {
    try{
      await document.fonts.ready
    }catch{}
    gn(),
      zustand.v = new ft({model: dn(), stepper: Rt(), stepsPerPeriod: 200, maxSubsteps: 2e4, sampleEvery: 2, window: zustand.Y.Tw}),
      gi(),
      Ni(),
      (() => { try { leisteEinrichten(); } catch (e) { console.error("Leiste:", e); } })(),
      $t(g.running),
      Te(!0),
      We(),
      clearTimeout(zustand.ln),
      Ms(),
      g.running || rs(zustand.Y.Tw * .6),
      oe.t0 = performance.now(),
      requestAnimationFrame(ws),
      window.__sw = {
      get engine() {
        return zustand.v
      },
      state: g,
      scale: I,
      view: xe,
      fb: Ct,
      sampler: le,
      SCHEMES: pe,
      PRESETS: os,
      advance: rs,
      restart: We,
      setScheme: ds,
      setExcitation: zt,
      applyPreset: hs,
      setRunning: $t,
      stepOnce: us,
      labSystemStability: Mn,
      measurementContext: ps,
      get charts() {
        return {time: tt, phase: we, energy: Pt, poles: vn, stab: kn, conv: _n, cases: wn, amp: ve, phs: nt}
      },
      get drag() {
        return H
      },
      get lastAdvance() {
        return zustand.Ee
      },
      get perf() {
        return oe
      }
    }
  }
Ii();

