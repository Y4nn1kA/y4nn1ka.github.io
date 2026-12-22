// Ringpuffer für Zeitschritte (Weg, Geschwindigkeit, Kräfte, Energien).
// Der Puffer hält die letzten Zeitschritte mit Weg, Geschwindigkeit, Kräften und Energien für die Diagramme vor.
var Le = Object.freeze(["t", "q", "v", "a", "F", "kin", "pot", "W_D", "W_E", "u"]);
var qs = Object.freeze(Object.fromEntries(Le.map((n, e) => [n, e])));
function Qt(n) {
    let e = qs[n];
    if (e === void 0) throw new RangeError(`RingBuffer: unbekannte Spalte "${n}"`);
    return e
  }
function In(n) {
    if (!Number.isInteger(n) || n < 1) throw new RangeError(`RingBuffer: Kapazit\xE4t ${n} ung\xFCltig`)
  }
var mt = class{
    constructor(e = 4096) {
      In(e),
        this._cap = e,
        this._arrays = Le.map(() => new Float64Array(e)),
        this._start = 0,
        this._len = 0,
        this.dt = 0,
        this._uniformFrom = 0,
        this.marks = []
    }
    get capacity() {
      return this._cap
    }
    get length() {
      return this._len
    }
    get uniformFrom() {
      return this._uniformFrom
    }
    get offset() {
      return this._start
    }
    raw(e) {
      return this._arrays[Qt(e)]
    }
    setSpacing(e) {
      e !== this.dt && (this.dt = e, this._uniformFrom = this._len)
    }
    push(e) {
      let t = this._cap, s;
      this._len < t ? (s = this._start + this._len, s >= t && (s -= t), this._len++): (s = this._start,
        this._start = s + 1 === t ? 0: s + 1,
        this._uniformFrom > 0 && this._uniformFrom--,
        this.marks.length > 0 && this._pruneMarks(this._arrays[0][this._start]));
      let i = this._arrays;
      for (let a = 0; a < i.length; a++) i[a][s] = e[a]
    }
    get(e, t) {
      if (t < 0 || t >= this._len) return ;
      let s = this._start + t;
      return s >= this._cap && (s -= this._cap), this._arrays[Qt(e)][s]
    }
    first(e) {
      return this.get(e, 0)
    }
    last(e) {
      return this.get(e, this._len - 1)
    }
    column(e, t = null) {
      let s = this._arrays[Qt(e)],
        i = this._len,
        a = t && t.length >= i ? t.subarray(0, i): new Float64Array(i),
        r = Math.min(i, this._cap - this._start);
      return a.set(s.subarray(this._start, this._start + r), 0), r < i && a.set(s.subarray(0, i - r), r), a
    }
    addMark(e, t) {
      this.marks.push({t: e, label: t})
    }
    _pruneMarks(e) {
      let t = this.marks, s = 0;
      for (; s < t.length && t[s].t < e; ) s++;
      s > 0 && t.splice(0, s)
    }
    clear() {
      this._start = 0, this._len = 0, this._uniformFrom = 0, this.marks.length = 0
    }
    resize(e) {
      if (In(e), e === this._cap) return ;
      let t = Math.min(this._len, e),
        s = this._len - t,
        i = Le.map(a => {
        let r = new Float64Array(e);
        return t > 0 && r.set(this.column(a).subarray(s), 0), r
      });
      this._arrays = i,
        this._cap = e,
        this._start = 0,
        this._len = t,
        this._uniformFrom = Math.max(0, this._uniformFrom - s),
        t > 0 && this.marks.length > 0 ? this._pruneMarks(i[0][0]): t === 0 && (this.marks.length = 0)
    }
  };
var he = Object.fromEntries(Le.map((n, e) => [n, e]));

export {In, Le, Qt, he, mt, qs};
