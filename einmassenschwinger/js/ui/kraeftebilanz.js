// Kräftebilanz: Terme der Bewegungsgleichung als Zahlen und Balken.
import {A, P} from "./format.js";
import {li} from "./regler.js";

var yt = (n, e, t) => Math.max(e, Math.min(t, n));
function Mt(n, e) {
    let t = Math.abs(n);
    return e === "m" && t < 1 && t >= .001 ? `${A(n * 1e3, 3)} mm`: e === "m" && t < .001 && t > 0 ? `${A(n * 1e6, 3)} \xB5m`: `${A(n, 3)} ${e}`
  }
function ti(n) {
    let e = Math.abs(n);
    return e === 0 ? "0": e < .001 ? `${A(n * 1e6, 2)} \xB5m`: e < 1 ? `${A(n * 1e3, 2)} mm`: `${A(n, 2)} m`
  }
var be = [
    {
      id: "inertia",
      label: "Tr\xE4gheit",
      sym: "m\xB7\u1E8D",
      symBase: "m\xB7\u1E8D",
      symRel: "m\xB7z\u0308",
      title: "Tr\xE4gheitskraft m\xB7\u1E8D"
    },
    {
      id: "damping",
      label: "D\xE4mpfung",
      sym: "d\xB7\u1E8B",
      symBase: "d\xB7\u1E8B",
      symRel: "d\xB7\u017C",
      title: "D\xE4mpferkraft d\xB7\u1E8B (bei Fu\xDFpunkterregung in der Lehrbuchform; physikalisch wirkt d\xB7(\u1E8B\u2212u\u0307))"
    },
    {
      id: "spring",
      label: "Feder",
      sym: "c\xB7x",
      symBase: "c\xB7x",
      symRel: "c\xB7z",
      title: "Federkraft c\xB7x (bei Fu\xDFpunkterregung in der Lehrbuchform; physikalisch wirkt c\xB7(x\u2212u))"
    },
    {
      id: "excitation",
      label: "Erregung",
      sym: "F(t)",
      symBase: "c\xB7u + d\xB7u\u0307",
      symRel: "\u2212m\xB7\xFC",
      title: "Erregung: Kraft F(t) bzw. Fu\xDFpunktanteil c\xB7u + d\xB7u\u0307 (rechte Seite)"
    }
  ];
var ts = {inertia: "mass", damping: "damper", spring: "spring", excitation: "force"};
var Pe = 8;
var qe = 4;
var Jn = 5;
function ni({base: n = !1, relative: e = !1, withForce: t = !1} = {}) {
    return e ? "m\xB7\xFC": n ? t ? "\u2212(F + c\xB7u + d\xB7u\u0307)": "\u2212(c\xB7u + d\xB7u\u0307)": "\u2212F(t)"
  }
function si({base: n, relative: e, withForce: t}) {
    return e ? "\u2212m\xB7\xFC": n ? t ? "F(t) + c\xB7u + d\xB7u\u0307": "c\xB7u + d\xB7u\u0307": "F(t)"
  }
var Ze = [[1e3, "k"], [1, ""], [.001, "m"], [1e-6, "\xB5"]];
var Qe = [950, .95, 95e-5];
function nn(n) {
    return n >= Qe[0] ? Ze[0]: n >= Qe[1] ? Ze[1]: n >= Qe[2] ? Ze[2]: Ze[3]
  }
function ii(n, e) {
    let t = nn(n);
    if (!e || t[0] >= e[0]) return t;
    let s = Ze.findIndex(a => a[0] === e[0]), i = s < Qe.length ? Qe[s]: 0;
    return n >= i / 1.25 ? e: t
  }
var ai = "\u2212";
function ri(n, e = 0, t = null) {
    if (n == null || Number.isNaN(n)) return "\u2013";
    if (!Number.isFinite(n)) return `${A(n)} N`;
    let s = Math.abs(n), i = Math.max(e > 0 ? e * 1e-6: 0, 1e-12);
    if (s < i && !(e > 0)) return "0 N";
    let[a, r] = t || nn(e > 0 ? e: s);
    return s < i ? `0 ${r}N`: `${A(n / a, 3)} ${r}N`
  }
