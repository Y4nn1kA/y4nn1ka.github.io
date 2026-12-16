// Regler mit Zahlenfeld und Segmentwahl.
import {De, Kn} from "./format.js";

var li = (n, e, t) => Math.max(e, Math.min(t, n));
var ze = 1e3;

// Regler und Zahlenfeld greifen auf denselben Parameter zu.
function kt(n, e, t = null) {
    let s = document.createElement("div");
    s.className = "param", s.dataset.param = n.id;
    let i = document.createElement("label");
    i.className = "param-label", i.htmlFor = `in-${n.id}`;
    let a = document.createElement("span");
    a.className = "sym", a.innerHTML = n.symbol;
    let r = document.createElement("span");
    r.className = "param-name", r.textContent = n.name, n.title && (i.title = n.title), i.append(a, r);
    let l = document.createElement("input");
    l.type = "range",
      l.id = `rg-${n.id}`,
      l.min = "0",
      l.max = String(ze),
      l.step = "1",
      l.setAttribute("aria-label", `${n.name} (Regler)`),
      l.className = "slider";
    let h = document.createElement("div");
    h.className = "field";
    let c = document.createElement("input");
    c.type = "text", c.inputMode = "decimal", c.id = `in-${n.id}`, c.autocomplete = "off", c.spellcheck = !1;
    let f = document.createElement("span");
    f.className = "unit", f.textContent = n.unit, h.append(c, f), s.append(i, l, h);
    let o = b => {
      let y;
      if (n.scale === "log0") return b > 0 ? (y = (Math.log10(b) - Math.log10(n.min)) / (Math.log10(n.max) - Math.log10(n.min)),
        Math.max(1, Math.round(Math.max(0, Math.min(1, y)) * ze))): 0;
      if (n.scale === "log") {
        if (!(b > 0)) return 0;
        y = (Math.log10(b) - Math.log10(n.min)) / (Math.log10(n.max) - Math.log10(n.min))
      } else y = (b - n.min) / (n.max - n.min);
      return Math.round(Math.max(0, Math.min(1, y)) * ze)
    },
      d = b => {
      let y = b / ze;
      if (n.scale === "log0" && b === 0) return 0;
      let M = n.scale === "log" || n.scale === "log0" ? 10 ** (Math.log10(n.min) + y * (Math.log10(n.max) - Math.log10(n.min))): n.min + y * (n.max - n.min);
      return ci(M)
    },
      u = n.value,
      m = () => {
      l.value = String(o(u)),
        l.style.setProperty("--fill", `${o(u) / ze * 100}%`),
        document.activeElement !== c && (c.value = De(u)),
        s.classList.toggle("is-outside", u < n.min || u > n.max)
    };
    l.addEventListener("input", () => {
      u = d(Number(l.value)),
        c.value = De(u),
        l.style.setProperty("--fill", `${Number(l.value) / ze * 100}%`),
        s.classList.remove("is-invalid", "is-outside"),
        e(u)
    }),
      l.addEventListener("change", () => {
      t && t(u)
    });
    let p = b => Number.isFinite(b) ? n.positive && b <= 0 ? "muss > 0 sein": !n.allowNegative && b < 0 ? "muss \u2265 0 sein": "": "keine Zahl",
      x = () => {
      let b = Kn(c.value), y = p(b), M = y === "";
      s.classList.toggle("is-invalid", !M),
        c.setAttribute("aria-invalid", String(!M)),
        c.title = M ? "": y,
        M && (u = b, m(), c.value = De(u), e(u), t && t(u))
    };
    return c.addEventListener("change", x),
      c.addEventListener("keydown", b => {
      b.key === "Enter" && (x(), c.select()),
        b.key === "Escape" && (c.value = De(u), s.classList.remove("is-invalid"), c.title = "")
    }),
      c.addEventListener("blur", () => {
      s.classList.contains("is-invalid") || (c.value = De(u))
    }),
      m(),
      {el: s, set(b) {
      u = b, m()
    }, get: () => u}
  }
function ci(n) {
    if (n === 0) return 0;
    let t = 10 ** (Math.floor(Math.log10(Math.abs(n))) - 2);
    return Math.round(n / t) * t
  }
function Be({id: n, label: e, options: t, value: s, onChange: i}) {
    let a = document.createElement("div");
    a.className = "seg", a.setAttribute("role", "radiogroup"), a.setAttribute("aria-label", e);
    let r = t.map(h => {
      let c = document.createElement("button");
      return c.type = "button",
        c.id = `${n}-${String(h.value).replace(/\W/g, "_")}`,
        c.setAttribute("role", "radio"),
        c.textContent = h.label,
        h.title && (c.title = h.title),
        c.addEventListener("click", () => {
        l(h.value), i(h.value)
      }),
        a.append(c),
        [h.value, c]
    });
    a.addEventListener("keydown", h => {
      let c = h.key === "ArrowRight" || h.key === "ArrowDown" ? 1: h.key === "ArrowLeft" || h.key === "ArrowUp" ? -1: 0;
      if (!c) return ;
      let o = (r.findIndex(([, d]) => d.getAttribute("aria-checked") === "true") + c + r.length) % r.length;
      h.preventDefault(), l(r[o][0]), r[o][1].focus(), i(r[o][0])
    });
    let l = h => {
      for (let[c, f]of r) {
        let o = c === h;
        f.setAttribute("aria-checked", String(o)), f.tabIndex = o ? 0: -1
      }
      !r.some(([c]) => c === h) && r.length && (r[0][1].tabIndex = 0)
    };
    return l(s), {el: a, select: l}
  }
function _t(n, e) {
    n.replaceChildren();
    let t = {};
    for (let s of e) {
      let i = document.createElement("div");
      i.className = "readout" + (s.key ? " is-key": "") + (s.mehr ? " is-mehr": ""), i.dataset.id = s.id, i.title = s.title || s.name;
      let a = document.createElement("dt"), r = document.createElement("span");
      r.className = "sym", r.innerHTML = s.sym;
      let l = document.createElement("span");
      l.textContent = s.name, a.append(r, l);
      let h = document.createElement("dd"), c = document.createTextNode("\u2013"), f = document.createElement("small");
      f.textContent = "",
        h.append(c, f),
        i.append(a, h),
        n.append(i),
        t[s.id] = {div: i, sym: r, name: l, val: c, unit: f, lastText: "\u2013", lastUnit: ""}
    }
    return {
      set(s, i, a = "") {
        let r = t[s];
        if (!r) return ;
        let l = i ?? "\u2013", h = l === "\u2013" ? "": a;
        l !== r.lastText && (r.val.nodeValue = l, r.lastText = l), h !== r.lastUnit && (r.unit.textContent = h, r.lastUnit = h)
      },
      label(s, i, a, r) {
        let l = t[s];
        l && (i !== void 0 && (l.sym.innerHTML = i), a !== void 0 && (l.name.textContent = a), r !== void 0 && (l.div.title = r))
      },
      show(s, i) {
        let a = t[s];
        a && (a.div.hidden = !i)
      }
    }
  }

export {Be, _t, kt, li};
