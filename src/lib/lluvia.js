/**
 * Guion de la función «Lluvia de nombres». Código puro: no sortea nada.
 *
 * El resultado ya existe y es verificable antes de que empiece la función. El guion solo decide
 * CUÁNDO se muestra cada posición, a partir de un instante común que publica el servidor
 * (`inicioFuncionMs`). Así todos ven lo mismo al mismo tiempo, quien llega tarde entra en el
 * punto exacto y «Ver de nuevo» repite la misma función.
 *
 * Reglas de honestidad:
 *  - No hay «casi ganas»: el foco va directo a cada ganador, nunca se detiene en otro nombre.
 *  - El orden (del último premio al primero) se anuncia en pantalla.
 *  - Los suplentes aparecen juntos al final, rotulados como suplentes.
 */

export const TIEMPOS = {
  /** Lluvia sola, antes del primer nombre. */
  introMs: 5000,
  /** Cada premio: el nombre baja, se ilumina y queda fijo. */
  porPremioMs: 4500,
  /** Pausa antes de mostrar los suplentes. */
  suplentesMs: 2500,
};

export function duracionFuncion(premios, suplentes) {
  return TIEMPOS.introMs + premios * TIEMPOS.porPremioMs + (suplentes > 0 ? TIEMPOS.suplentesMs : 0);
}

/** Del último premio al principal: 3.º, 2.º, 1.º. */
export function ordenRevelacion(premios) {
  return Array.from({ length: premios }, (_, i) => premios - i);
}

/**
 * Estado de la función a los `ms` de su inicio (negativo = aún no empieza).
 * @returns {{ etapa: "espera"|"lluvia"|"revela"|"fin", reveladas: number[], foco: null|{posicion:number, avance:number}, suplentesVisibles: boolean }}
 */
export function estadoFuncion(ms, premios, suplentes) {
  if (ms < 0) return { etapa: "espera", reveladas: [], foco: null, suplentesVisibles: false };
  if (ms < TIEMPOS.introMs) return { etapa: "lluvia", reveladas: [], foco: null, suplentesVisibles: false };
  const orden = ordenRevelacion(premios);
  const t = ms - TIEMPOS.introMs;
  const paso = Math.floor(t / TIEMPOS.porPremioMs);
  if (paso < premios) {
    return {
      etapa: "revela",
      reveladas: orden.slice(0, paso),
      foco: { posicion: orden[paso], avance: (t % TIEMPOS.porPremioMs) / TIEMPOS.porPremioMs },
      suplentesVisibles: false,
    };
  }
  const despues = t - premios * TIEMPOS.porPremioMs;
  const suplentesVisibles = suplentes > 0 && despues >= TIEMPOS.suplentesMs;
  return { etapa: suplentes === 0 || suplentesVisibles ? "fin" : "revela", reveladas: orden, foco: null, suplentesVisibles };
}

/**
 * Probabilidad real de ganar al menos un premio con `mios` números de `total`, sin reposición:
 * 1 − C(total − mios, premios) / C(total, premios), como producto para no desbordar.
 */
export function probabilidad(mios, total, premios) {
  if (mios <= 0 || total <= 0 || premios <= 0) return 0;
  if (premios >= total || mios + premios > total) return 1;
  let pierde = 1;
  for (let i = 0; i < premios; i++) pierde *= (total - mios - i) / (total - i);
  return 1 - pierde;
}

/** «0,8 %», «12 %», «menos de 0,1 %». Nunca redondea a 0 ni a 100 por engaño. */
export function porcentaje(p) {
  if (p <= 0) return "0 %";
  if (p >= 1) return "100 %";
  const v = p * 100;
  if (v < 0.1) return "menos de 0,1 %";
  if (v > 99.9) return "más de 99,9 %";
  return `${v.toFixed(v < 10 ? 1 : 0).replace(".", ",")} %`;
}

/** «1.er», «2.º», «3.er»… */
export function ordinal(n) {
  return n === 1 || n === 3 ? `${n}.er` : `${n}.º`;
}

const MAX_GOTAS = 48;

function huella(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Gotas de la lluvia: cada número vendido es una gota con el nombre de su dueño (quien tiene 3
 * números cae 3 veces). Con muchas, se muestra una muestra proporcional y se dice cuántas son.
 * Posición y velocidad salen de una huella del nombre: iguales en todas las pantallas.
 */
export function gotasDe(personas) {
  const todas = [];
  for (const p of personas) for (let i = 0; i < p.numeros; i++) todas.push(p.nombre);
  const total = todas.length;
  const paso = Math.max(1, total / MAX_GOTAS);
  const gotas = [];
  for (let k = 0; k < Math.min(MAX_GOTAS, total); k++) {
    const i = Math.floor(k * paso);
    const nombre = todas[i];
    const h = huella(`${nombre}|${i}`);
    const dur = 7 + (h % 600) / 100;
    gotas.push({
      clave: `${nombre}-${i}`,
      nombre,
      x: 4 + ((h >>> 8) % 9200) / 100,
      dur,
      retraso: -((h >>> 4) % Math.round(dur * 100)) / 100,
      tam: (h >>> 16) % 3,
      y: 4 + ((h >>> 12) % 80),
    });
  }
  return { gotas, total };
}
