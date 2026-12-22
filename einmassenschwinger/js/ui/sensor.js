// Bewegungssensor des Handys als Fußpunkterregung.
import {g} from "./einstellungen.js";
import {de, ie, zt} from "./bedienung.js";

// Die gewählte Sensorachse liefert die Fußpunktbeschleunigung ü. Der letzte Messwert gilt bis zum nächsten Sensorereignis.
var ms = n => {
    let e = n.acceleration, t = e ? e[g.sensor.axis]: null;
    g.sensor.accel = Number.isFinite(t) ? t: 0
  };
async function wi() {
    de("<b>Handy-Sensor:</b> Zugriff wird angefragt \u2026");
    try{
      if (typeof DeviceMotionEvent.requestPermission == "function" && await DeviceMotionEvent.requestPermission() !== "granted") {
        de("<b>Handy-Sensor:</b> Zugriff auf den Bewegungssensor wurde verweigert.");
        return
      }
    }catch{
      de("<b>Handy-Sensor:</b> in dieser Umgebung nicht verf\xFCgbar (die Berechtigungsabfrage schlug fehl \u2013 im Artifact gesperrt, Standalone-Datei \xFCber HTTPS auf dem Handy \xF6ffnen).");
      return
    }
    if (!await new Promise(e => {
      let t = s => {
        s.acceleration && Number.isFinite(s.acceleration.x) && (window.removeEventListener("devicemotion", t), e(!0))
      };
      window.addEventListener("devicemotion", t),
        setTimeout(() => {
        window.removeEventListener("devicemotion", t), e(!1)
      }, 1500)
    })) {
      de("<b>Handy-Sensor:</b> in dieser Umgebung nicht verf\xFCgbar \u2013 kein Bewegungssensor oder kein Zugriff (im Artifact gesperrt). Die Standalone-Datei \xFCber HTTPS auf dem Handy \xF6ffnen.");
      return
    }
    g.sensor.active = !0,
      g.sensor.accel = 0,
      window.addEventListener("devicemotion", ms),
      ie.setAttribute("aria-pressed", "true"),
      de(),
      zt("sensor")
  }
function fs() {
    g.sensor.active && (g.sensor.active = !1,
      g.sensor.accel = 0,
      window.removeEventListener("devicemotion", ms),
      ie && ie.setAttribute("aria-pressed", "false"),
      de(null),
      g.exc === "sensor" && (g.exc = "force"))
  }

export {fs, wi};
