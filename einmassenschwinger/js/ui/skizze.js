// Systemskizze: Feder, Dämpfer, Masse, Boden und Kraftpfeil.
import {P} from "./format.js";
import {Mt, ti, yt} from "./kraeftebilanz.js";

var Zs = .55;
var xt = 6;
var Qs = new Set(["mass", "spring", "damper", "force", "base"]);
var wt = class{
    constructor(e) {
      this.canvas = e,
        this.ctx = e.getContext("2d"),
        this.C = {
        accent: P("--accent"),
        spring: P("--accent"),
        damper: P("--series-5"),
        mass: P("--series-2"),
        force: P("--series-3"),
        base: P("--series-4"),
        frame: P("--series-5"),
        ink: P("--ink-1"),
        ink2: P("--ink-2"),
        muted: P("--ink-3"),
        line: P("--line-strong"),
        grid: P("--chart-grid"),
        surface: P("--surface"),
        fontData: P("--font-data"),
        fontUi: P("--font-ui")
      },
        this._layout = null,
        new ResizeObserver(() => this.resize()).observe(e.parentElement),
        this.resize()
    }
    resize() {
      let e = this.canvas.parentElement.getBoundingClientRect(), t = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(10, e.width),
        this.h = Math.max(10, e.height),
        this.canvas.width = Math.round(this.w * t),
        this.canvas.height = Math.round(this.h * t),
        this.canvas.style.width = `${this.w}px`,
        this.canvas.style.height = `${this.h}px`,
        this.ctx.setTransform(t, 0, 0, t, 0, 0),
        this.last && this.draw(this.last)
    }
    get layout() {
      return this._layout
    }
    hitTest(e, t) {
      let s = this._layout;
      if (!s) return null;
      let i = s.massRect;
      return e >= s.wallX - 12 && e <= s.wallX + 6 && t >= s.wallTop && t <= s.groundY ? "base": t >= i.y - xt && t <= i.y + i.h || e >= i.x - xt && e <= i.x + i.w + xt && t > i.y + i.h && t <= i.y + i.h + xt ? "mass": t >= s.groundY - 6 && t <= s.groundY + 22 ? "base": null
    }
    toWorld(e) {
      let t = this._layout;
      return !t || !(t.scale > 0) ? 0: (e - t.restX) / t.scale
    }
    draw(e) {
      this.last = e;
      let{ctx: t, C: s, w: i, h: a} = this,
        r = Number.isFinite(e.x) ? e.x: 0,
        l = Number.isFinite(e.u) ? e.u: 0,
        h = Qs.has(e.highlight) ? e.highlight: null,
        c = e.dragging === "mass" || e.dragging === "base" ? e.dragging: null,
        f = !!e.relative;
      t.clearRect(0, 0, i, a);
      let o = Math.round(a * .7),
        d = Math.round(Math.max(24, i * .07)),
        u = Math.max(56, Math.min(112, i * .2)),
        m = Math.max(46, Math.min(96, a * .4)),
        p = Math.round(d + (i - d) * .48),
        x = (i - d) * .2,
        b = e.xMax > 0 ? x / e.xMax: 0,
        y = yt(l * b, -(d - 12), .75 * x),
        M = yt((r - l) * b, -1.25 * x, 1.25 * x),
        w = d + y,
        T = p + y,
        q = T + M,
        _ = q - u / 2,
        S = o - m - 8,
        $ = S - 26;
      this._layout = {restX: p, scale: b, groundY: o, massRect: {x: _, y: S, w: u, h: m}, wallX: w, wallTop: $, baseOffset: y, massCenterX: q};
      let k = D => h && h !== D ? Zs: 1, z = D => h === D, L = o + 26;
      t.strokeStyle = s.grid,
        t.lineWidth = 1,
        t.beginPath(),
        t.moveTo(p - x * 1.3, L + .5),
        t.lineTo(p + x * 1.3, L + .5),
        t.stroke(),
        t.font = `10px ${s.fontData}`,
        t.fillStyle = s.muted,
        t.textAlign = "center",
        t.textBaseline = "top";
      for (let D of[-1, -.5, 0, .5, 1]) {
        let X = Math.round(p + D * x) + .5;
        t.strokeStyle = D === 0 ? s.line: s.grid,
          t.beginPath(),
          t.moveTo(X, L - (D === 0 ? 6: 4)),
          t.lineTo(X, L + (D === 0 ? 6: 4)),
          t.stroke(),
          D !== .5 && D !== -.5 && e.xMax > 0 && t.fillText(ti(D * e.xMax), X, L + 9)
      }
      let R = yt(q, p - x * 1.3, p + x * 1.3);
      t.fillStyle = s.accent,
        t.beginPath(),
        t.moveTo(R, L - 1),
        t.lineTo(R - 5, L - 8),
        t.lineTo(R + 5, L - 8),
        t.closePath(),
        t.fill(),
        t.save(),
        t.setLineDash([3, 4]),
        t.lineWidth = 1,
        t.strokeStyle = s.line,
        t.globalAlpha = .45,
        t.beginPath(),
        t.moveTo(p + .5, $ + 4),
        t.lineTo(p + .5, o),
        t.stroke(),
        t.globalAlpha = 1,
        t.beginPath(),
        t.moveTo(Math.round(T) + .5, $ + 4),
        t.lineTo(Math.round(T) + .5, o),
        t.stroke(),
        t.setLineDash([]),
        t.fillStyle = s.muted,
        t.font = `11px ${s.fontUi}`,
        t.textAlign = "center",
        t.textBaseline = "bottom",
        t.fillText("Ruhelage", T, $ + 1),
        t.restore();
      let C = z("base") || c === "base";
      t.save();
      let W = new Path2D;
      W.moveTo(w, $),
        W.lineTo(w, o),
        W.lineTo(i - 10, o),
        C && (t.strokeStyle = s.accent, t.lineWidth = 7, t.globalAlpha = .28 * k("base"), t.stroke(W)),
        t.globalAlpha = k("base"),
        t.strokeStyle = C ? s.accent: s.line,
        t.lineWidth = C ? 2: 1.5,
        t.stroke(W);
      let V = new Path2D;
      for (let D = $ + 4; D < o; D += 9) V.moveTo(w, D), V.lineTo(w - 8, D + 8);
      for (let D = w + 6; D < i - 10; D += 9) V.moveTo(D, o), V.lineTo(D - 8, o + 8);
      if (t.lineWidth = 1,
        f ? (t.strokeStyle = s.frame, t.globalAlpha = .6 * k("base")): C ? (t.strokeStyle = s.accent, t.globalAlpha = .5 * k("base")): t.strokeStyle = s.grid,
        t.stroke(V),
        t.restore(),
        e.baseActive && !f) {
        let D = `u = ${Mt(l, "m")}`;
        t.save(), t.font = `12px ${s.fontData}`;
        let X = t.measureText(D).width, J = Math.max(4, w - 4), te = $ - 6;
        t.fillStyle = s.surface,
          t.globalAlpha = .85 * k("base"),
          t.fillRect(J - 3, te - 13, X + 6, 14),
          t.globalAlpha = k("base"),
          t.fillStyle = C ? s.accent: s.base,
          t.textAlign = "left",
          t.textBaseline = "bottom",
          t.fillText(D, J, te),
          t.restore()
      }
      let j = S + m * .3,
        ee = S + m * .72,
        O = e.forceMax > 0 ? Math.min(1, Math.abs(e.springForce) / e.forceMax): 0,
        E = e.forceMax > 0 ? Math.min(1, Math.abs(e.damperForce) / e.forceMax): 0;
      Ys(t, w, _, j, Math.max(7, m * .13), s.spring, (.45 + .55 * O) * k("spring"), z("spring")),
        Js(t, w, _, T - u / 2, ee, Math.max(7, m * .12), s.damper, (.45 + .55 * E) * k("damper"), z("damper")),
        t.save(),
        t.globalAlpha = k("mass"),
        t.strokeStyle = s.line,
        t.lineWidth = 1.25;
      for (let D of[.25, .75]) t.beginPath(), t.arc(_ + u * D, o - 4, 4, 0, Math.PI * 2), t.stroke();
      t.globalAlpha = 1,
        t.fillStyle = s.surface,
        t.fillRect(_, S, u, m),
        t.globalAlpha = (z("mass") ? .3: .18) * k("mass"),
        t.fillStyle = s.mass,
        t.fillRect(_, S, u, m),
        z("mass") && (t.globalAlpha = .3, t.strokeStyle = s.mass, t.lineWidth = 8, t.strokeRect(_ + .5, S + .5, u - 1, m - 1)),
        t.globalAlpha = k("mass"),
        t.strokeStyle = s.mass,
        t.lineWidth = z("mass") ? 2: 1.5,
        t.strokeRect(_ + .5, S + .5, u - 1, m - 1),
        t.fillStyle = s.ink,
        t.font = `italic 600 ${Math.round(m * .3)}px ${s.fontUi}`,
        t.textAlign = "center",
        t.textBaseline = "middle",
        t.fillText("m", q, S + m / 2),
        t.font = `12px ${s.fontData}`,
        t.textBaseline = "bottom";
      let B = f ? `z = x \u2212 u = ${Mt(r - l, "m")}`: `x = ${Mt(r, "m")}`, K = t.measureText(B).width;
      if (t.fillStyle = s.surface,
        t.globalAlpha = .85 * k("mass"),
        t.fillRect(q - K / 2 - 3, S - 21, K + 6, 13),
        t.globalAlpha = k("mass"),
        t.fillStyle = s.accent,
        t.fillText(B, q, S - 9),
        t.restore(),
        c === "mass") {
        let J = new Path2D;
        for (let[te, G, Se, Fe]of[[_ - 5, S - 5, 1, 1], [_ + u + 5, S - 5, -1, 1], [_ - 5, S + m + 5, 1, -1], [_ + u + 5, S + m + 5, -1, -1]]) J.moveTo(te + Se * 8, G), J.lineTo(te, G), J.lineTo(te, G + Fe * 8);
        t.save(),
          t.strokeStyle = s.accent,
          t.lineCap = "square",
          t.globalAlpha = .35,
          t.lineWidth = 5,
          t.stroke(J),
          t.globalAlpha = 1,
          t.lineWidth = 1.5,
          t.stroke(J),
          t.restore()
      }
      if (e.Fhat > 0) {
        let D = _ + u + 6,
          X = Math.max(0, i - 4 - D),
          J = yt(e.F / e.Fhat, -1, 1) * Math.min(64, i * .14),
          te = Math.sign(J) * Math.min(Math.abs(J), X),
          G = S + m / 2,
          Se = te >= 0 ? D: D - te;
        t.save(),
          t.globalAlpha = k("force"),
          ei(t, Se, G, te, s.force, z("force")),
          t.font = `12px ${s.fontData}`,
          t.fillStyle = s.force,
          t.textAlign = "left",
          t.textBaseline = "bottom",
          t.fillText("F(t)", D, G - 9),
          t.textBaseline = "top",
          t.fillText(Mt(e.F, "N"), D, G + 9),
          t.restore()
      }
      if (f) {
        let D = "Rahmen bewegt sich (Sensor)";
        t.save(), t.font = `10px ${s.fontUi}`;
        let X = t.measureText(D).width;
        t.fillStyle = s.surface,
          t.globalAlpha = .9,
          t.fillRect(i - 10 - X - 4, o + 2, X + 8, 12),
          t.globalAlpha = 1,
          t.fillStyle = s.frame,
          t.textAlign = "right",
          t.textBaseline = "top",
          t.fillText(D, i - 10, o + 3),
          t.restore()
      }
    }
  };
