import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import EntrarGratis from "../components/sala/EntrarGratis";
import { useSala } from "../lib/useSala";
import { useEnVivo } from "../lib/envivo";
import { temaVigente } from "../lib/temas";
import { participacion, suscribirParticipacion } from "../lib/invitado";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Eye, RotateCcw, ShieldCheck, Trophy, Users, Volume2, VolumeX } from "lucide-react";
import api from "../api/axios";
import Escenario from "../components/sala/Escenario";
import Reacciones from "../components/sala/Reacciones";
import Compartir from "../components/sala/Compartir";
import { Aviso, Esqueleto } from "../components/ui";
import { ordinal, porcentaje, probabilidad } from "../lib/lluvia";
import { activarSonido, sonidoActivo, sonidos, suscribirSonido } from "../lib/sonido";
import { numeroTxt, plural, restante } from "../lib/format";
import { useSesion, useSondeo } from "../lib/hooks";

/**
 * Sala en vivo. Todo lo que se ve sale del estado público del servidor: la pantalla no calcula
 * ni sortea nada. Antes del cierre muestra los números vendidos y la probabilidad real; después,
 * la función sincronizada que reproduce el resultado ya publicado y verificable.
 */
export default function Sala() {
  const { id } = useParams();
  const { logueado } = useSesion();
  const enVivo = useEnVivo(10000);
  const enAntena = enVivo?.sorteoEnAntena != null && String(enVivo.sorteoEnAntena) === String(id);
  const tema = temaVigente(enVivo);
  const { s, error, conexion, ahora, estado, resultados, premios, suplentes, funcion, enFuncion, inicio, repetir, repitiendo } =
    useSala(id, { repetirDesdeMs: enAntena ? enVivo?.repetirDesdeMs : null });
  const [vendidos, setVendidos] = useState([]);
  const [misNumeros, setMisNumeros] = useState([]);
  const sonido = useSyncExternalStore(suscribirSonido, sonidoActivo);
  const gratis = s?.acceso === "GRATIS";
  const yo = useSyncExternalStore(suscribirParticipacion, () => participacion(id));

  // Antes del cierre no hay nombres: la lluvia es de los números ya vendidos
  const cargarMapa = useCallback(() => {
    api.get(`/sorteos/${id}/mapa`).then(({ data }) => {
      const lista = [];
      for (let n = 0; n < data.estados.length; n++) if (data.estados[n] === "V") lista.push(n);
      setVendidos(lista);
    }).catch(() => {});
  }, [id]);
  useEffect(() => { if (estado === "ACTIVO" && !gratis) cargarMapa(); }, [estado, gratis, cargarMapa]);
  useSondeo(cargarMapa, 10000, estado === "ACTIVO" && !gratis);

  useEffect(() => {
    if (!logueado) return;
    api.get("/boletos/mis-boletos")
      .then((r) => setMisNumeros(r.data.filter((b) => String(b.sorteoId) === String(id) && b.estado === "VENDIDO").map((b) => b.numero)))
      .catch(() => {});
  }, [id, logueado, estado]);
  const mios = useMemo(() => new Set(yo ? [...misNumeros, yo.numero] : misNumeros), [misNumeros, yo]);

  const total = s?.totalNumeros || 1;
  const personas = useMemo(() => {
    if (!s) return [];
    if (s.estado === "ACTIVO" && s.acceso !== "GRATIS") return vendidos.map((n) => ({ nombre: numeroTxt(n, s.totalNumeros), numeros: 1 }));
    return s.gotas;
  }, [s, vendidos]);

  // Sonidos al empezar cada nombre y al fijarlo
  const ultimoFoco = useRef(null);
  const ultimasReveladas = useRef(0);
  useEffect(() => {
    if (!sonido || !funcion) return;
    const f = funcion.foco?.posicion ?? null;
    if (f !== null && f !== ultimoFoco.current) sonidos.revela();
    if (funcion.reveladas.length > ultimasReveladas.current) sonidos.fija(funcion.reveladas.at(-1) === 1);
    ultimoFoco.current = f;
    ultimasReveladas.current = funcion.reveladas.length;
  });

  if (error && !s) {
    return (
      <div className="marco pagina pila-g">
        <Aviso tipo="error">{error}</Aviso>
        <Link to="/" className="btn" style={{ alignSelf: "flex-start" }}><ArrowLeft size={16} /> Volver</Link>
      </div>
    );
  }
  if (!s) {
    return <div className="marco pagina pila-g"><Esqueleto alto={40} ancho="50%" /><Esqueleto alto={460} /></div>;
  }

  const lluvia = s.modalidad === "LLUVIA";
  const msRonda = s.rondaFaroMs != null ? s.rondaFaroMs - ahora : null;
  const misVendidos = mios.size;
  const chance = misVendidos ? probabilidad(misVendidos, Math.max(s.vendidos, misVendidos), s.cantidadGanadores) : 0;
  const reveladoHasta = funcion ? (funcion.etapa === "fin" ? Infinity : funcion.reveladas.length) : 0;

  let encima = null;
  if (estado === "ACTIVO" && gratis) {
    const msCierre = s.cierreMs != null ? s.cierreMs - ahora : null;
    encima = (
      <Grande
        arriba={msCierre != null && msCierre > 0 ? `Se cierra en ${restante(msCierre)}` : "Inscripciones abiertas"}
        cifra={plural(s.personas, "persona", "personas")}
        abajo={`Cuando se cierre la lista, aquí caerán los nombres y se ${s.cantidadGanadores === 1 ? "revelará el ganador" : `revelarán los ${s.cantidadGanadores} premios`} en vivo.`}
      />
    );
  } else if (estado === "ACTIVO") {
    encima = (
      <Grande
        arriba="Ventas abiertas"
        cifra={plural(s.vendidos, "número", "números")}
        abajo={`Cuando se cierre la lista, aquí caerán los nombres y se ${s.cantidadGanadores === 1 ? "revelará el ganador" : `revelarán los ${s.cantidadGanadores} premios`} en vivo.`}
      />
    );
  } else if (estado === "CERRADO") {
    encima = msRonda != null && msRonda > 0 ? (
      <Grande arriba={`Lista sellada · ${plural(s.personas, "persona", "personas")}`} cifra={restante(msRonda)} abajo={`El azar lo pone el faro público drand, ronda n.º ${s.rondaFaro}. Nadie lo conoce antes, ni nosotros.`} />
    ) : (
      <Grande arriba="Llegó la señal del faro" cifra="Calculando…" abajo="Con la fórmula pública, igual para todos" />
    );
  } else if (estado === "CANCELADO") {
    encima = <Grande arriba="Sorteo cancelado" cifra="Sin función" abajo="Si pagaste, te devolveremos el dinero." />;
  } else if (funcion?.etapa === "espera") {
    encima = <Grande arriba="La función empieza en" cifra={String(Math.max(1, Math.ceil((inicio - ahora) / 1000)))} abajo="Todos la ven al mismo tiempo" />;
  } else if (funcion?.etapa === "lluvia" && premios > 1) {
    encima = <p className="pastilla-latido">Se revelan del {ordinal(premios)} al 1.er premio</p>;
  }

  return (
    <main className="marco pagina">
      <div className="fila-sep" style={{ marginBottom: 16 }}>
        <Link to={gratis ? "/" : `/sorteos/${id}`} className="btn btn-chico btn-fantasma"><ArrowLeft size={15} /> {gratis ? "Inicio" : "Ver el sorteo"}</Link>
        <button className="btn btn-chico" aria-pressed={sonido} onClick={() => { activarSonido(!sonido); if (!sonido) sonidos.desbloquear(); }}>
          {sonido ? <Volume2 size={15} /> : <VolumeX size={15} />} {sonido ? "Sonido activado" : "Activar sonido"}
        </button>
      </div>

      <div className="cabeza" style={{ marginTop: 0 }}>
        <div>
          <span className="etq">
            {lluvia ? "Lluvia de nombres · en vivo" : "Sorteo en vivo"}
            {gratis && <> · gratis · código <span className="mono" style={{ color: "var(--ink)" }}>{s.codigo}</span></>}
          </span>
          <h1 style={{ fontSize: "clamp(28px,3.6vw,44px)" }}>{s.titulo}</h1>
          <p className="fila" style={{ gap: 14, flexWrap: "wrap", marginTop: 8, fontSize: 14 }}>
            {s.premio && <span className="fila" style={{ gap: 6 }}><Trophy size={15} color="var(--amber)" /> {s.premio}</span>}
            {estado !== "ACTIVO" && <span className="fila mono" style={{ gap: 6 }}><Users size={15} /> {plural(s.personas, "participante", "participantes")}</span>}
            <span className="fila mono" style={{ gap: 6 }}><Eye size={15} /> {s.espectadores} mirando</span>
            {conexion !== "ok" && <span style={{ color: "var(--red)" }}>Reconectando…</span>}
          </p>
        </div>
      </div>

      {enAntena && (enVivo.pausa || enVivo.emergencia) && (
        <div className="aviso-vivo" role="status">
          {enVivo.emergencia
            ? "Pausa técnica. El resultado no cambia: cuando volvamos, verás exactamente el mismo."
            : enVivo.mensajePausa || "Volvemos en un momento."}
        </div>
      )}

      {gratis && (estado === "ACTIVO" || yo) && (
        <div style={{ marginBottom: 18 }}>
          <EntrarGratis sala={s} tema={tema} abierta={estado === "ACTIVO"} />
        </div>
      )}

      <div className="sala">
        <div className="pila-g">
          <Escenario
            personas={personas}
            funcion={funcion}
            resultados={resultados}
            premios={premios}
            total={total}
            mios={mios}
            apagado={estado === "CERRADO" || estado === "CANCELADO"}
            encima={encima}
          />
          {funcion?.etapa === "fin" && (
            <div className="fila" style={{ gap: 10, flexWrap: "wrap" }}>
              <button className="btn" onClick={repetir}><RotateCcw size={15} /> Ver de nuevo</button>
              <Link to={`/sorteos/${id}/verificar`} className="btn btn-senal"><ShieldCheck size={16} /> Verificar el resultado</Link>
            </div>
          )}
          {repitiendo && enFuncion && <p className="tenue" style={{ fontSize: 13 }}>Repetición: es el mismo resultado, mostrado otra vez.</p>}
          <Reacciones sorteoId={id} recientes={s.reacciones} />
        </div>

        <aside className="pila-g">
          {misVendidos > 0 && (
            <div className="panel panel-p pila" style={{ gap: 6 }}>
              <span className="etq">Tu participación</span>
              <p style={{ color: "var(--ink)", fontSize: 16 }}>Tienes {plural(misVendidos, "número", "números")} en {lluvia ? "la lluvia" : "el sorteo"}</p>
              {estado !== "FINALIZADO" && (
                <p style={{ fontSize: 14 }}>
                  Probabilidad de ganar {s.cantidadGanadores > 1 ? "al menos un premio" : "el premio"}
                  {estado === "ACTIVO" ? ", con lo vendido ahora" : ""}: <strong className="mono" style={{ color: "var(--ink)" }}>{porcentaje(chance)}</strong>
                </p>
              )}
            </div>
          )}

          {estado === "ACTIVO" && !gratis && (
            <Link to={`/sorteos/${id}`} className="btn btn-senal btn-grande btn-bloque">Elegir mis números</Link>
          )}

          <div className="panel panel-p pila" style={{ gap: 10 }}>
            <h2 style={{ fontSize: 18 }}>{s.cantidadGanadores === 1 ? "Premio" : "Premios"}</h2>
            <ol className="lista-premios">
              {Array.from({ length: s.cantidadGanadores }, (_, i) => i + 1).map((pos) => {
                const visible = funcion && (funcion.etapa === "fin" || funcion.reveladas.includes(pos));
                const r = visible ? resultados.find((x) => x.posicion === pos) : null;
                return (
                  <li key={pos}>
                    <span className="tenue">{ordinal(pos)} premio</span>
                    <span className={`fuerte ${r && mios.has(r.numero) ? "mio" : ""}`}>{r ? r.nombre : "—"}</span>
                  </li>
                );
              })}
            </ol>
            {s.suplentes > 0 && (
              <p className="tenue" style={{ fontSize: 13 }}>
                Más {plural(s.suplentes, "suplente", "suplentes")} del mismo sorteo, por si un premio no se entrega.
                {reveladoHasta === Infinity && suplentes > 0 && " Ya están en el escenario."}
              </p>
            )}
          </div>

          <div className="panel panel-p pila" style={{ gap: 8 }}>
            <h2 style={{ fontSize: 18 }}>Cómo se decide</h2>
            <p style={{ fontSize: 14 }}>
              El resultado se calcula con la lista sellada y una señal pública del faro drand que nadie conoce antes. La animación
              solo lo muestra: va directo a cada ganador{premios > 1 ? `, del ${ordinal(premios)} al 1.er premio` : ""}, sin «casi ganas».
            </p>
            <Link to={`/sorteos/${id}/verificar`} className="fila" style={{ gap: 6, fontSize: 14, color: "var(--cyan)" }}>
              <ShieldCheck size={15} /> Compruébalo tú mismo
            </Link>
          </div>

          <div className="panel panel-p pila" style={{ gap: 12 }}>
            <h2 style={{ fontSize: 18 }}>Invita a tu gente</h2>
            <Compartir titulo={s.titulo} url={gratis ? `${window.location.origin}/j/${s.codigo}` : undefined} />
          </div>
        </aside>
      </div>
    </main>
  );
}

function Grande({ arriba, cifra, abajo }) {
  return (
    <div className="grande-sala">
      <span className="etq" style={{ color: "var(--cyan)" }}>{arriba}</span>
      <span className="cifra iris-txt" style={{ fontSize: "clamp(36px,7vw,60px)" }}>{cifra}</span>
      {abajo && <p style={{ maxWidth: "36ch", fontSize: 14 }}>{abajo}</p>}
    </div>
  );
}
