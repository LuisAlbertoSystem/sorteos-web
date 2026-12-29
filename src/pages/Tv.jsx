import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Gift, Users } from "lucide-react";
import Escenario from "../components/sala/Escenario";
import Xeno from "../components/Xeno";
import { ChipsSala } from "../components/Chip";
import { Decoracion } from "../components/Ambiente";
import { useEnVivo } from "../lib/envivo";
import { useSala } from "../lib/useSala";
import { temaVigente } from "../lib/temas";
import { ordinal } from "../lib/lluvia";
import { sonidos } from "../lib/sonido";
import { hablar } from "../lib/voz";
import { plural, restante } from "../lib/format";

const ORDINAL_VOZ = ["", "primer", "segundo", "tercer", "cuarto", "quinto", "sexto", "séptimo", "octavo", "noveno", "décimo"];

/**
 * Pantalla de transmisión (TikTok LIVE, 9:16). Se captura con LIVE Studio u OBS. Sigue a la sala
 * que el anfitrión puso en antena (o a /tv/:id). Todo lo importante va dentro de la zona segura,
 * lejos de los comentarios y botones de TikTok. Teclas: Z muestra las zonas, F pantalla completa.
 * No calcula nada: muestra el estado público del servidor y el resultado ya publicado.
 */
export default function Tv() {
  const { id: idFijo } = useParams();
  const enVivo = useEnVivo(2000);
  const id = idFijo ?? enVivo?.sorteoEnAntena ?? null;
  const tema = temaVigente(enVivo);
  const { s, ahora, estado, resultados, premios, funcion, enFuncion, conexion, premiosPuestos, yapa, yapaFoco, yapaPendiente } =
    useSala(id, { rapido: true, repetirDesdeMs: enVivo?.repetirDesdeMs });
  const [zonas, setZonas] = useState(() => new URLSearchParams(window.location.search).has("zonas"));
  const [audio, setAudio] = useState(false);
  const animar = enVivo?.animaciones !== false;
  const conSonido = audio && enVivo?.sonido !== false;
  const conVoz = audio && enVivo?.voz !== false;

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === "z" || e.key === "Z") setZonas((z) => !z);
      if (e.key === "f" || e.key === "F") document.documentElement.requestFullscreen?.().catch(() => {});
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  const base = (enVivo?.urlPublica || window.location.origin).replace(/\/+$/, "");
  const enlace = s?.codigo ? `${base}/j/${s.codigo}` : base;
  const enlaceCorto = enlace.replace(/^https?:\/\//, "");
  const qr = useQr(s?.codigo ? enlace : null);

  // ---------- bienvenidas: una a la vez, sin amontonar ----------
  const [bienvenida, setBienvenida] = useState(null);
  const vistos = useRef(null);
  const cola = useRef([]);
  useEffect(() => {
    if (!s || s.estado !== "ACTIVO") return;
    const nuevos = s.nuevos || [];
    if (vistos.current === null || vistos.current.sala !== s.sorteoId) {
      // Al abrir la pantalla no saludamos a quienes ya estaban
      vistos.current = { sala: s.sorteoId, max: Math.max(0, ...nuevos.map((n) => n.id)) };
      return;
    }
    const frescos = nuevos.filter((n) => n.id > vistos.current.max).sort((a, b) => a.id - b.id);
    if (!frescos.length) return;
    vistos.current.max = Math.max(...frescos.map((n) => n.id));
    cola.current = [...cola.current, ...frescos].slice(-6);
  }, [s]);
  useEffect(() => {
    const t = setInterval(() => {
      const siguiente = cola.current.shift();
      setBienvenida(siguiente ? { ...siguiente, mas: cola.current.length } : null);
      if (siguiente) {
        if (conSonido) sonidos.entra?.();
        if (conVoz) hablar(`¡Hola, ${siguiente.nombre}! Qué bueno que llegaste`);
      }
    }, 2200);
    return () => clearInterval(t);
  }, [conSonido, conVoz]);

  // ---------- la Yapa: un nombre más, con su propio anuncio ----------
  const ultimaYapa = useRef(null);
  useEffect(() => {
    const p = yapaFoco?.r.posicion ?? null;
    if (p !== null && p !== ultimaYapa.current) {
      if (conSonido) sonidos.revela();
      if (conVoz) hablar(`¡La Yapa${s?.premioYapa ? `, ${s.premioYapa}` : ""}! Para ${yapaFoco.r.nombre}`, { prioridad: true });
    }
    ultimaYapa.current = p;
  });

  // ---------- sonidos y voz de la función ----------
  const ultimoFoco = useRef(null);
  const ultimasReveladas = useRef(0);
  const ultimoEstado = useRef(null);
  useEffect(() => {
    if (estado && ultimoEstado.current && estado !== ultimoEstado.current) {
      if (estado === "CERRADO" && conVoz) hablar(`¡Listo! Somos ${s.personas}. En unos segundos empieza el sorteo.`, { prioridad: true });
    }
    ultimoEstado.current = estado;
    if (!funcion) return;
    const f = funcion.foco?.posicion ?? null;
    if (f !== null && f !== ultimoFoco.current) {
      if (conSonido) sonidos.revela();
      const r = resultados.find((x) => x.posicion === f);
      const cual = premiosPuestos[f - 1] ? `, ${premiosPuestos[f - 1]}` : "";
      if (conVoz && r) hablar(`${ORDINAL_VOZ[f] ? `${ORDINAL_VOZ[f]} premio` : `premio ${f}`}${cual}: ${r.nombre}`, { prioridad: true });
    }
    if (funcion.reveladas.length > ultimasReveladas.current && conSonido) sonidos.fija(funcion.reveladas.at(-1) === 1);
    if (funcion.etapa === "fin" && ultimoFoco.current !== "fin" && ultimasReveladas.current > 0 && conVoz) {
      hablar(yapaPendiente
        ? "¡Felicidades a los ganadores! Y no se vayan: todavía queda la Yapa."
        : "¡Felicidades a los ganadores! Y gracias a todos por participar.");
    }
    ultimoFoco.current = funcion.etapa === "fin" ? "fin" : f;
    ultimasReveladas.current = funcion.reveladas.length;
  });

  const personas = useMemo(() => s?.gotas ?? [], [s]);
  const msCierre = s?.cierreMs != null ? s.cierreMs - ahora : null;
  const msRonda = s?.rondaFaroMs != null ? s.rondaFaroMs - ahora : null;

  let xenoDice = tema.saludo || "¡Hola! Qué bueno verte";
  let xenoAnimo = "flota";
  if (!s) xenoDice = "Muy pronto, el próximo sorteo";
  else if (estado === "ACTIVO") xenoDice = bienvenida ? `¡Hola, ${bienvenida.nombre}!` : "Escanea y entra gratis";
  else if (estado === "CERRADO") xenoDice = "¡Ya casi! En unos segundos empieza el sorteo";
  else if (enFuncion) { xenoDice = "¡Atentos!"; xenoAnimo = "habla"; }
  else if (yapaFoco) { xenoDice = "¡Sale la Yapa!"; xenoAnimo = "habla"; }
  else if (funcion?.etapa === "fin" && yapaPendiente) { xenoDice = "¡No se vayan! Queda la Yapa"; xenoAnimo = "habla"; }
  else if (funcion?.etapa === "fin") { xenoDice = "¡Felicidades!"; xenoAnimo = "celebra"; }
  if (bienvenida) xenoAnimo = "saluda";

  // Con el podio en pantalla, XENO y el contador bajan a su propia fila para no tapar nombres
  const abajo = Boolean(funcion) || estado === "CERRADO";
  const anfitrion = (
    <>
      <Xeno size={110} animo={xenoAnimo} atuendo={tema.atuendo} dice={xenoDice} lado="derecha" className="tv-xeno" />
      {s && (
        <div className="tv-contador">
          <Users aria-hidden="true" />
          <span className="tv-cifra-chica">{s.personas}</span>
          <span className="tv-sub">{s.personas === 1 ? "persona" : "personas"}</span>
        </div>
      )}
    </>
  );

  let encima = null;
  if (estado === "ACTIVO") {
    encima = (
      <div className="tv-grande">
        <span className="tv-etq">{msCierre != null && msCierre > 0 ? "Se cierra en" : "Inscripciones abiertas"}</span>
        {msCierre != null && msCierre > 0 && <span className="tv-cifra iris-txt">{restante(msCierre)}</span>}
      </div>
    );
  } else if (estado === "CERRADO") {
    encima = (
      <div className="tv-grande">
        <span className="tv-etq">Ya somos {plural(s.personas, "persona", "personas")} · el sorteo empieza en</span>
        <span className="tv-cifra iris-txt">{msRonda != null && msRonda > 0 ? restante(msRonda) : "¡Ya!"}</span>
        <span className="tv-sub">Nadie, ni nosotros, sabe antes quién va a ganar</span>
      </div>
    );
  } else if (funcion?.etapa === "espera") {
    encima = <div className="tv-grande"><span className="tv-etq">Empieza en</span><span className="tv-cifra iris-txt">{Math.max(1, Math.ceil((s.inicioFuncionMs - ahora) / 1000))}</span></div>;
  } else if (funcion?.etapa === "lluvia" && premios > 1) {
    encima = <p className="pastilla-latido tv-pastilla">Del {ordinal(premios)} al 1.er premio</p>;
  } else if (estado === "CANCELADO") {
    encima = <div className="tv-grande"><span className="tv-etq">Sala cancelada</span></div>;
  }

  return (
    <div className={`tv ${animar ? "" : "tv-quieto"}`}>
      <div className="tv-lienzo" data-tema={tema.id.toLowerCase()}>
        <div className="tv-fondo" aria-hidden="true"><i className="estrellas" /><i className="planeta" /><i className="portal" /></div>
        {animar && tema.decor && <Decoracion tipo={tema.decor} cuantas={22} />}

        <div className="tv-seguro">
          <header className="tv-cabeza">
            {tema.frase && <span className="tv-chip">{tema.frase}</span>}
            <h1 className="tv-titulo">{s?.titulo || "Lecherazos en vivo"}</h1>
            {s?.premio && (
              <p className="tv-premio"><Gift className="tv-regalo" aria-hidden="true" /> {s.premio}</p>
            )}
            {/* Antes de la función: qué se juega. Durante y después, el espacio es para el podio */}
            {s && (estado === "ACTIVO" || estado === "CERRADO") && <ChipsSala s={s} grande />}
          </header>

          <div className="tv-escenario">
            {s ? (
              <Escenario
                personas={personas}
                funcion={funcion}
                resultados={resultados}
                premios={premios}
                total={s.totalNumeros}
                mios={new Set()}
                apagado={estado === "CERRADO" || estado === "CANCELADO"}
                encima={encima}
                premiosPuestos={premiosPuestos}
                premioYapa={s.premioYapa}
                yapa={yapa}
                yapaFoco={yapaFoco}
              />
            ) : (
              <div className="escenario"><div className="escenario-encima"><div className="tv-grande"><span className="tv-etq">Lecherazos</span><span className="tv-cifra iris-txt">Pronto</span></div></div></div>
            )}
            {!abajo && anfitrion}
            {bienvenida && estado === "ACTIVO" && (
              <div key={bienvenida.id} className="tv-bienvenida" role="status">
                <span>Entró</span> <strong>{bienvenida.nombre}</strong>
                {bienvenida.mas > 0 && <em>+{bienvenida.mas}</em>}
              </div>
            )}
          </div>

          {abajo && <div className="tv-pie">{anfitrion}</div>}

          {s && estado === "ACTIVO" && enVivo?.qrVisible !== false && (
            <div className="tv-entrar">
              {qr ? <div className="tv-qr" role="img" aria-label={`QR de ${enlaceCorto}`} dangerouslySetInnerHTML={{ __html: qr }} /> : <div className="tv-qr" />}
              <div className="pila" style={{ gap: "0.4cqh", minWidth: 0 }}>
                <span className="tv-entrar-titulo">Entra gratis</span>
                <span className="tv-entrar-codigo">{s.codigo}</span>
                <span className="tv-entrar-url">{enlaceCorto}</span>
                <span className="tv-sub">¿Lo ves en este celular? Toca el enlace del comentario fijado</span>
              </div>
            </div>
          )}
          {/* Con el podio lleno, el aviso de la Yapa va abajo, donde no tapa a nadie */}
          {s && funcion?.etapa === "fin" && yapaPendiente && (
            <div className="tv-entrar tv-verificar tv-yapa" role="status">
              <span className="tv-entrar-titulo">Todavía queda la Yapa</span>
              <span className="tv-sub">{s.premioYapa ? `${s.premioYapa} · ` : ""}no te vayas: sale en un momento</span>
            </div>
          )}
          {s && funcion?.etapa === "fin" && !yapaPendiente && (
            <div className="tv-entrar tv-verificar">
              <span className="tv-entrar-titulo">Resultado verificable</span>
              <span className="tv-sub">Compruébalo en {base.replace(/^https?:\/\//, "")}/sorteos/{s.sorteoId}/verificar</span>
            </div>
          )}
        </div>

        {(enVivo?.pausa || enVivo?.emergencia) && (
          <div className="tv-pausa">
            <Xeno size={160} animo="flota" atuendo={tema.atuendo} />
            <p className="tv-pausa-titulo">{enVivo.emergencia ? "Pausa técnica" : "Volvemos en un momento"}</p>
            <p className="tv-sub">{enVivo.emergencia ? "El resultado no cambia: es el mismo, ya está guardado." : enVivo.mensajePausa || ""}</p>
          </div>
        )}
        {conexion !== "ok" && <span className="tv-reconecta">Reconectando…</span>}
        {zonas && <Zonas />}
        {!audio && (
          <button className="tv-activar" onClick={() => { setAudio(true); sonidos.desbloquear(); hablar(tema.saludo || "Hola", { prioridad: true }); }}>
            Activar sonido y voz
          </button>
        )}
      </div>
    </div>
  );
}

/** QR en SVG generado en este navegador (la librería se carga solo aquí). */
function useQr(texto) {
  const [hecho, setHecho] = useState({ texto: null, svg: null });
  useEffect(() => {
    if (!texto) return;
    let vivo = true;
    import("qrcode").then((QR) =>
      QR.toString(texto, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#070816", light: "#ffffff" } })
        .then((x) => { if (vivo) setHecho({ texto, svg: x }); })
    );
    return () => { vivo = false; };
  }, [texto]);
  return hecho.texto === texto ? hecho.svg : null;
}

/** Guía de las zonas que tapa TikTok LIVE (aproximadas; varían un poco por celular). */
function Zonas() {
  return (
    <div className="tv-zonas" aria-hidden="true">
      <div className="z-arriba">Arriba: perfil, espectadores y cerrar</div>
      <div className="z-abajo">Abajo: comentarios, regalos y caja de texto</div>
      <div className="z-derecha">Botones</div>
    </div>
  );
}
