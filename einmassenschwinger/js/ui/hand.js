// Masse und Boden mit der Maus ziehen, Kräfte für die Anzeige, Uhr.
import {zustand} from "../zustand.js";
import {ts} from "./kraeftebilanz.js";
import {At, F, dn, g, le, pn} from "./einstellungen.js";
import {I, cs, de, di, fi, gn, je, yi} from "./bedienung.js";
import {Bt, Te, gs} from "./labor.js";
import {En, Sn, me, qi, xs, ys} from "./diagramme-weitere.js";
import {Ht} from "./pruefstand.js";
import {$i, Ct, Z, ne, xe} from "./diagramme-aufbau.js";
import {Di, Pi} from "./zeitverlauf.js";
import {sichtbar} from "./sichtbar.js";

var mn = null;
zustand.fn = null;
var H = null;
var Ce = 0;

// Für die Anzeige wird nach m·ẍ + d·ẋ + c·x = F + d·u̇ + c·u umgestellt. Die Bauteilkräfte ergeben sich weiterhin aus der Relativbewegung.
function zi() {
    let n = zustand.v.state, e = zustand.v.forces, t = g.exc === "sensor", s = e.base ? e.base.u: 0, i = Number.isFinite(n.q) && Number.isFinite(n.v);
    i && !(H && H.kind === "mass") && di(n.q, n.v, s);
    let a;
    if (e.base && !t) {
      let h = zustand.v.model, c = h.damping * e.base.udot, f = h.stiffness * e.base.u;
      a = {
        inertia: e.inertia,
        damping: e.damping + c,
        spring: e.spring + f,
        excitation: e.excitation + f + c,
        base: !0,
        relative: !1,
        withForce: g.exc === "force" && g.p.F > 0
      }
    } else a = {inertia: e.inertia, damping: e.damping, spring: e.spring, excitation: e.excitation, base: !1, relative: t, withForce: !1};
    let r = Math.max(Math.abs(a.inertia), Math.abs(a.damping), Math.abs(a.spring), Math.abs(a.excitation));
    Ce = Math.max(Number.isFinite(r) ? r: 0, Ce * .995, .02 * I.force, 1e-9);
    let l = H ? H.kind: mn || (zustand.fn ? ts[zustand.fn]: null);
    xe.draw({
      x: i ? n.q: 0,
      v: i ? n.v: 0,
      u: s,
      F: Number.isFinite(e.excitation) ? e.excitation: 0,
      Fhat: g.exc === "force" ? g.p.F: g.exc === "sensor" ? Ce: 0,
      xMax: I.x,
      springForce: e.spring,
      damperForce: e.damping,
      forceMax: Math.max(Ce, I.force),
      highlight: l,
      dragging: H ? H.kind: null,
      relative: t,
      baseActive: !!e.base || g.handBase
    }),
      Ct.update({...a, scale: Ce})
  }
