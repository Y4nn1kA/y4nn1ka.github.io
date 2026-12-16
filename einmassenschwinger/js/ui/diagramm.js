// Diagramm auf Canvas: Gitter, Kurven, Legende, Mauszeiger und Tooltip.
import {A, Gn, Jt, Ke, Xn, en} from "./format.js";
import {bt} from "./achse.js";
import {Ge, Gs, Ks, Qn, Us, Yn, Zn, gt, pt} from "./diagramm-hilfen.js";

var se = class{
    constructor(e, t) {
      this.host = e,
        this.opts = {crosshair: "x", yTicks: 5, xTicks: 6, ...t},
        this.x = new bt(t.x),
        this.y = new bt(t.y),
        this.data = {series: [], markers: [], vlines: [], hlines: [], bands: [], labels: []},
        this.canvas = document.createElement("canvas"),
        this.canvas.setAttribute("role", "img"),
        this.canvas.setAttribute("aria-label", t.ariaLabel || "Diagramm"),
        this.tip = document.createElement("div"),
        this.tip.className = "chart-tip",
        this.tip.hidden = !0,
        e.id && (this.tip.dataset.for = e.id),
        this.tipHost = e.closest(".panel") || e,
        e.append(this.canvas),
        this.tipHost.append(this.tip),
        this.ctx = this.canvas.getContext("2d"),
        this.hover = null,
        this._legendKey = "",
        this.colors = Us(),
        new ResizeObserver(() => this.resize()).observe(e),
        this.canvas.addEventListener("pointermove", s => this.onHover(s)),
        this.canvas.addEventListener("pointerleave", () => {
        this.hover = null, this.tip.hidden = !0, this.render()
      }),
        this.resize()
    }
    resize() {
      let e = this.host.getBoundingClientRect(), t = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(10, e.width),
        this.h = Math.max(10, e.height),
        this.canvas.width = Math.round(this.w * t),
        this.canvas.height = Math.round(this.h * t),
        this.canvas.style.width = `${this.w}px`,
        this.canvas.style.height = `${this.h}px`,
        this.ctx.setTransform(t, 0, 0, t, 0, 0),
        this.render()
    }
    setData(e) {
      this.data = {series: [], markers: [], vlines: [], hlines: [], bands: [], labels: [], ...e},
        this.baseX = e.xDomain || Zn(this.data.series, "x", this.x.spec.scale, 0),
        this.baseY = e.yDomain || Zn(this.data.series, "y", this.y.spec.scale, .08, this.opts.yIncludeZero),
        this.x.set(this.baseX),
        this.y.set(this.baseY),
        this.updateLegend(),
        this.render()
    }
    applyAspect() {
      if (!this.opts.equalAspect || !this.baseX) return ;
      this.x.set(this.baseX), this.y.set(this.baseY);
      let e = this.plotRect(), t = e.r - e.l, s = e.b - e.t;
      if (t <= 0 || s <= 0) return ;
      let[i, a] = this.baseX, [r, l] = this.baseY, h = Math.min(t / (a - i), s / (l - r)), c = (i + a) / 2, f = (r + l) / 2;
      this.opts.aspectAnchor === "right" ? this.x.set([a - t / h, a]): this.x.set([c - t / h / 2, c + t / h / 2]),
        this.y.set([f - s / h / 2, f + s / h / 2])
    }
    updateLegend() {
      let e = this.opts.legend;
      if (!e) return ;
      let t = this.data.series.filter(i => i.label && !i.hideInLegend), s = t.map(i => i.label + i.color + (i.dash || "")).join("|");
      if (s !== this._legendKey && (this._legendKey = s, e.replaceChildren(), !(t.length < 2))) for (let i of t) {
        let a = document.createElement("span");
        a.className = "legend-item", i.legendTitle && (a.title = i.legendTitle);
        let r = document.createElement("i");
        r.className = "legend-key" + (i.dash ? " is-dashed": "") + (i.points ? " is-dots": ""),
          r.style.setProperty("--key", i.color);
        let l = document.createElement("span");
        Jt(l, i.legendLabel ?? i.label), a.append(r, l), e.append(a)
      }
    }
    plotRect() {
      let e = this.ctx;
      e.font = `11px ${this.colors.fontMono}`;
      let t = this.yTicks(), s = Math.max(...t.labels.map(a => e.measureText(a).width), 10);
      return {l: Math.ceil(s + 14), t: 18, r: this.w - 12, b: this.h - 18}
    }
    yTicks() {
      let e = this.y;
      if (e.spec.ticks) return Yn(e);
      let t = Math.max(2, Math.min(this.opts.yTicks, Math.floor(this.h / 42)));
      if (e.spec.scale === "log") return Qn(e, t);
      let{ticks: s, step: i} = Gn(e.domain[0], e.domain[1], t);
      return {values: s, minor: [], labels: s.map(a => Ke(a / e.prefix.factor, i / e.prefix.factor))}
    }
    xTicks() {
      let e = this.x;
      if (e.spec.ticks) return Yn(e);
      let t = Math.max(2, Math.min(this.opts.xTicks, Math.floor(this.w / 64)));
      if (e.spec.scale === "log") return Qn(e, t);
      let{ticks: s, step: i} = Gn(e.domain[0], e.domain[1], t);
      return {values: s, minor: [], labels: s.map(a => Ke(a / e.prefix.factor, i / e.prefix.factor))}
    }
    render() {
      let{ctx: e, colors: t} = this;
      if (!this.w) return ;
      e.clearRect(0, 0, this.w, this.h), this.applyAspect();
      let s = this.plotRect();
      this.R = s;
      let i = o => this.x.map(o, s.l, s.r), a = o => this.y.map(o, s.b, s.t);
      for (let o of this.data.bands) {
        e.fillStyle = o.color;
        let d = a(o.y0), u = a(o.y1);
        e.fillRect(s.l, Math.min(d, u), s.r - s.l, Math.abs(u - d))
      }
      let r = this.yTicks(), l = this.xTicks();
      e.lineWidth = 1, e.strokeStyle = t.gridMinor;
      for (let o of[...r.minor]) pt(e, s, Math.round(a(o)) + .5);
      for (let o of[...l.minor]) gt(e, s, Math.round(i(o)) + .5);
      e.strokeStyle = t.grid;
      for (let o of r.values) pt(e, s, Math.round(a(o)) + .5);
      for (let o of l.values) gt(e, s, Math.round(i(o)) + .5);
      this.y.spec.scale !== "log" && this.y.domain[0] < 0 && this.y.domain[1] > 0 && (e.strokeStyle = t.axis, pt(e, s, Math.round(a(0)) + .5)),
        e.fillStyle = t.muted,
        e.font = `11px ${t.fontMono}`,
        e.textBaseline = "middle",
        e.textAlign = "right",
        r.values.forEach((o, d) => {
        let u = a(o);
        u >= s.t - 1 && u <= s.b + 1 && e.fillText(r.labels[d], s.l - 7, u)
      }),
        e.font = `12px ${t.fontUi}`;
      let h = Xn(e, this.x.label()), c = s.r - h - 8;
      e.font = `11px ${t.fontMono}`, e.textAlign = "center", e.textBaseline = "top";
      let f = -1 / 0;
      l.values.forEach((o, d) => {
        let u = i(o), m = e.measureText(l.labels[d]).width;
        u - m / 2 > f + 6 && u + m / 2 < c && u >= s.l - 1 && u <= s.r + 1 && (e.fillText(l.labels[d], u, s.b + 5), f = u + m / 2)
      }),
        e.font = `12px ${t.fontUi}`,
        e.fillStyle = t.ink2,
        e.textBaseline = "alphabetic",
        en(e, this.y.label(), s.l, s.t - 6, "left"),
        e.textBaseline = "top",
        en(e, this.x.label(), s.r, s.b + 4, "right"),
        e.textBaseline = "alphabetic",
        Gs(e, s, t.bracket),
        e.save(),
        e.beginPath(),
        e.rect(s.l, s.t, s.r - s.l, s.b - s.t),
        e.clip();
      for (let o of this.data.vlines) e.strokeStyle = o.color || t.axis, e.lineWidth = o.width || 1, e.setLineDash(o.dash || []), gt(e, s, Math.round(i(o.x)) + .5);
      for (let o of this.data.hlines) e.strokeStyle = o.color || t.axis, e.lineWidth = o.width || 1, e.setLineDash(o.dash || []), pt(e, s, Math.round(a(o.y)) + .5);
      e.setLineDash([]);
      for (let o of this.data.series) {
        if (!o.x?.length) continue;
        let d = new Path2D, u = !1;
        for (let m = 0; m < o.x.length; m++) {
          let p = o.x[m], x = o.y[m];
          if (!Number.isFinite(p) || !Number.isFinite(x) || this.y.spec.scale === "log" && x <= 0 || this.x.spec.scale === "log" && p <= 0) {
            u = !1;
            continue
          }
          let b = i(p), y = Ge(a(x));
          u ? d.lineTo(b, y): (d.moveTo(b, y), u = !0)
        }
        if (e.lineJoin = "round",
          e.lineCap = "round",
          e.setLineDash(o.dash || []),
          o.glow !== !1 && (e.globalAlpha = .16 * (o.alpha ?? 1), e.strokeStyle = o.color, e.lineWidth = (o.width || 2) + 4, e.stroke(d)),
          e.globalAlpha = o.alpha ?? 1,
          e.strokeStyle = o.color,
          e.lineWidth = o.width || 2,
          e.stroke(d),
          e.globalAlpha = 1,
          o.points) {
          e.setLineDash([]);
          for (let m = 0; m < o.x.length; m++) {
            let p = o.x[m], x = o.y[m];
            if (!Number.isFinite(p) || !Number.isFinite(x)) continue;
            let b = i(p), y = Ge(a(x));
            e.beginPath(),
              e.arc(b, y, 3.6, 0, Math.PI * 2),
              e.fillStyle = t.surface,
              e.fill(),
              e.beginPath(),
              e.arc(b, y, 2.4, 0, Math.PI * 2),
              e.fillStyle = o.color,
              e.fill()
          }
        }
      }
      e.setLineDash([]), e.restore();
      for (let o of this.data.markers) {
        if (!Number.isFinite(o.x) || !Number.isFinite(o.y)) continue;
        let d = i(o.x), u = a(o.y);
        e.beginPath(),
          e.arc(d, u, (o.r || 4) + 2, 0, Math.PI * 2),
          e.fillStyle = t.surface,
          e.fill(),
          e.beginPath(),
          e.arc(d, u, o.r || 4, 0, Math.PI * 2),
          e.fillStyle = o.color,
          e.fill(),
          o.halo && (e.beginPath(),
          e.arc(d, u, (o.r || 4) + 7, 0, Math.PI * 2),
          e.strokeStyle = o.color,
          e.globalAlpha = .35,
          e.lineWidth = 1,
          e.stroke(),
          e.globalAlpha = 1)
      }
      e.font = `12px ${t.fontUi}`, e.textBaseline = "middle";
      for (let o of this.data.labels) {
        let d = i(o.x) + (o.dx || 0),
          u = (o.py !== void 0 ? s.t + o.py: o.pyBottom !== void 0 ? s.b - o.pyBottom: Ge(a(o.y))) + (o.dy || 0),
          m = o.align || "left",
          p = Xn(e, o.text),
          x = m === "right" ? d - p - 3: m === "center" ? d - p / 2 - 3: d - 3;
        if (o.leader) {
          let b = i(o.leader.x), y = Ge(a(o.leader.y));
          e.strokeStyle = o.color || t.ink2,
            e.globalAlpha = .55,
            e.lineWidth = 1,
            e.setLineDash([2, 3]),
            e.beginPath(),
            e.moveTo(m === "right" ? d + 1: m === "center" ? d: d - 1, u),
            e.lineTo(b, y),
            e.stroke(),
            e.setLineDash([]),
            e.globalAlpha = 1
        }
        e.fillStyle = t.surface,
          e.globalAlpha = o.boxAlpha ?? .8,
          e.fillRect(x, u - 8, p + 6, 16),
          e.globalAlpha = 1,
          e.fillStyle = o.color || t.ink,
          en(e, o.text, d, u, m)
      }
      this.drawHover(i, a, s)
    }
    onHover(e) {
      if (this.opts.crosshair === "none" || !this.R) return ;
      let t = this.canvas.getBoundingClientRect(), s = e.clientX - t.left, i = e.clientY - t.top;
      if (s < this.R.l || s > this.R.r || i < this.R.t || i > this.R.b) {
        this.hover = null, this.tip.hidden = !0, this.render();
        return
      }
      this.hover = {px: s, py: i}, this.render()
    }
    drawHover(e, t, s) {
      if (!this.hover) return ;
      let{ctx: i, colors: a} = this, r = this.x.invert(this.hover.px, s.l, s.r), l = [], h = Math.abs(this.x.domain[1] - this.x.domain[0]);
      for (let T of this.data.series) {
        if (!T.x?.length || T.noHover) continue;
        let q = Ks(T.x, r);
        if (q < 0 || !Number.isFinite(T.y[q])) continue;
        let _ = Math.abs((T.x[Math.min(q + 1, T.x.length - 1)] - T.x[Math.max(q - 1, 0)]) / 2) || 0;
        Math.abs(T.x[q] - r) > Math.max(.02 * h, 1.5 * _) || l.push({s: T, x: T.x[q], y: T.y[q]})
      }
      if (!l.length) {
        this.tip.hidden = !0;
        return
      }
      let c = e(l[0].x);
      i.strokeStyle = a.crosshair, i.lineWidth = 1, gt(i, s, Math.round(c) + .5);
      for (let T of l) Number.isFinite(T.y) && (i.beginPath(), i.arc(e(T.x), Ge(t(T.y)), 3.5, 0, Math.PI * 2), i.fillStyle = T.s.color, i.fill());
      this.tip.replaceChildren(), this.tip.classList.toggle("is-compact", l.length > 4);
      let f = document.createElement("div");
      f.className = "tip-head",
        Jt(f, `${this.x.spec.label} = ${A(l[0].x / this.x.prefix.factor, 4)}${this.x.prefix.unit ? " " + this.x.prefix.unit: ""}`),
        this.tip.append(f);
      for (let T of l) {
        let q = document.createElement("div");
        q.className = "tip-row";
        let _ = document.createElement("i");
        _.className = "legend-key" + (T.s.dash ? " is-dashed": "") + (T.s.points ? " is-dots": ""),
          _.style.setProperty("--key", T.s.color);
        let S = document.createElement("strong");
        S.textContent = `${A(T.y / this.y.prefix.factor, 4)}${this.y.prefix.unit ? " " + this.y.prefix.unit: ""}`;
        let $ = document.createElement("span");
        Jt($, T.s.label || ""), q.append(_, S, $), this.tip.append(q)
      }
      this.tip.hidden = !1;
      let o = this.host.getBoundingClientRect(),
        d = this.tipHost.getBoundingClientRect(),
        u = this.tipHost.clientWidth,
        m = this.tipHost.clientHeight;
      this.tip.style.maxWidth = `${Math.max(80, u - 6)}px`;
      let p = this.tip.offsetWidth,
        x = this.tip.offsetHeight,
        b = o.left - d.left - this.tipHost.clientLeft,
        y = o.top - d.top - this.tipHost.clientTop,
        M = c + 14 + p > this.w ? c - 14 - p: c + 14;
      M = Math.max(-b + 2, Math.min(M, u - b - p - 2));
      let w = s.t + 4;
      w = Math.max(-y + 2, Math.min(w, m - y - x - 2)),
        this.tip.style.transform = `translate(${Math.round(b + M)}px, ${Math.round(y + w)}px)`
    }
  };

export {se};
