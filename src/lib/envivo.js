import { useEffect, useSyncExternalStore } from "react";
import api from "../api/axios";

/**
 * Ajustes públicos de la transmisión (sala en antena, QR, pausa, tema…). Una sola lectura
 * compartida por toda la página; cada pantalla pide la frecuencia que necesita.
 */
let actual = null;
const oyentes = new Set();
const pedidos = new Map(); // id → ms
let temporizador = null;

function avisar() { oyentes.forEach((fn) => fn()); }

export function leerEnVivo() {
  return api.get("/en-vivo").then(({ data }) => { actual = data; avisar(); return data; }).catch(() => actual);
}

/** Para el panel: aplica al instante lo que devolvió el servidor al guardar. */
export function fijarEnVivo(data) { actual = data; avisar(); }

function reprogramar() {
  clearInterval(temporizador);
  if (!pedidos.size) return;
  const cada = Math.min(...pedidos.values());
  temporizador = setInterval(() => { if (document.visibilityState === "visible") leerEnVivo(); }, cada);
}

let siguiente = 0;
export function useEnVivo(cada = 15000) {
  const datos = useSyncExternalStore((fn) => { oyentes.add(fn); return () => oyentes.delete(fn); }, () => actual);
  useEffect(() => {
    const id = ++siguiente;
    pedidos.set(id, cada);
    if (!actual) leerEnVivo();
    reprogramar();
    return () => { pedidos.delete(id); reprogramar(); };
  }, [cada]);
  return datos;
}
