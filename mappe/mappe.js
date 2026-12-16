/* Druckmappe: baut aus den Seitendaten eine druckfertige A4-Mappe (Variante „Kopfband“).
   Wird erst beim Klick auf „PDF“ geladen. Die Seite ruft PortfolioMappe.baue(...) und danach window.print().
   Derselbe Aufbau erzeugt beim Bau die feste Datei Portfolio_Yannik_Arnhold.pdf (werkzeug/mappe_pdf.cjs).
   Regeln: Bereiche in der Reihenfolge aus labels.yaml, darin nach Relevanz. Relevanz 4–5 ganze Seite, sonst halbe Seite.
   Kein innerHTML: alles über createElement und textContent. */
(function () {
  'use strict';
  const SVGNS = 'http://www.w3.org/2000/svg';
  const TEXTE = {
    de: { mappe: 'Projektportfolio', auswahl: 'Auswahl', alle: 'alle Projekte', projekte: 'Projekte', projekt: 'Projekt',
          sortiert: 'je Bereich nach Relevanz', erstellt: 'Erstellt am', worum: 'Worum es geht', ziel: 'Ziel',
          besonders: 'Besonderheiten', mehr: 'Video, 3D und alle Projekte', von: 'von', bildFolgt: 'Bild folgt' },
    en: { mappe: 'Project portfolio', auswahl: 'Selection', alle: 'all projects', projekte: 'projects', projekt: 'Project',
          sortiert: 'by field, then relevance', erstellt: 'Created on', worum: 'What it is', ziel: 'Goal',
          besonders: 'Highlights', mehr: 'Video, 3D and all projects', von: 'of', bildFolgt: 'Image to follow' }
  };

  function h(tag, klasse, text) {
    const e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text !== undefined && text !== null && text !== '') e.textContent = String(text);
    return e;
  }

  // QR-Code als SVG aus extern/qrcode.js (Kazuhiko Arase, MIT), ohne fremden Server.
  function qr(url) {
    const box = h('div', 'dm-qr');
    if (typeof window.qrcode !== 'function') return box;
    const q = window.qrcode(0, 'M');
    try {
      q.addData(url);
      q.make();
    } catch (e) {
      return box;   // Adresse zu lang für einen QR-Code: Feld bleibt leer
    }
    const n = q.getModuleCount();
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${n} ${n}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
    box.appendChild(svg);
    return box;
  }

  function bilderVon(projekt, max) {
    const liste = [];
    const dazu = (src) => { if (src && /\.(jpe?g|png|webp)$/i.test(src) && !liste.includes(src)) liste.push(src); };
    (projekt.medien || []).forEach((m) => {
      if (m.typ === 'bild') dazu(m.src);
      else if (m.typ === 'video' || m.typ === '3d' || m.typ === 'demo') dazu(m.vorschau);
      else if (m.typ === 'vergleich') { dazu(m.a && m.a.src); dazu(m.b && m.b.src); }
    });
    if (liste.length === 0) dazu(projekt.kachel);
    return liste.slice(0, max);
  }

  function bildblock(srcs, klasse, o) {
    const box = h('div', `${klasse} dm-n${srcs.length}`);
    if (srcs.length === 0) { box.classList.add('dm-leer'); box.appendChild(h('span', '', o.tx.bildFolgt)); return box; }
    srcs.forEach((src) => {
      const img = h('img');
      img.loading = 'eager';
      img.decoding = 'sync';
      img.alt = '';
      img.src = o.pfad(src);
      box.appendChild(img);
    });
    return box;
  }

  function steckbrief(projekt, kurz, o) {
    const st = projekt.steckbrief || {};
    const wrap = h('div', 'dm-steck');
    const feld = (titel, inhalt, breit) => {
      const f = h('div', breit ? 'dm-breit' : '');
      f.appendChild(h('h4', '', titel));
      f.appendChild(inhalt);
      wrap.appendChild(f);
    };
    feld(o.tx.worum, h('p', '', o.t(st.worum)));
    feld(o.tx.ziel, h('p', '', o.t(st.ziel)));
    const punkte = o.tListe(st.besonderheiten).slice(0, kurz ? 3 : 5);
    if (punkte.length) {
      const ul = h('ul');
      punkte.forEach((x) => ul.appendChild(h('li', '', x)));
      feld(o.tx.besonders, ul, true);
    }
    const frag = document.createDocumentFragment();
    frag.appendChild(wrap);
    const rahmen = [o.t(projekt.zeitraum), o.t(projekt.rahmen), o.t(projekt.art)].filter(Boolean).join(' · ');
    if (rahmen) frag.appendChild(h('p', 'dm-meta', rahmen));
    const labels = (projekt.labels || []).map((id) => o.labels.get(id))
      .filter((l) => l && (l.kategorie === 'faehigkeit' || l.kategorie === 'programm')).map((l) => o.t(l.text));
    if (labels.length) frag.appendChild(h('p', 'dm-chips', labels.join(' · ')));
    return frag;
  }

  function kopf(projekt, nr, bereich, gross, o) {
    const k = h('div', 'dm-kopf');
    const links = h('div');
    const kat = h('div', 'dm-kat', o.einzel ? o.t(bereich.text) : `${nr} · ${o.t(bereich.text)}`);
    kat.style.color = bereich.farbe || '#15181d';
    links.append(kat, h(gross ? 'h2' : 'h3', 'dm-titel', o.t(projekt.titel)), h('div', 'dm-unter', o.t(projekt.untertitel)));
    k.append(links, qr(o.projektUrl(projekt.id)));
    return k;
  }

  function blatt(bereich, o, fussRechts) {
    const s = h('section', 'dm-blatt');
    if (bereich) {
      const band = h('div', 'dm-band', o.t(bereich.text));
      band.style.background = bereich.farbe || '#15181d';
      s.appendChild(band);
    }
    const inhalt = h('div', 'dm-inhalt');
    s.appendChild(inhalt);
    const fuss = h('div', 'dm-fuss');
    fuss.append(h('span', '', `${o.name} · ${o.tx.mappe}${bereich ? ' · ' + o.t(bereich.text) : ''}`), h('span', '', fussRechts || o.urlKurz));
    s.appendChild(fuss);
    return { s, inhalt };
  }

  function kapitel(bereich, o) {
    const k = h('div', 'dm-kapitel');
    const punkt = h('i');
    punkt.style.background = bereich.farbe || '#15181d';
    k.append(punkt, h('span', '', o.t(bereich.text)));
    return k;
  }

  /* o: { gruppen:[{disziplin, projekte}], sprache, auswahl (Text oder ''), einzel (bool), name, stand,
          t, tListe, labels (Map), pfad, projektUrl(id), auswahlUrl, urlKurz } */
  function baue(o) {
    o.tx = TEXTE[o.sprache] || TEXTE.de;
    const wurzel = h('div', 'dm');
    wurzel.id = 'druckmappe';
    wurzel.lang = o.sprache;
    let nr = 0;
    const gesamt = o.gruppen.reduce((s, g) => s + g.projekte.length, 0);
    o.gruppen.forEach((g) => g.projekte.forEach((p) => { p.__nr = ++nr; }));

    if (!o.einzel) {
      const { s, inhalt } = blatt(null, o, `${o.tx.mehr}: ${o.urlKurz}`);
      s.classList.add('dm-deck');
      const k = h('div', 'dm-kopf');
      const links = h('div');
      links.append(h('h1', 'dm-name', o.name), h('div', 'dm-unter dm-gross', o.tx.mappe));
      k.append(links, qr(o.auswahlUrl));
      inhalt.append(k, h('div', 'dm-linie'));
      const info = h('p', 'dm-info');
      info.append(`${o.tx.auswahl}: `, h('b', '', o.auswahl || o.tx.alle), ` · ${gesamt} ${o.tx.projekte} · ${o.tx.sortiert}`,
        h('br'), `${o.tx.erstellt} ${o.stand} · ${o.urlKurz}`);
      inhalt.appendChild(info);
      const inh = h('div', 'dm-inh');
      o.gruppen.forEach((g) => {
        const kz = h('div', 'dm-ikat');
        const punkt = h('i');
        punkt.style.background = g.disziplin.farbe || '#15181d';
        kz.append(punkt, h('span', '', o.t(g.disziplin.text)), h('em', '', `${g.projekte.length}`));
        inh.appendChild(kz);
        g.projekte.forEach((p) => {
          const z = h('div', 'dm-izeile');
          z.append(h('span', '', p.__nr), h('span', '', o.t(p.titel)));
          inh.appendChild(z);
        });
      });
      inhalt.appendChild(inh);
      wurzel.appendChild(s);
    }

    o.gruppen.forEach((g) => {
      const bereich = g.disziplin;
      let erste = true;
      const voll = o.einzel ? g.projekte : g.projekte.filter((p) => Number(p.relevanz) >= 4);
      const halb = o.einzel ? [] : g.projekte.filter((p) => Number(p.relevanz) < 4);
      voll.forEach((p) => {
        const { s, inhalt } = blatt(bereich, o, o.einzel ? o.urlKurz : `${o.tx.projekt} ${p.__nr} ${o.tx.von} ${gesamt}`);
        if (erste && !o.einzel) inhalt.appendChild(kapitel(bereich, o));
        inhalt.append(kopf(p, p.__nr, bereich, true, o),
          bildblock(bilderVon(p, 3), 'dm-bild' + (erste && !o.einzel ? ' dm-kurz' : ''), o), steckbrief(p, false, o));
        wurzel.appendChild(s);
        erste = false;
      });
      for (let i = 0; i < halb.length; i += 2) {
        const { s, inhalt } = blatt(bereich, o);
        if (erste) inhalt.appendChild(kapitel(bereich, o));
        halb.slice(i, i + 2).forEach((p) => {
          const box = h('div', 'dm-halb');
          const raster = h('div', 'dm-hraster');
          const text = h('div');
          text.appendChild(steckbrief(p, true, o));
          raster.append(bildblock(bilderVon(p, 2), 'dm-hbild', o), text);
          box.append(kopf(p, p.__nr, bereich, false, o), raster);
          inhalt.appendChild(box);
        });
        wurzel.appendChild(s);
        erste = false;
      }
    });
    return wurzel;
  }

  // Wartet, bis Schrift und alle Bilder geladen sind, damit der Druck vollständig ist.
  async function bereit(wurzel) {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await Promise.all(Array.from(wurzel.querySelectorAll('img')).map((img) =>
      img.complete && img.naturalWidth ? Promise.resolve() : (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
  }

  window.PortfolioMappe = { baue, bereit };
})();
