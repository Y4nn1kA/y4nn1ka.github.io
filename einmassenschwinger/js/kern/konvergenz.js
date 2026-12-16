// Konvergenzordnung: Fehler über der Schrittweite.
import {Ae, ks} from "./schwinger.js";
import {Gt} from "./integratoren.js";
import {Cn} from "./stabilitaet.js";

// Alle Schrittweiten bis zur gleichen Endzeit rechnen. Der Fehler √(Δx² + (Δv/ω₀)²) hat die Einheit Meter.
// Bei Ordnung p sinkt er für halbes h ungefähr um den Faktor 2ᵖ. Die Steigung im doppelt logarithmischen Diagramm schätzt p.
function On(n, e, {mass: t, stiffness: s, damping: i}, a, r, l, h) {
    let c = {mass: t, stiffness: s, damping: i},
      f = Math.sqrt(s / t),
      o = ks / f,
      d = Cn(c),
      u = Gt(n, e),
      m = h.map(b => {
      let y = Math.max(1, Math.round(l / b)), M = l * o / y, w = {t: 0, q: a, v: r, a: d.accel(0, a, r), w: new Float64Array(2)};
      for (let _ = 0; _ < y; _++) w = u.step(w, M, d);
      let T = Ae(c, a, r, w.t), q = Math.hypot(w.q - T.x, (w.v - T.v) / f);
      return {hOverT: M / o, h: M, error: q}
    }),
      p = m.filter(b => Number.isFinite(b.error) && b.error > 0),
      x = null;
    if (p.length >= 2) {
      let b = p.map(_ => Math.log(_.h)),
        y = p.map(_ => Math.log(_.error)),
        M = b.reduce((_, S) => _ + S, 0) / b.length,
        w = y.reduce((_, S) => _ + S, 0) / y.length,
        T = 0,
        q = 0;
      for (let _ = 0; _ < b.length; _++) T += (b[_] - M) * (y[_] - w), q += (b[_] - M) * (b[_] - M);
      x = q > 0 ? T / q: null
    }
    return {points: m, order: x}
  }

export {On};
