// Seitenleiste und Kopfleiste: „mehr Kennwerte“, Kurzinfo des Integrators, Prüfstand-Fenster, Diagramm-Ansicht.
import {g} from "./einstellungen.js";
import {Di, Pi} from "./zeitverlauf.js";
import {En, qi, xs, ys, Sn} from "./diagramme-weitere.js";
import {Te} from "./labor.js";

const $ = (id) => document.getElementById(id);

// Zusammenstellungen der Diagramme. Die Reihenfolge entspricht der Seite.
const DIAGRAMME = [
  ["zeit", "Zeitverlauf"], ["phase", "Phasenporträt"], ["energie", "Energie"], ["pole", "Pole"],
  ["stabilitaet", "Stabilität"], ["konvergenz", "Konvergenz"], ["daempfung", "Dämpfungsfälle"], ["vergroesserung", "Vergrößerungsfunktion"],
];
const BREIT = new Set(["zeit", "vergroesserung"]);
const VORLAGEN = {
  grundlagen: ["Grundlagen", ["zeit", "phase", "daempfung", "vergroesserung"]],
  numerik: ["Numerik", ["zeit", "energie", "stabilitaet", "konvergenz"]],
  alles: ["Alles", DIAGRAMME.map(([id]) => id)],
};
const STANDARD = "grundlagen";

function mehrKennwerte() {
  const knopf = $("btn-mehr"), liste = $("readouts");
  knopf.addEventListener("click", () => {
    const offen = liste.classList.toggle("zeigt-mehr");
    knopf.setAttribute("aria-expanded", String(offen));
    knopf.textContent = offen ? "weniger Kennwerte" : "mehr Kennwerte";
  });
}

// Zugeklappt zeigt der Integrator Verfahren und Stabilität am System.
const VERFAHREN = {rk4: "Runge-Kutta 4", newmark: "Newmark-β", hht: "HHT-α", central: "Zentrale Diff.", eulerSymplectic: "Euler sympl.", eulerExplicit: "Euler explizit"};
function integratorKurz() {
  const chip = $("chip-lab-sys"), ziel = $("lab-kurz");
  const setzen = () => {
    const stabil = chip.dataset.tone === "ok";
    ziel.textContent = `${VERFAHREN[g.lab.scheme] || g.lab.scheme} · ${stabil ? "stabil" : "instabil"}`;
    ziel.dataset.tone = stabil ? "ok" : "crit";
  };
  new MutationObserver(setzen).observe(chip, {attributes: true, childList: true, characterData: true, subtree: true});
  setzen();
}

// Ansicht: gewählte Diagramme zeigen, Platz neu verteilen, Auswahl in der URL halten.
function ansichtLesen() {
  const p = new URLSearchParams(location.search).get("ansicht");
  if (!p) return VORLAGEN[STANDARD][1];
  if (Object.hasOwn(VORLAGEN, p)) return VORLAGEN[p][1];
  const ids = [...new Set(p.split(","))].filter((id) => DIAGRAMME.some(([d]) => d === id));
  return ids.length ? ids : VORLAGEN[STANDARD][1];
}

function ansichtSchreiben(ids) {
  const vorlage = Object.entries(VORLAGEN).find(([, [, l]]) => l.length === ids.length && l.every((id) => ids.includes(id)));
  const url = new URL(location.href);
  if (vorlage && vorlage[0] === STANDARD) url.searchParams.delete("ansicht");
  else url.searchParams.set("ansicht", vorlage ? vorlage[0] : ids.join(","));
  history.replaceState(null, "", url);
  return vorlage ? vorlage[0] : null;
}