function Ys(n, e, t, s, i, a, r, l) {
    let f = t - e - 24;
    n.save(), n.lineJoin = "round";
    let o = new Path2D;
    o.moveTo(e, s), o.lineTo(e + 12, s);
    for (let d = 0; d < 18; d++) o.lineTo(e + 12 + f * (d + .5) / 18, s + (d % 2 ? i: -i));
    o.lineTo(t - 12, s),
      o.lineTo(t, s),
      n.strokeStyle = a,
      l ? (n.globalAlpha = .5, n.lineWidth = 10, n.stroke(o), n.globalAlpha = 1, n.lineWidth = 2): (n.globalAlpha = r * .22, n.lineWidth = 5, n.stroke(o), n.globalAlpha = r, n.lineWidth = 1.6),
      n.stroke(o),
      n.restore()
  }
function Js(n, e, t, s, i, a, r, l, h) {
    let c = s - e, f = e + c * .22, o = e + c * .72, d = c * .36, u = Math.max(f + 4, Math.min(o - 4, t - d));
    n.save(), n.strokeStyle = r;
    let m = new Path2D;
    m.moveTo(e, i),
      m.lineTo(f, i),
      m.moveTo(o, i - a),
      m.lineTo(f, i - a),
      m.lineTo(f, i + a),
      m.lineTo(o, i + a),
      m.moveTo(u, i - a + 3),
      m.lineTo(u, i + a - 3),
      m.moveTo(u, i),
      m.lineTo(t, i),
      h ? (n.globalAlpha = .5, n.lineWidth = 10, n.stroke(m), n.globalAlpha = 1, n.lineWidth = 2): (n.globalAlpha = l * .22, n.lineWidth = 5, n.stroke(m), n.globalAlpha = l, n.lineWidth = 1.6),
      n.stroke(m),
      n.restore()
  }
function ei(n, e, t, s, i, a) {
    if (Math.abs(s) < 2) return ;
    let r = Math.sign(s), l = e + s;
    n.save(), n.strokeStyle = i, n.fillStyle = i;
    let h = new Path2D;
    h.moveTo(e, t), h.lineTo(l - r * 7, t);
    let c = new Path2D;
    if (c.moveTo(l, t), c.lineTo(l - r * 9, t - 5), c.lineTo(l - r * 9, t + 5), c.closePath(), a) {
      let f = n.globalAlpha;
      n.globalAlpha = f * .35, n.lineWidth = 8, n.lineCap = "round", n.stroke(h), n.lineJoin = "round", n.stroke(c), n.globalAlpha = f
    }
    n.lineWidth = a ? 2.5: 2, n.lineCap = "butt", n.stroke(h), n.fill(c), n.restore()
  }

export {wt};
