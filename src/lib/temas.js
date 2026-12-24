/**
 * Motor de temas por temporada. Solo cambia el aspecto (colores, decoración, el atuendo de XENO y
 * una frase): nunca toca la lógica del juego ni el resultado. La fecha se toma en la hora del Perú
 * (America/Lima), así todos ven el mismo tema aunque su celular tenga otra zona horaria.
 */

export const TEMAS = {
  NINGUNO: { id: "NINGUNO", nombre: "Identidad normal", frase: "", decor: null, atuendo: null },
  NAVIDAD: {
    id: "NAVIDAD", nombre: "Navidad intergaláctica", frase: "Navidad intergaláctica", decor: "nieve", atuendo: "gorro",
    saludo: "¡Feliz Navidad, terrícola!",
  },
  ANIO_NUEVO: {
    id: "ANIO_NUEVO", nombre: "Año Nuevo", frase: "Año Nuevo en órbita", decor: "chispas", atuendo: "lentes",
    saludo: "¡Feliz año nuevo, terrícola!",
  },
  SAN_VALENTIN: {
    id: "SAN_VALENTIN", nombre: "San Valentín", frase: "Amor de otro planeta", decor: "corazones", atuendo: "corazones",
    saludo: "¡Feliz día del amor!",
  },
  SEMANA_SANTA: {
    id: "SEMANA_SANTA", nombre: "Semana Santa", frase: "Semana Santa", decor: null, atuendo: null,
    saludo: "¡Hola, terrícola!",
  },
  DIA_MADRE: {
    id: "DIA_MADRE", nombre: "Día de la Madre", frase: "Para todas las mamás del universo", decor: "petalos", atuendo: "flor",
    saludo: "¡Feliz día, mamá!",
  },
  DIA_PADRE: {
    id: "DIA_PADRE", nombre: "Día del Padre", frase: "Para todos los papás del universo", decor: null, atuendo: "corbata",
    saludo: "¡Feliz día, papá!",
  },
  FIESTAS_PATRIAS: {
    id: "FIESTAS_PATRIAS", nombre: "Fiestas Patrias", frase: "¡Felices Fiestas Patrias!", decor: "confeti", atuendo: "chullo",
    saludo: "¡Felices Fiestas Patrias!",
  },
  HALLOWEEN: {
    id: "HALLOWEEN", nombre: "Halloween y Canción Criolla", frase: "Noche de otro mundo", decor: "murcielagos", atuendo: "calabaza",
    saludo: "¡Buuu! ¡Hola, terrícola!",
  },
  DEPORTES: {
    id: "DEPORTES", nombre: "Gran partido", frase: "Día de partido", decor: "confeti", atuendo: "pelota",
    saludo: "¡Vamos con todo!",
  },
  ANIVERSARIO: {
    id: "ANIVERSARIO", nombre: "Aniversario", frase: "¡Es nuestro aniversario!", decor: "chispas", atuendo: "lentes",
    saludo: "¡Gracias por estar aquí!",
  },
};

/** Año, mes (1-12) y día en Lima. */
export function fechaLima(ms = Date.now()) {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(ms));
  const v = Object.fromEntries(partes.map((p) => [p.type, p.value]));
  return { anio: Number(v.year), mes: Number(v.month), dia: Number(v.day) };
}

/** Domingo de Pascua (algoritmo de Meeus/Jones/Butcher, calendario gregoriano). */
export function pascua(anio) {
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return { mes, dia };
}

/** El n-ésimo domingo de un mes (n = 1, 2, 3…). */
export function domingo(anio, mes, n) {
  const primero = new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay();
  return 1 + ((7 - primero) % 7) + (n - 1) * 7;
}

const diaDelAnio = (anio, mes, dia) => Math.round((Date.UTC(anio, mes - 1, dia) - Date.UTC(anio, 0, 1)) / 86400000);

/** El tema que toca por calendario en una fecha de Lima. */
export function temaDeFecha({ anio, mes, dia }) {
  const hoy = diaDelAnio(anio, mes, dia);
  const entre = (m1, d1, m2, d2) => hoy >= diaDelAnio(anio, m1, d1) && hoy <= diaDelAnio(anio, m2, d2);

  if (entre(12, 27, 12, 31) || entre(1, 1, 1, 2)) return "ANIO_NUEVO";
  if (entre(12, 1, 12, 26)) return "NAVIDAD";
  if (entre(2, 7, 2, 14)) return "SAN_VALENTIN";
  const p = pascua(anio);
  const domPascua = diaDelAnio(anio, p.mes, p.dia);
  if (hoy >= domPascua - 7 && hoy <= domPascua) return "SEMANA_SANTA";
  const madre = domingo(anio, 5, 2);
  if (mes === 5 && dia >= madre - 3 && dia <= madre) return "DIA_MADRE";
  const padre = domingo(anio, 6, 3);
  if (mes === 6 && dia >= padre - 3 && dia <= padre) return "DIA_PADRE";
  if (entre(7, 20, 7, 31)) return "FIESTAS_PATRIAS";
  if (entre(10, 25, 10, 31)) return "HALLOWEEN";
  return "NINGUNO";
}

/**
 * El tema que se ve ahora. `ajustes.tema` es AUTO (calendario) o uno elegido por el anfitrión, que
 * el servidor ya devuelve como AUTO cuando venció su «hasta».
 */
export function temaVigente(ajustes, ms = Date.now()) {
  const elegido = ajustes?.tema;
  const id = elegido && elegido !== "AUTO" && TEMAS[elegido] ? elegido : temaDeFecha(fechaLima(ms));
  const t = TEMAS[id];
  return ajustes?.temaTexto && id !== "NINGUNO" ? { ...t, frase: ajustes.temaTexto } : t;
}