function Bi() {
    let n = F("system-canvas"),
      e = a => {
      let r = n.getBoundingClientRect();
      return [a.clientX - r.left, a.clientY - r.top]
    },
      t = a => {
      a !== mn && (mn = a, Ct.setActive(a === "mass" ? "inertia": null), n.classList.toggle("is-grabbable", !!a && !H), zustand.Q = !0)
    },
      s = a => (a - H.restX) / H.scale - H.offset;
    n.addEventListener("pointermove", a => {
      let[r, l] = e(a);
      if (!H) {
        t(xe.hitTest(r, l));
        return
      }
      if (a.pointerId !== H.id) return ;
      let h = s(r);
      H.kind === "mass" ? (H.samples.push([performance.now(), h]), H.samples.length > 12 && H.samples.shift(), zustand.v.setState({q: h, v: 0}, null)): H.u = At(h, -H.uMax, H.uMax),
        zustand.Q = !0
    }),
      n.addEventListener("pointerdown", a => {
      if (H || a.button !== 0) return ;
      let[r, l] = e(a), h = xe.hitTest(r, l);
      if (!h) return ;
      let c = zustand.v.state, f = xe.layout;
      if (!f || !(f.scale > 0)) return ;
      let o = {restX: f.restX, scale: f.scale};
      if (h === "mass") Number.isFinite(c.q) || zustand.v.setState({q: 0, v: 0}, null),
        H = {kind: "mass", id: a.pointerId, ...o, offset: xe.toWorld(r) - zustand.v.state.q, samples: [[performance.now(), zustand.v.state.q]]}; else {
        if (g.exc === "sensor") return ;
        g.handBase ? yi("Boden"): (g.handBase = !0, It("Boden"));
        let d = le.length ? le.u(zustand.v.t): 0;
        le.push(zustand.v.t, d), H = {kind: "base", id: a.pointerId, ...o, offset: xe.toWorld(r) - d, u: d, uMax: 3 / 1.1 * I.x}
      }
      try{
        n.setPointerCapture(a.pointerId)
      }catch{}
      n.classList.add("is-grabbing"), n.classList.remove("is-grabbable"), zustand.Q = !0
    });
    let i = a => {
      if (!(!H || a && a.pointerId !== void 0 && a.pointerId !== H.id)) {
        if (H.kind === "mass") {
          let r = Hi(H.samples) / g.speed;
          zustand.v.setState({q: zustand.v.state.q, v: r}, "Hand"), zustand.v.syncTarget()
        }
        H = null, n.classList.remove("is-grabbing"), zustand.Q = !0
      }
    };
    n.addEventListener("pointerup", i),
      n.addEventListener("pointercancel", i),
      n.addEventListener("lostpointercapture", i),
      n.addEventListener("pointerleave", () => {
      H || t(null)
    })
  }

// Die Steigung der letzten Wegmessungen vor dem Loslassen schätzt die Startgeschwindigkeit der Masse.
function Hi(n) {
    let e = performance.now(), t = n.filter(([o]) => e - o <= 80);
    if (t.length < 2) return 0;
    let s = t[0][0], i = 0, a = 0, r = 0, l = 0;
    for (let[o, d]of t) {
      let u = (o - s) / 1e3;
      i += u, a += d, r += u * u, l += u * d
    }
    let h = t.length, c = h * r - i * i;
    if (c <= 1e-12) return 0;
    let f = (h * l - i * a) / c;
    return Number.isFinite(f) ? At(f, -10, 10): 0
  }
function Ci() {
    F("clock").lastChild.nodeValue = ` ${zustand.v.t.toFixed(3).replace(".", ",")} s`
  }
function Fn() {
    $i();
    let n = zustand.v.buffer;
    Z.T = n.column("t", ne.t),
      Z.Q = n.column("q", ne.q),
      Z.V = n.column("v", ne.v),
      Z.U = n.column("u", ne.u),
      Z.K = n.column("kin", ne.kin),
      Z.P = n.column("pot", ne.pot),
      Z.WD = n.column("W_D", ne.wd),
      Z.WE = n.column("W_E", ne.we),
      sichtbar("zeit") && Di(),
      sichtbar("phase") && Pi(),
      sichtbar("energie") && qi(),
      zi(),
      Ci()
  }
function It(n) {
    gn(),
      zustand.v.setModel(dn(), n),
      pn(),
      zustand.v.setWindow(zustand.Y.Tw),
      I.force = Math.max(I.force, g.p.c * I.x, g.exc === "force" ? g.p.F: 0),
      cs(),
      gs(),
      Te(!1),
      En(),
      xs(),
      ys(),
      Sn(),
      zustand.Q = !0
  }
function Oi() {
    if (!H) return ;
    H = null, F("system-canvas").classList.remove("is-grabbing")
  }
function We() {
    Oi();
    for (let n of je.values()) clearTimeout(n.timer);
    je.clear(),
      g.handBase = !1,
      le.clear(),
      g.sensor.active || de(null),
      gn(),
      zustand.v.setModel(dn(), null),
      pn(),
      zustand.v.setWindow(zustand.Y.Tw),
      zustand.v.reset({q0: g.p.x0, v0: g.p.v0}),
      zustand.v.syncTarget(),
      fi(),
      Ce = 0,
      zustand.Me = 0,
      me.lo = 0,
      me.hi = 0,
      zustand.Ee = {steps: 0, throttled: !1},
      gs(),
      Te(!1),
      En(),
      xs(),
      ys(),
      Sn(),
      Ht(),
      Bt(),
      zustand.Q = !0
  }

export {Bi, Fn, H, It, We};