function anordnen(ids) {
  const scope = document.querySelector(".scope");
  const klein = DIAGRAMME.map(([id]) => id).filter((id) => ids.includes(id) && !BREIT.has(id));
  // Zeilenhöhen wie in der vollen Ansicht: Zeitverlauf etwas höher, Vergrößerungsfunktion etwas flacher.
  const zeilen = [];
  if (ids.includes("zeit")) zeilen.push("minmax(170px, 1.1fr)");
  // Kleine Diagramme in Zeilen zu höchstens drei; eine Zeile mit weniger teilt die Breite gleichmäßig.
  const spanne = new Map();
  for (let i = 0; i < klein.length; i += 3) {
    const zeile = klein.slice(i, i + 3);
    zeile.forEach((id) => spanne.set(id, 6 / zeile.length));
    zeilen.push("minmax(190px, 1fr)");
  }
  if (ids.includes("vergroesserung")) zeilen.push("minmax(170px, 0.95fr)");
  for (const [id] of DIAGRAMME) {
    const el = scope.querySelector(`[data-diagramm="${id}"]`);
    el.hidden = !ids.includes(id);
    if (!BREIT.has(id)) {
      el.classList.remove("span-2", "span-3", "span-6");
      el.classList.add(`span-${spanne.get(id) || 2}`);
    }
  }
  // Breite Fenster nutzen diese Zeilen (leiste.css), schmale behalten ihre eigene Anordnung.
  scope.classList.add("gewaehlt");
  scope.style.setProperty("--zeilen", ["auto", ...zeilen].join(" "));
}

function neuZeichnen() {
  Di(); Pi(); qi(); En(); xs(); ys(); Te(!0); Sn();
  window.dispatchEvent(new Event("resize"));
}

function ansicht() {
  const knopf = $("btn-ansicht"), feld = $("ansicht"), vorlagen = $("ansicht-vorlagen"), liste = $("ansicht-liste");
  let ids = ansichtLesen();
  const haken = new Map();
  const vorlageKnoepfe = new Map();

  const anwenden = (neu) => {
    ids = neu;
    const aktiv = ansichtSchreiben(ids);
    for (const [id, box] of haken) { box.checked = ids.includes(id); box.disabled = ids.length === 1 && box.checked; }
    for (const [id, b] of vorlageKnoepfe) b.setAttribute("aria-pressed", String(id === aktiv));
    anordnen(ids);
  };

  for (const [id, [name, auswahl]] of Object.entries(VORLAGEN)) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn btn--small"; b.textContent = name;
    b.addEventListener("click", () => { anwenden([...auswahl]); neuZeichnen(); });
    vorlagen.append(b); vorlageKnoepfe.set(id, b);
  }
  for (const [id, name] of DIAGRAMME) {
    const label = document.createElement("label"), box = document.createElement("input");
    box.type = "checkbox";
    box.addEventListener("change", () => {
      const neu = DIAGRAMME.map(([d]) => d).filter((d) => (d === id ? box.checked : ids.includes(d)));
      if (!neu.length) { box.checked = true; return; } // mindestens ein Diagramm bleibt
      anwenden(neu); neuZeichnen();
    });
    label.append(box, document.createTextNode(" " + name));
    liste.append(label); haken.set(id, box);
  }
  const zu = () => { feld.hidden = true; knopf.setAttribute("aria-expanded", "false"); };
  knopf.addEventListener("click", (e) => {
    e.stopPropagation();
    feld.hidden = !feld.hidden; knopf.setAttribute("aria-expanded", String(!feld.hidden));
    if (!feld.hidden) feld.style.left = `${Math.max(0, Math.min(knopf.offsetLeft, feld.parentElement.clientWidth - feld.offsetWidth))}px`;
  });
  document.addEventListener("click", (e) => { if (!feld.hidden && !feld.contains(e.target)) zu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !feld.hidden) { zu(); knopf.focus(); } });
  feld.addEventListener("focusout", (e) => { if (!feld.contains(e.relatedTarget) && e.relatedTarget !== knopf) zu(); });
  anwenden(ids);
}

function beispielHinweis() {
  const knopf = $("btn-hinweis"), text = $("beispiele-info");
  knopf.addEventListener("click", () => {
    text.hidden = !text.hidden;
    knopf.setAttribute("aria-expanded", String(!text.hidden));
  });
}

function leisteEinrichten() {
  beispielHinweis();
  mehrKennwerte();
  integratorKurz();
  ansicht();
}

export {leisteEinrichten};
