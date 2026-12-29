import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Eye, Gift, RotateCcw, Share2, ShieldCheck, Ticket, Users, Volume2, VolumeX } from "lucide-react";
import api from "../api/axios";
import Escenario from "../components/sala/Escenario";
import Reacciones from "../components/sala/Reacciones";
import EntrarGratis from "../components/sala/EntrarGratis";
import Xeno from "../components/Xeno";
import { Decoracion } from "../components/Ambiente";
import { Aviso, Esqueleto, Hoja } from "../components/ui";
import { Chip, ChipsSala } from "../components/Chip";
import { useSala } from "../lib/useSala";
import { useEnVivo } from "../lib/envivo";
import { temaVigente } from "../lib/temas";
import { participacion, suscribirParticipacion } from "../lib/invitado";
import { ordinal, porcentaje, probabilidad } from "../lib/lluvia";
import { activarSonido, sonidoActivo, sonidos, suscribirSonido } from "../lib/sonido";
import { numeroTxt, restante } from "../lib/format";
import { useSesion, useSondeo } from "../lib/hooks";

/** Color fijo por nombre, para la bolita de los avisos de «entró». */
function colorDe(nombre) {
  let h = 0;
  for (const c of nombre || "") h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 80% 62%)`;
}

/**
 * Sala en vivo, a pantalla completa como un en vivo de TikTok: el escenario ocupa todo, los
 * botones son íconos redondos a la derecha y abajo hay una sola acción. Todo sale del estado
 * público del servidor: la pantalla no calcula ni sortea nada; la función solo muestra el
 * resultado ya publicado y verificable.
 */
export default function Sala() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { logueado } = useSesion();
  const enVivo = useEnVivo(10000);
  const enAntena = enVivo?.sorteoEnAntena != null && String(enVivo.sorteoEnAntena) === String(id);
  const tema = temaVigente(enVivo);
  const {
    s, error, conexion, ahora, estado, resultados, premios, funcion, enFuncion, inicio, repetir, repitiendo,
    premiosPuestos, yapa, yapaFoco, yapaPendiente,
  } = useSala(id, { repetirDesdeMs: enAntena ? enVivo?.repetirDesdeMs : null });
  const [vendidos, setVendidos] = useState([]);
  const [misNumeros, setMisNumeros] = useState([]);
  const [copiado, setCopiado] = useState(false);
  const [reglas, setReglas] = useState(false);
  const [toques, setToques] = useState([]);
  const ultimoToque = useRef({ t: 0, x: 0, y: 0 });
  const idToque = useRef(0);
  const sonido = useSyncExternalStore(suscribirSonido, sonidoActivo);
  const gratis = s?.acceso === "GRATIS";
  const yo = useSyncExternalStore(suscribirParticipacion, () => participacion(id));

  // En una sala de pago, antes del cierre la lluvia es de los números vendidos (aún sin nombres)
  const cargarMapa = useCallback(() => {
    api.get(`/sorteos/${id}/mapa`).then(({ data }) => {
      const lista = [];
      for (let n = 0; n < data.estados.length; n++) if (data.estados[n] === "V") lista.push(n);
      setVendidos(lista);
    }).catch(() => {});
  }, [id]);
  useEffect(() => { if (estado === "ACTIVO" && s?.acceso === "PAGADO") cargarMapa(); }, [estado, s?.acceso, cargarMapa]);
  useSondeo(cargarMapa, 10000, estado === "ACTIVO" && s?.acceso === "PAGADO");

  useEffect(() => {
    if (!logueado) return;
    api.get("/boletos/mis-boletos")
      .then((r) => setMisNumeros(r.data.filter((b) => String(b.sorteoId) === String(id) && b.estado === "VENDIDO").map((b) => b.numero)))
      .catch(() => {});
  }, [id, logueado, estado]);
  const mios = useMemo(() => new Set(yo ? [...misNumeros, yo.numero] : misNumeros), [misNumeros, yo]);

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

  // Doble toque en cualquier parte del escenario: un corazón donde tocaste (y cuenta como reacción)
  const alTocar = (e) => {
    if (e.target.closest("button, a, input, form")) return;
    const caja = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - caja.left;
    const y = e.clientY - caja.top;
    const previo = ultimoToque.current;
    const ahoraT = performance.now();
    ultimoToque.current = { t: ahoraT, x, y };
    if (ahoraT - previo.t > 320 || Math.hypot(x - previo.x, y - previo.y) > 60) return;
    ultimoToque.current = { t: 0, x: 0, y: 0 };
    const nuevo = { id: ++idToque.current, x, y, giro: Math.round(Math.random() * 40 - 20) };
    setToques((t) => [...t.slice(-6), nuevo]);
    window.setTimeout(() => setToques((t) => t.filter((z) => z.id !== nuevo.id)), 900);
    navigator.vibrate?.(20);
    api.post(`/sorteos/${id}/sala/reaccion`, { tipo: "corazon" }).catch(() => {});
  };

  if (error && !s) {
    return (
      <div className="marco pagina pila-g">
        <Aviso tipo="error">{error}</Aviso>
        <Link to="/" className="btn" style={{ alignSelf: "flex-start" }}><ArrowLeft size={16} /> Volver</Link>
      </div>
    );
  }
  if (!s) {
    return <div className="vivo"><div className="vivo-columna"><Esqueleto alto="100%" /></div></div>;
  }

  const msRonda = s.rondaFaroMs != null ? s.rondaFaroMs - ahora : null;
  const msCierre = s.cierreMs != null ? s.cierreMs - ahora : null;
  const misVendidos = mios.size;
  const chance = misVendidos ? probabilidad(misVendidos, Math.max(s.vendidos, misVendidos), s.cantidadGanadores) : 0;
  const fin = funcion?.etapa === "fin";
  const gane = fin && (resultados.some((r) => r.posicion <= premios && mios.has(r.numero)) || yapa.some((r) => mios.has(r.numero)));
  const enlace = gratis ? `${window.location.origin}/j/${s.codigo}` : window.location.href.split("#")[0];

  // Lo que se ve en el centro: una cifra grande y una etiqueta corta. Nada más.
  let centro = null;
  if (estado === "ACTIVO") {
    centro = msCierre != null && msCierre > 0
      ? <Centro etq="Se cierra en" cifra={restante(msCierre)} />
      : <Centro etq={gratis ? "Entran" : "Vendidos"} cifra={gratis ? s.personas : s.vendidos} />;
  } else if (estado === "CERRADO") {
    centro = <Centro etq="El sorteo empieza en" cifra={msRonda != null && msRonda > 0 ? restante(msRonda) : "¡Ya!"} />;
  } else if (estado === "CANCELADO") {
    centro = <Centro etq="Sala cancelada" cifra="—" />;
  } else if (funcion?.etapa === "espera") {
    centro = <Centro etq="Empieza en" cifra={Math.max(1, Math.ceil((inicio - ahora) / 1000))} />;
  } else if (funcion?.etapa === "lluvia" && premios > 1) {
    centro = <p className="pastilla-latido">Del {ordinal(premios)} al 1.er premio</p>;
  } else if (fin && yapaPendiente) {
    centro = <p className="pastilla-latido pastilla-yapa">{gane ? "¡Ganaste! Y todavía queda la Yapa" : "Todavía queda la Yapa · no te vayas"}</p>;
  } else if (fin && gane) {
    // Al final el mensaje va en el centro: abajo está el podio y XENO lo taparía
    centro = <p className="pastilla-latido pastilla-gane">¡Ganaste! ¡Felicidades!</p>;
  } else if (fin && misVendidos) {
    centro = <p className="pastilla-latido">¡Gracias por jugar! Te esperamos en el próximo</p>;
  }

  const compartir = async () => {
    const datos = { title: s.titulo, text: `Entra ${gratis ? "gratis " : ""}a «${s.titulo}» en vivo`, url: enlace };
    try {
      if (navigator.share) await navigator.share(datos);
      else { await navigator.clipboard.writeText(enlace); setCopiado(true); window.setTimeout(() => setCopiado(false), 1800); }
    } catch { /* la persona cerró el menú de compartir */ }
  };

  let xenoDice = null;
  if (estado === "ACTIVO" && gratis && !yo) xenoDice = `${tema.saludo || "¡Hola!"} Escribe tu nombre y entra gratis`;
  else if (estado === "ACTIVO" && yo) xenoDice = "¡Listo, ya estás dentro! Quédate para ver el sorteo";
  else if (estado === "CERRADO") xenoDice = "¡Ya casi! En unos segundos empieza el sorteo";

  return (
    <div className="vivo">
      <div className={`vivo-columna ${gane ? "gane" : ""}`} onPointerUp={alTocar}>
        {toques.map((t) => (
          <span key={t.id} className="vivo-toque" style={{ left: t.x, top: t.y, "--giro": `${t.giro}deg` }} aria-hidden="true">💜</span>
        ))}
        {tema.decor && <Decoracion tipo={tema.decor} cuantas={14} />}
        <Escenario
          personas={personas}
          funcion={funcion}
          resultados={resultados}
          premios={premios}
          total={s.totalNumeros || 1}
          mios={mios}
          apagado={estado === "CERRADO" || estado === "CANCELADO"}
          encima={centro}
          premiosPuestos={premiosPuestos}
          premioYapa={s.premioYapa}
          yapa={yapa}
          yapaFoco={yapaFoco}
        />

        {/* Arriba: volver, «en vivo» y lo esencial del sorteo */}
        <header className="vivo-arriba">
          <div className="vivo-fila">
            <button className="vivo-redondo" onClick={() => (window.history.length > 1 ? navegar(-1) : navegar("/"))} aria-label="Volver"><ArrowLeft size={19} /></button>
            <span className={`vivo-chip ${estado === "ACTIVO" || estado === "CERRADO" || enFuncion ? "vivo-rojo" : ""}`}>
              {estado === "FINALIZADO" && !enFuncion ? "Resultado" : "En vivo"}
            </span>
            <span className="vivo-dato"><Eye size={14} /> {s.espectadores}</span>
            {/* key: cuando sube la cifra, la pastilla late una vez */}
            <span key={gratis || estado !== "ACTIVO" ? s.personas : s.vendidos} className="vivo-dato late"><Users size={14} /> {gratis || estado !== "ACTIVO" ? s.personas : s.vendidos}</span>
            {conexion !== "ok" && <span className="vivo-dato vivo-alerta">Reconectando…</span>}
          </div>
          <h1 className="vivo-titulo">{s.titulo}</h1>
          {s.premio && <p className="vivo-premio"><Gift size={15} /> {s.premio}</p>}
          <div className="vivo-chips">
            <ChipsSala s={s} />
            <Chip tipo="reglas" onClick={() => setReglas(true)} aria-haspopup="dialog">Reglas</Chip>
          </div>
        </header>

        <Hoja abierta={reglas} onCerrar={() => setReglas(false)} titulo="Cómo funciona esta sala">
          <ReglasSala s={s} premiosPuestos={premiosPuestos} />
        </Hoja>

        {/* Derecha: íconos redondos, como en TikTok */}
        <nav className="vivo-riel" aria-label="Acciones">
          <Reacciones sorteoId={id} recientes={s.reacciones} />
          <button className="vivo-boton" onClick={compartir} aria-label="Compartir">
            <span className="vivo-boton-circulo">{copiado ? <Check size={22} /> : <Share2 size={21} />}</span>
            <span className="vivo-boton-etq">{copiado ? "Copiado" : "Invitar"}</span>
          </button>
          <button className="vivo-boton" aria-pressed={sonido} onClick={() => { activarSonido(!sonido); if (!sonido) sonidos.desbloquear(); }} aria-label={sonido ? "Silenciar" : "Activar sonido"}>
            <span className="vivo-boton-circulo">{sonido ? <Volume2 size={21} /> : <VolumeX size={21} />}</span>
            <span className="vivo-boton-etq">{sonido ? "Sonido" : "Silencio"}</span>
          </button>
          {fin && (
            <button className="vivo-boton" onClick={repetir} aria-label="Ver de nuevo">
              <span className="vivo-boton-circulo"><RotateCcw size={21} /></span>
              <span className="vivo-boton-etq">Otra vez</span>
            </button>
          )}
          {estado === "FINALIZADO" && (
            <Link className="vivo-boton" to={`/sorteos/${id}/verificar`} aria-label="Verificar el resultado">
              <span className="vivo-boton-circulo verde"><ShieldCheck size={21} /></span>
              <span className="vivo-boton-etq">Verificar</span>
            </Link>
          )}
        </nav>

        {/* Abajo: quién va entrando y una sola acción */}
        <footer className="vivo-abajo">
          {estado === "ACTIVO" && s.nuevos?.length > 0 && (
            <ul className="vivo-entradas" aria-label="Últimos en entrar">
              {s.nuevos.slice(0, 3).reverse().map((n) => (
                <li key={n.id}>
                  <span className="vivo-bolita" style={{ background: colorDe(n.nombre) }} aria-hidden="true">{n.nombre.slice(0, 1).toUpperCase()}</span>
                  <strong>{n.nombre}</strong> <span>entró ✨</span>
                </li>
              ))}
            </ul>
          )}
          {repitiendo && enFuncion && <p className="vivo-nota">Repetición del mismo resultado</p>}
          {enAntena && (enVivo.pausa || enVivo.emergencia) && (
            <p className="vivo-nota ambar" role="status">{enVivo.emergencia ? "Pausa técnica · el resultado no cambia" : enVivo.mensajePausa || "Volvemos en un momento"}</p>
          )}

          <div className="vivo-accion">
            {xenoDice && <Xeno size={56} animo={gane ? "celebra" : estado === "ACTIVO" && !yo ? "saluda" : "flota"} atuendo={tema.atuendo} dice={xenoDice} className="vivo-xeno" />}
            {gratis ? (
              <EntrarGratis sala={s} abierta={estado === "ACTIVO"} />
            ) : estado === "ACTIVO" ? (
              <Link to={`/sorteos/${id}`} className="vivo-entrar-btn ancho"><Ticket size={18} /> Elegir mis números</Link>
            ) : null}
            {!gratis && misVendidos > 0 && estado !== "FINALIZADO" && (
              <p className="vivo-nota">Tienes {misVendidos} · {porcentaje(chance)} de ganar</p>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

/** Las reglas en cinco líneas, con los datos de esta sala. */
function ReglasSala({ s, premiosPuestos }) {
  const premios = s.cantidadGanadores || 1;
  const cofre = premiosPuestos.filter(Boolean);
  return (
    <ul className="reglas">
      <li>{s.acceso === "GRATIS" ? "Entras gratis con tu nombre: una vez por persona." : "Participas con los números que compres."}</li>
      <li>
        {premios === 1 ? "Hay 1 ganador." : `Hay ${premios} ganadores; se muestran del ${ordinal(premios)} al 1.er premio.`}
        {cofre.length > 0 && <> Premios: {cofre.map((p, i) => `${ordinal(i + 1)} ${p}`).join(" · ")}.</>}
      </li>
      {s.suplentes > 0 && <li>Si un ganador no responde, el premio pasa a los suplentes en su orden.</li>}
      {s.yapas > 0 && (
        <li>
          Al final hay {s.yapas === 1 ? "una Yapa" : `${s.yapas} Yapas`}{s.premioYapa ? ` (${s.premioYapa})` : ""}: sale del mismo sorteo, entre quienes no salieron antes, y se muestra cuando el anfitrión la revela.
        </li>
      )}
      <li>Nadie sabe antes quién gana: el resultado se calcula con una señal pública y puedes comprobarlo tú mismo en «Verificar».</li>
    </ul>
  );
}

function Centro({ etq, cifra }) {
  return (
    <div className="vivo-centro">
      <span className="vivo-centro-etq">{etq}</span>
      <span className="vivo-centro-cifra iris-txt">{cifra}</span>
    </div>
  );
}
