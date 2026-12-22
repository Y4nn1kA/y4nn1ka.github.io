// Farben aus den CSS-Variablen und Zeichenhilfen für Diagramme.
import {Ke, P, js} from "./format.js";

function Us() {
    return {
      grid: P("--chart-grid"),
      gridMinor: P("--chart-grid-minor"),
      axis: P("--chart-axis"),
      muted: P("--ink-3"),
      ink: P("--ink-1"),
      ink2: P("--ink-2"),
      surface: P("--surface"),
      bracket: P("--bracket"),
      crosshair: P("--crosshair"),
      fontMono: P("--font-data"),
      fontUi: P("--font-ui")
    }
  }
function Zn(n, e, t, s, i) {
    let a = 1 / 0, r = -1 / 0;
    for (let h of n) {
      if (h.ignoreForDomain) continue;
      let c = h[e];
      if (c) for (let f = 0; f < c.length; f++) {
        let o = c[f];
        !Number.isFinite(o) || t === "log" && o <= 0 || (o < a && (a = o), o > r && (r = o))
      }
    }
    if (!Number.isFinite(a)) return [0, 1];
    if (i && (a = Math.min(a, 0), r = Math.max(r, 0)), t === "log") return [a / (1 + s * 3), r * (1 + s * 3)];
    let l = r - a || Math.abs(r) || 1;
    return [a - l * s, r + l * s]
  }
function Ks(n, e) {
    let t = 0, s = n.length - 1;
    if (s < 0) return -1;
    if (n[0] > n[s]) {
      let i = 0;
      for (let a = 1; a < n.length; a++) Math.abs(n[a] - e) < Math.abs(n[i] - e) && (i = a);
      return i
    }
    for (; s - t > 1; ) {
      let i = t + s >> 1;
      n[i] < e ? t = i: s = i
    }
    return Math.abs(n[t] - e) <= Math.abs(n[s] - e) ? t: s
  }
function Qn(n, e) {
    let{major: t, minor: s} = js(...n.domain), i = t, a = s;
    if (t.length <= 2) {
      let h = s.filter(c => {
        let f = Math.round(c / 10 ** Math.floor(Math.log10(c) + 1e-9));
        return f === 2 || f === 5
      });
      t.length + h.length <= Math.max(e, 4) && (i = [...t, ...h].sort((c, f) => c - f), a = s.filter(c => !h.includes(c)))
    }
    let r = n.prefix.factor, l = i.some(h => Math.abs(h / r) < .001 || Math.abs(h / r) >= 1e5);
    return {values: i, minor: a, labels: i.map(h => l ? Xs(h / r): Ke(h / r, h / r))}
  }
function Xs(n) {
    let e = Math.floor(Math.log10(Math.abs(n)) + 1e-9);
    return `${(n / 10 ** e).toFixed(1).replace(/\.0$/, "").replace(".", ",")}e${e}`.replace("-", "\u2212")
  }
function Yn(n) {
    let[e, t] = n.domain, s = n.spec.ticks.filter(a => a >= e - 1e-9 && a <= t + 1e-9), i = s.length > 1 ? s[1] - s[0]: 1;
    return {values: s, minor: [], labels: s.map(a => Ke(a / n.prefix.factor, i / n.prefix.factor))}
  }
var Ge = n => Math.max(-1e4, Math.min(1e4, n));
function pt(n, e, t) {
    n.beginPath(), n.moveTo(e.l, t), n.lineTo(e.r, t), n.stroke()
  }
function gt(n, e, t) {
    n.beginPath(), n.moveTo(t, e.t), n.lineTo(t, e.b), n.stroke()
  }
function Gs(n, e, t) {
    n.strokeStyle = t, n.lineWidth = 1.5, n.beginPath();
    for (let[i, a, r, l]of[[e.l, e.t, 1, 1], [e.r, e.t, -1, 1], [e.l, e.b, 1, -1], [e.r, e.b, -1, -1]]) n.moveTo(i + r * 9, a), n.lineTo(i, a), n.lineTo(i, a + l * 9);
    n.stroke()
  }

export {Ge, Gs, Ks, Qn, Us, Yn, Zn, gt, pt};
