import axios from "axios";
import { API_ORIGIN } from "../api/axios";
import { getToken } from "./sesion";

/**
 * Participación sin cuenta en salas gratuitas. Guardamos en este navegador: un identificador al
 * azar (para que el mismo celular con el mismo alias sea la misma persona), el último alias y la
 * sesión de invitado. La sesión de invitado va aparte de la de la cuenta: no abre «Mi cuenta».
 */

const K_DISP = "lz-dispositivo";
const K_ALIAS = "lz-alias";
const K_TOKEN = "lz-invitado";
const K_PART = "lz-participaciones";

function leer(clave) {
  try { return localStorage.getItem(clave); } catch { return null; }
}
function escribir(clave, valor) {
  try { localStorage.setItem(clave, valor); } catch { /* modo privado: vale solo esta visita */ }
}

export function dispositivo() {
  let d = leer(K_DISP);
  if (!d || !/^[A-Za-z0-9-]{16,64}$/.test(d)) {
    d = (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`).slice(0, 64);
    escribir(K_DISP, d);
  }
  return d;
}

export const aliasGuardado = () => leer(K_ALIAS) || "";

// Se guarda el último leído: useSyncExternalStore necesita la misma referencia si nada cambió
let cache = { raw: null, obj: {} };
function participaciones() {
  const raw = leer(K_PART) || "{}";
  if (raw !== cache.raw) {
    try { cache = { raw, obj: JSON.parse(raw) }; } catch { cache = { raw, obj: {} }; }
  }
  return cache.obj;
}

/** Mi participación en una sala, si entré desde este navegador. */
export function participacion(sorteoId) {
  return participaciones()[String(sorteoId)] || null;
}

const oyentes = new Set();
export function suscribirParticipacion(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }

function guardar(r) {
  const todas = { ...participaciones() };
  todas[String(r.sorteoId)] = { numero: r.numero, alias: r.alias, en: Date.now() };
  // Solo las últimas 30 salas: no llenamos el celular
  const ordenadas = Object.entries(todas).sort((a, b) => b[1].en - a[1].en).slice(0, 30);
  escribir(K_PART, JSON.stringify(Object.fromEntries(ordenadas)));
  if (r.invitado) {
    escribir(K_TOKEN, r.token);
    escribir(K_ALIAS, r.alias);
  }
  oyentes.forEach((fn) => fn());
}

/**
 * Entra a la sala. Si hay una cuenta abierta entra con ella; si no, como invitado con su alias.
 * Repetir la llamada es seguro: el servidor devuelve el mismo número.
 */
export async function unirse(sorteoId, alias) {
  const cuenta = getToken();
  const token = cuenta || leer(K_TOKEN);
  const cuerpo = { alias: alias?.trim() || null, dispositivo: dispositivo() };
  // Sin el interceptor de la cuenta: aquí elegimos a mano qué sesión se envía
  const enviar = (t) => axios.post(`${API_ORIGIN}/api/sorteos/${sorteoId}/unirse`, cuerpo, {
    timeout: 15000,
    headers: t ? { Authorization: `Bearer ${t}` } : {},
  });
  let data;
  try {
    ({ data } = await enviar(token));
  } catch (e) {
    // Una sesión de invitado vencida no es un problema: el mismo celular recupera su número
    if (e?.response?.status === 401 && !cuenta) ({ data } = await enviar(null));
    else throw e;
  }
  guardar(data);
  return data;
}
