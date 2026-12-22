// Zahlenformate, Einheiten und Achsenbeschriftungen.
// Zahlenformate, Einheiten und Achsenbeschriftungen für die Anzeige.
function A(n, e = 4) {
    if (n == null || Number.isNaN(n)) return "\u2013";
    if (!Number.isFinite(n)) return n > 0 ? "\u221E": "\u2212\u221E";
    if (n === 0) return "0";
    let t = Math.abs(n), s = Math.floor(Math.log10(t));
    if (s >= 6 || s <= -4) {
      let a = n / 10 ** s;
      return `${Un(Ue(a.toFixed(Math.max(0, e - 1))))}\xB710${Os(s)}`
    }
    let i = Math.max(0, e - 1 - s);
    return Un(Ue(n.toFixed(i)))
  }
function De(n, e = 5) {
    if (!Number.isFinite(n)) return "";
    if (n === 0) return "0";
    let t = Math.floor(Math.log10(Math.abs(n))), s = Math.min(10, Math.max(0, e - 1 - t));
    return Ue(n.toFixed(s)).replace(".", ",").replace("-", "\u2212")
  }
function Kn(n) {
    let e = String(n).trim().replace(/\s| /g, "").replace("\u2212", "-").replace(",", ".");
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(e) ? Number(e): NaN
  }
function Ke(n, e) {
    if (Math.abs(n) < e * 1e-9) return "0";
    let t = Math.abs(n);
    if (t >= 1e5 || t < .001) {
      let i = Math.floor(Math.log10(t));
      return `${Ue((n / 10 ** i).toFixed(1))}e${i}`.replace(".", ",").replace("-", "\u2212")
    }
    let s = Math.max(0, -Math.floor(Math.log10(e) + 1e-9));
    return Ue(n.toFixed(s)).replace(".", ",").replace("-", "\u2212")
  }
var Xe = n => n * 180 / Math.PI;
function Ue(n) {
    return n.includes(".") ? n.replace(/\.?0+$/, ""): n
  }
function Un(n) {
    let e = n.startsWith("-"), [t, s] = (e ? n.slice(1): n).split("."), i = t.length > 4 ? t.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F"): t;
    return (e ? "\u2212": "") + i + (s ? "," + s: "")
  }
var Cs = {"-": "\u207B", 0: "\u2070", 1: "\xB9", 2: "\xB2", 3: "\xB3", 4: "\u2074", 5: "\u2075", 6: "\u2076", 7: "\u2077", 8: "\u2078", 9: "\u2079"};
var Os = n => String(n).split("").map(e => Cs[e]).join("");
var Is = new Set(["m", "s", "N", "J", "W", "m/s", "m/s\xB2", "rad", "N\xB7m"]);
var Ws = [[1e3, "k"], [1, ""], [.001, "m"], [1e-6, "\xB5"], [1e-9, "n"], [1e-12, "p"]];
function P(n, e = document.documentElement) {
    return getComputedStyle(e).getPropertyValue(n).trim()
  }
function tn(n) {
    let e = [], t = String(n ?? ""), s = 0;
    for (; s < t.length; ) {
      let i = t.indexOf("_", s);
      if (i < 0 || i === t.length - 1) {
        e.push({text: t.slice(s), sub: !1});
        break
      }
      i > s && e.push({text: t.slice(s, i), sub: !1});
      let a = i + 1;
      for (; a < t.length && t[a] !== " "; ) a++;
      e.push({text: t.slice(i + 1, a), sub: !0}), s = a
    }
    return e
  }
function Jt(n, e) {
    n.replaceChildren();
    for (let t of tn(e)) if (t.sub) {
      let s = document.createElement("sub");
      s.textContent = t.text, n.append(s)
    } else n.append(document.createTextNode(t.text))
  }
function en(n, e, t, s, i = "left", a = 12) {
    let r = tn(e),
      l = n.font,
      h = l.replace(/(\d+(?:\.\d+)?)px/, `${Math.round(a * .78)}px`),
      c = r.map(u => (n.font = u.sub ? h: l, n.measureText(u.text).width)),
      f = c.reduce((u, m) => u + m, 0),
      o = i === "right" ? t - f: i === "center" ? t - f / 2: t,
      d = n.textAlign;
    return n.textAlign = "left",
      r.forEach((u, m) => {
      n.font = u.sub ? h: l, n.fillText(u.text, o, u.sub ? s + a * .28: s), o += c[m]
    }),
      n.font = l,
      n.textAlign = d,
      f
  }
function Xn(n, e, t = 12) {
    let s = n.font, i = s.replace(/(\d+(?:\.\d+)?)px/, `${Math.round(t * .78)}px`), a = 0;
    for (let r of tn(e)) n.font = r.sub ? i: s, a += n.measureText(r.text).width;
    return n.font = s, a
  }
function ge(n, e) {
    if (!Is.has(n) || !(e > 0)) return {factor: 1, unit: n};
    for (let[t, s]of Ws) if (e / t >= .95) {
      if (s === "k" && n === "s") continue;
      return {factor: t, unit: s + n}
    }
    return {factor: 1e-12, unit: "p" + n}
  }
function Vs(n, e) {
    let t = n / Math.max(1, e), s = 10 ** Math.floor(Math.log10(t)), i = t / s;
    return (i < 1.5 ? 1: i < 3 ? 2: i < 7 ? 5: 10) * s
  }
function Gn(n, e, t) {
    let s = Vs(e - n, t), i = [];
    for (let a = Math.ceil(n / s - 1e-9) * s; a <= e + s * 1e-9; a += s) i.push(Math.abs(a) < s * 1e-9 ? 0: a);
    return {ticks: i, step: s}
  }
function js(n, e) {
    let t = [], s = [];
    if (!(n > 0) || !(e > 0) || !Number.isFinite(n) || !Number.isFinite(e)) return {major: t, minor: s};
    for (let i = Math.floor(Math.log10(n)); i <= Math.ceil(Math.log10(e)); i++) for (let a = 1; a < 10; a++) {
      let r = a * 10 ** i;
      r < n * (1 - 1e-9) || r > e * (1 + 1e-9) || (a === 1 ? t: s).push(r)
    }
    return {major: t, minor: s}
  }

export {A, De, Gn, Jt, Ke, Kn, P, Xe, Xn, en, ge, js};
