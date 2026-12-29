/**
 * Sonidos sintetizados (sin archivos): un toque suave por cada nombre revelado y un acorde para
 * el premio principal. Apagados por defecto; la persona los enciende y se recuerda.
 */

let ctx = null;

function audio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tono(frecuencia, en, dur, volumen = 0.08) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + en;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(frecuencia, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volumen, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sonidos = {
  /** Un nombre empieza a bajar. */
  revela() { tono(523.25, 0, 0.35); tono(659.25, 0.12, 0.35); },
  /** El nombre queda fijo; el premio principal suena con un acorde. */
  fija(principal) {
    if (principal) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tono(f, i * 0.08, 1.2, 0.07));
    else tono(783.99, 0, 0.5, 0.06);
  },
  /** Alguien entró a la sala: un brillo corto y bajito. */
  entra() { tono(880, 0, 0.18, 0.04); tono(1318.5, 0.07, 0.25, 0.035); },
  desbloquear() { audio(); },
};

const CLAVE = "lz-sonido";
const oyentes = new Set();
export function suscribirSonido(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }
export function sonidoActivo() {
  try { return localStorage.getItem(CLAVE) === "1"; } catch { return false; }
}
export function activarSonido(si) {
  try { localStorage.setItem(CLAVE, si ? "1" : "0"); } catch { /* solo para esta visita */ }
  oyentes.forEach((fn) => fn());
}
