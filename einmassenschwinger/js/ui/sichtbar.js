// Merkt sich, welche Diagramme die gewählte Ansicht zeigt. Ausgeblendete werden nicht neu gezeichnet.
const karten = new Map();

function sichtbar(name) {
  let el = karten.get(name);
  if (el === undefined) { el = document.querySelector(`[data-diagramm="${name}"]`); karten.set(name, el); }
  return !el || !el.hidden;
}

export {sichtbar};
