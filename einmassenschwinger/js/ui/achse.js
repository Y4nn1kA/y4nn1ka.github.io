// Achse eines Diagramms: Wertebereich, Abbildung, Vorsatz der Einheit.
import {ge} from "./format.js";

// Achsen, Kurven, Legenden und Mauszeiger für die Diagramme.
var bt = class{
    constructor(e) {
      this.spec = {scale: "lin", ...e},
        this.domain = this.spec.scale === "log" ? [.1, 10]: [0, 1],
        this.prefix = {factor: 1, unit: e.unit}
    }
    set(e) {
      let[t, s] = e;
      if (this.spec.scale === "log") t = Math.max(t, 1e-12), s = Math.max(s, t * 1.0001); else if (!(s > t)) {
        let a = Number.isFinite(t) ? t: 0, r = Math.abs(a) > 0 ? Math.abs(a) * .5: 1;
        t = a - r, s = a + r
      }
      this.domain = [t, s];
      let i = Math.max(Math.abs(t), Math.abs(s));
      this.prefix = this.spec.prefix === !1 ? {factor: 1, unit: this.spec.unit}: ge(this.spec.unit, i)
    }
    map(e, t, s) {
      let[i, a] = this.domain, r = this.spec.scale === "log" ? (Math.log10(e) - Math.log10(i)) / (Math.log10(a) - Math.log10(i)): (e - i) / (a - i);
      return t + r * (s - t)
    }
    invert(e, t, s) {
      let[i, a] = this.domain, r = (e - t) / (s - t);
      return this.spec.scale === "log" ? 10 ** (Math.log10(i) + r * (Math.log10(a) - Math.log10(i))): i + r * (a - i)
    }
    label() {
      let e = this.prefix.unit;
      return e ? `${this.spec.label} in ${e}`: this.spec.label
    }
  };

export {bt};
