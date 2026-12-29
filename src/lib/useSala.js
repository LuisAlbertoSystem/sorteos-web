import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import api from "../api/axios";
import { TIEMPOS, duracionFuncion, estadoFuncion } from "./lluvia";
import { mensajeError } from "./format";
import { useAhora, useSondeo } from "./hooks";

/** Identificador al azar de esta pestaña: solo sirve para contar cuántos miran. */
function visitante() {
  try {
    let v = sessionStorage.getItem("lz-visitante");
    if (!v) {
      v = crypto.randomUUID();
      sessionStorage.setItem("lz-visitante", v);
    }
    return v;
  } catch {
    return undefined;
  }
}

/** Una repetición pedida por el anfitrión vale solo si es reciente. */
const REPETICION_VALIDA_MS = 3 * 60 * 1000;

/**
 * Estado público de una sala, leído del servidor. La pantalla no calcula ni sortea nada: el
 * resultado ya está publicado y el guion (`estadoFuncion`) solo decide cuándo mostrarlo, desde un
 * instante común. Corrige la diferencia de reloj del equipo con la hora del servidor.
 *
 * @param rapido sondeo más seguido (pantalla de transmisión)
 * @param repetirDesdeMs repetición pedida por el anfitrión (opcional)
 */
export function useSala(id, { rapido = false, repetirDesdeMs = null } = {}) {
  const [v] = useState(visitante);
  const [s, setS] = useState(null);
  const [error, setError] = useState("");
  const [conexion, setConexion] = useState("ok");
  const [repeticion, setRepeticion] = useState(null);
  const version = useRef({ id: null, v: null }); // la lista que ya tengo, y de qué sala es
  const local = useAhora(250);

  // Si cambia la sala (la de la antena), se empieza de cero: ajuste durante el render, sin efecto
  const [idPrevio, setIdPrevio] = useState(id);
  if (id !== idPrevio) {
    setIdPrevio(id);
    setS(null);
    setError("");
    setRepeticion(null);
  }

  const cargar = useCallback(() => {
    if (id == null) return Promise.resolve();
    const lista = version.current.id === String(id) ? version.current.v : null;
    return api
      .get(`/sorteos/${id}/sala`, { params: { v, lista: lista || undefined } })
      .then(({ data }) => {
        if (String(data.sorteoId) !== String(id)) return;
        version.current = { id: String(id), v: data.listaVersion };
        // Si la lista no cambió, el servidor no la reenvía (ahorra datos con mucha gente mirando)
        setS((prev) => ({
          ...data,
          gotas: data.gotas ?? (prev?.sorteoId === data.sorteoId ? prev.gotas : []) ?? [],
          desfase: data.ahoraMs - Date.now(),
        }));
        setConexion("ok");
        setError("");
      })
      .catch((e) => {
        setConexion("reintentando");
        if (e?.response?.status === 404) setError(mensajeError(e, "No encontramos esta sala"));
      });
  }, [id, v]);
  useEffect(() => { cargar(); }, [cargar]);

  const estado = s?.estado;
  const ahora = local + (s?.desfase || 0);
  const resultados = useMemo(() => s?.resultados ?? [], [s]);
  const premios = Math.min(s?.cantidadGanadores || 1, resultados.length || s?.cantidadGanadores || 1);
  const suplentes = Math.max(0, resultados.length - premios);

  const repAnfitrion = repetirDesdeMs && s?.inicioFuncionMs && repetirDesdeMs > s.inicioFuncionMs
    && ahora - repetirDesdeMs < REPETICION_VALIDA_MS ? repetirDesdeMs : null;
  const inicio = repeticion ?? repAnfitrion ?? s?.inicioFuncionMs ?? null;
  // Un sorteo terminado sin instante de función (manual o anterior a la sala) se ve ya revelado
  const funcion = estado === "FINALIZADO" && resultados.length
    ? estadoFuncion(inicio == null ? duracionFuncion(premios, suplentes) : ahora - inicio, premios, suplentes)
    : null;
  const enFuncion = Boolean(funcion && funcion.etapa !== "fin");

  // ---------- La Yapa: premio extra que sale del MISMO sorteo, revelado aparte por el anfitrión ----------
  const yapa = useMemo(() => s?.yapa ?? [], [s]);
  const premiosPuestos = useMemo(() => s?.premiosPuestos ?? [], [s]);
  const yapaRevelada = Boolean(s?.yapaRevelada);
  const yapaPendiente = estado === "FINALIZADO" && (s?.yapas || 0) > 0 && !yapaRevelada;
  // Quien ya estaba mirando ve la revelación animada; quien llega después la ve ya fija en el podio
  const [yapaVista, setYapaVista] = useState({ id: null, revelada: false, desde: null });
  if (s && yapaVista.id !== s.sorteoId) {
    setYapaVista({ id: s.sorteoId, revelada: yapaRevelada, desde: null });
  } else if (s && !yapaVista.revelada && yapaRevelada) {
    setYapaVista({ id: s.sorteoId, revelada: true, desde: local });
  }
  const yapaMs = yapaVista.desde != null ? local - yapaVista.desde : null;
  const yapaPaso = yapaMs != null && yapa.length ? Math.floor(yapaMs / TIEMPOS.porPremioMs) : null;
  const yapaFoco = yapaPaso != null && yapaPaso < yapa.length
    ? { r: yapa[yapaPaso], avance: (yapaMs % TIEMPOS.porPremioMs) / TIEMPOS.porPremioMs }
    : null;
  // Mientras la Yapa sale, el podio la muestra solo hasta la que ya pasó por el foco
  const yapaFija = yapaPaso == null ? yapa : yapa.slice(0, Math.min(yapaPaso, yapa.length));

  const cada = estado === "CERRADO" ? 1500
    : yapaPendiente && !enFuncion ? 2000
    : enFuncion ? 3000
      : estado === "ACTIVO" ? (rapido ? 2000 : s?.acceso === "GRATIS" ? 3000 : 5000)
        : rapido ? 3000 : 8000;
  useSondeo(cargar, cada, id != null && Boolean(s) && estado !== "CANCELADO");

  return {
    s, error, conexion, ahora, estado, resultados, premios, suplentes, funcion, enFuncion, inicio,
    premiosPuestos, yapa: yapaFija, yapaFoco, yapaPendiente,
    repetir: () => setRepeticion(ahora + 1500), repitiendo: repeticion !== null || repAnfitrion !== null, recargar: cargar,
  };
}
