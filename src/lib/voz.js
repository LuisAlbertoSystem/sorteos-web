/**
 * La voz de XENO: síntesis del propio navegador (sin archivos ni servicios externos). Solo se usa
 * donde el anfitrión la activa (la pantalla de transmisión) y nunca dice algo que no esté ya en
 * pantalla.
 */
let vozElegida = null;

function elegirVoz() {
  if (vozElegida || !window.speechSynthesis) return vozElegida;
  const voces = window.speechSynthesis.getVoices();
  vozElegida = voces.find((v) => v.lang === "es-PE")
    || voces.find((v) => v.lang === "es-419" || v.lang === "es-MX" || v.lang === "es-US")
    || voces.find((v) => v.lang?.startsWith("es"))
    || null;
  return vozElegida;
}

export function hablar(texto, { prioridad = false } = {}) {
  const s = window.speechSynthesis;
  if (!s || !texto) return;
  if (prioridad) s.cancel();
  else if (s.speaking || s.pending) return; // no amontonamos frases: mejor callar una
  const u = new SpeechSynthesisUtterance(texto);
  const v = elegirVoz();
  if (v) u.voice = v;
  u.lang = v?.lang || "es-PE";
  u.rate = 1.05;
  u.pitch = 1.35; // un poco más agudo: es un alien simpático
  s.speak(u);
}

export function callar() { window.speechSynthesis?.cancel(); }