function es(n, e = 0, t = null) {
    if (n == null || Number.isNaN(n)) return "\u2013";
    if (!Number.isFinite(n)) return `${A(n)} N`;
    let s = e > 0 ? e: Math.abs(n);
    if (!(s > 0)) return "0,000 N";
    let[i, a] = t || nn(s), r = s / i, l = r < 9.5 ? 3: r < 95 ? 2: 1, h = (n / i).toFixed(l);
    return Number(h) === 0 && (h = 0 .toFixed(l)), `${h.replace(".", ",").replace("-", ai)} ${a}N`
  }
var vt = class{
    constructor(e, {onHighlight: t} = {}) {
      this.host = e,
        this.onHighlight = typeof t == "function" ? t: null,
        this.mode = {base: !1, relative: !1, withForce: !1},
        this.active = null,
        this.values = {inertia: 0, damping: 0, spring: 0, excitation: 0},
        this.sum = 0,
        this.scale = 0,
        this.prefix = null,
        this.C = {
        inertia: P("--series-2"),
        damping: P("--series-5"),
        spring: P("--accent"),
        excitation: P("--series-3"),
        sum: P("--ink-3"),
        axis: P("--chart-axis"),
        ink: P("--ink-1"),
        ink2: P("--ink-2"),
        muted: P("--ink-3"),
        fontData: P("--font-data"),
        fontUi: P("--font-ui")
      },
        e.classList.add("force-balance"),
        this.formula = Re("div", "formula"),
        this.formula.setAttribute("role", "group"),
        this.termEls = {},
        this.symEls = {},
        this.valEls = {},
        be.forEach((s, i) => {
        if (i > 0) {
          let h = Re("span", "op");
          h.textContent = s.id === "excitation" ? "=": "+", h.setAttribute("aria-hidden", "true"), this.formula.append(h)
        }
        let a = Re("span", "term");
        a.dataset.term = s.id, a.title = s.title, a.tabIndex = 0;
        let r = Re("span", "term-sym");
        r.textContent = s.sym;
        let l = Re("span", "term-val");
        l.textContent = "\u2013",
          a.append(r, l),
          a.addEventListener("pointerenter", () => this._setActive(s.id, !0)),
          a.addEventListener("pointerleave", () => {
          document.activeElement !== a && this._setActive(null, !0)
        }),
          a.addEventListener("focus", () => this._setActive(s.id, !0)),
          a.addEventListener("blur", () => this._setActive(null, !0)),
          this.formula.append(a),
          this.termEls[s.id] = a,
          this.symEls[s.id] = r,
          this.valEls[s.id] = l
      }),
        this._labelFormula(),
        this.bars = Re("div", "force-bars"),
        this.canvas = document.createElement("canvas"),
        this.canvas.setAttribute("role", "img"),
        this.canvas.setAttribute("aria-label", "Kr\xE4ftebilanz: Tr\xE4gheit, D\xE4mpfung, Feder, Erregung (als \u2212F) und Summe als Balken um die Nulllinie"),
        this.bars.append(this.canvas),
        this.ctx = this.canvas.getContext("2d"),
        this.canvas.addEventListener("pointermove", s => this._hoverBar(s)),
        this.canvas.addEventListener("pointerleave", () => this._setActive(null, !0)),
        e.append(this.formula, this.bars),
        this.w = 0,
        this.h = 0,
        new ResizeObserver(() => this.resize()).observe(this.bars),
        this.resize()
    }
    resize() {
      let e = this.bars.getBoundingClientRect(), t = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(10, e.width),
        this.h = Math.max(10, e.height),
        this.canvas.width = Math.round(this.w * t),
        this.canvas.height = Math.round(this.h * t),
        this.canvas.style.width = `${this.w}px`,
        this.canvas.style.height = `${this.h}px`,
        this.ctx.setTransform(t, 0, 0, t, 0, 0),
        this.render()
    }
    update({inertia: e = 0, damping: t = 0, spring: s = 0, excitation: i = 0, scale: a = 0, base: r = !1, relative: l = !1, withForce: h = !1} = {}) {
      let c = this.mode;
      if (r !== c.base || l !== c.relative || h !== c.withForce) {
        this.mode = {base: r, relative: l, withForce: h};
        for (let f of be) this.symEls[f.id].textContent = this._sym(f);
        this._labelFormula()
      }
      this.values = {inertia: e, damping: t, spring: s, excitation: i},
        this.sum = e + t + s - i,
        this.scale = Number.isFinite(a) && a > 0 ? a: 0,
        this.prefix = this.scale > 0 ? ii(this.scale, this.prefix): null;
      for (let f of be) oi(this.valEls[f.id], es(this.values[f.id], this.scale, this.prefix));
      this.render()
    }
    setActive(e) {
      this._setActive(be.some(t => t.id === e) ? e: null, !1)
    }
    get base() {
      return this.mode.base
    }
    get relative() {
      return this.mode.relative
    }
    _sym(e) {
      let t = this.mode;
      return e.id === "excitation" ? si(t): t.relative ? e.symRel: t.base ? e.symBase: e.sym
    }
    _labelFormula() {
      let e = be.map((t, s) => (s === 0 ? "": t.id === "excitation" ? " = ": " + ") + this._sym(t)).join("");
      this.formula.setAttribute("aria-label", `Bewegungsgleichung ${e} mit aktuellen Werten`)
    }
    _setActive(e, t) {
      e !== this.active && (this.active && this.termEls[this.active].classList.remove("is-active"),
        this.active = e,
        e && this.termEls[e].classList.add("is-active"),
        this.render(),
        t && this.onHighlight && this.onHighlight(e))
    }
    _hoverBar(e) {
      let t = this.canvas.getBoundingClientRect(), s = e.clientY - t.top, i = (this.h - 2 * qe) / Jn, a = Math.floor((s - qe) / i);
      this._setActive(a >= 0 && a < be.length ? be[a].id: null, !0)
    }
    render() {
      let{ctx: e, C: t, w: s, h: i} = this;
      if (!s) return ;
      e.clearRect(0, 0, s, i);
      let a = this.values,
        r = [
        ...be.map(m => ({id: m.id, label: m.id === "excitation" ? ni(this.mode): m.label, color: t[m.id], bar: m.id === "excitation" ? -a.excitation: a[m.id]})),
        {id: "sum", label: "Summe (Kontrolle)", color: t.sum, bar: this.sum}
      ];
      for (let m of r) m.text = m.id === "sum" ? ri(m.bar, this.scale, this.prefix): es(m.bar, this.scale, this.prefix);
      e.font = `11px ${t.fontUi}`;
      let l = Math.ceil(Math.max(...r.map(m => e.measureText(m.label).width))) + 10;
      e.font = `11px ${t.fontData}`;
      let h = Math.ceil(Math.max(e.measureText("\u2212123,456 mN").width, ...r.map(m => e.measureText(m.text).width))) + 10,
        c = l,
        f = Math.max(c + 20, s - h),
        o = Math.round((c + f) / 2) + .5,
        d = Math.max(0, (f - c) / 2 - 6),
        u = (i - 2 * qe) / Jn;
      e.strokeStyle = t.axis,
        e.lineWidth = 1,
        e.beginPath(),
        e.moveTo(o, qe - 2),
        e.lineTo(o, i - qe + 2),
        e.stroke(),
        e.textBaseline = "middle",
        r.forEach((m, p) => {
        let x = qe + u * (p + .5), b = this.active === m.id;
        if (b && (e.globalAlpha = .12, e.fillStyle = m.color, e.fillRect(0, x - u / 2, s, u), e.globalAlpha = 1), this.scale > 0) {
          let y = li(m.bar / this.scale, -1, 1) * d, M = Math.abs(y);
          if (e.fillStyle = m.color, M >= 1) {
            let w = y >= 0 ? o: o - M;
            m.id !== "sum" && (e.globalAlpha = b ? .35: .16, e.fillRect(y >= 0 ? w: w - 2, x - Pe / 2 - 2, M + 2, Pe + 4)),
              e.globalAlpha = b ? 1: .88,
              e.fillRect(w, x - Pe / 2, M, Pe)
          } else e.globalAlpha = .9, e.fillRect(o - 1.5, x - Pe / 2, 3, Pe);
          e.globalAlpha = 1
        }
        e.textAlign = "left",
          e.font = `11px ${t.fontUi}`,
          e.fillStyle = b ? t.ink: t.ink2,
          e.fillText(m.label, 2, x),
          e.textAlign = "right",
          e.font = `11px ${t.fontData}`,
          e.fillStyle = m.id === "sum" ? t.muted: t.ink,
          e.fillText(m.text, s - 2, x)
      })
    }
  };
function Re(n, e) {
    let t = document.createElement(n);
    return t.className = e, t
  }
function oi(n, e) {
    n.textContent !== e && (n.textContent = e)
  }

export {Mt, ti, ts, vt, yt};
