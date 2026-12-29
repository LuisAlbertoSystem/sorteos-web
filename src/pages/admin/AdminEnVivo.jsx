import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle, Copy, ExternalLink, Lock, Pause, Play, Plus, Radio, RotateCcw, ShieldCheck, Sparkles, Tv, Users, XCircle,
} from "lucide-react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Aviso, Estado } from "../../components/ui";
import { useNotita } from "../../lib/notita";
import { fijarEnVivo, useEnVivo } from "../../lib/envivo";
import { TEMAS, temaVigente } from "../../lib/temas";
import { mensajeError, plural, restante } from "../../lib/format";
import { duracionFuncion } from "../../lib/lluvia";
import { ChipsSala } from "../../components/Chip";
import { useAhora, useSondeo } from "../../lib/hooks";

/** Fecha y hora de Lima dentro de `min` minutos, como la espera el servidor (sin zona). */
function enLima(min) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(Date.now() + min * 60000)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}

const RAPIDA = { titulo: "", premio: "", ganadores: 1, numeros: 1000, minutos: 5, yapas: 0, premioYapa: "", puestos: "" };

/**
 * Panel del anfitrión (privado). La pantalla pública de transmisión es /tv: este panel nunca sale
 * en la transmisión. Todo lo que se cambia aquí se guarda en el servidor y lo ven todas las pantallas.
 */
export default function AdminEnVivo() {
  const notita = useNotita();
  const ajustes = useEnVivo(3000);
  const [sorteos, setSorteos] = useState([]);
  const [salaLeida, setSala] = useState(null);
  const [f, setF] = useState(RAPIDA);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const ahora = useAhora(1000);
  const antena = ajustes?.sorteoEnAntena ?? null;

  const cargar = useCallback(() => api.get("/sorteos").then((r) => setSorteos(r.data.sort((a, b) => b.id - a.id))).catch(() => {}), []);
  useEffect(() => { cargar(); }, [cargar]);
  useSondeo(cargar, 10000);
  const leerSala = useCallback(() => {
    if (antena == null) return;
    api.get(`/sorteos/${antena}/sala`).then((r) => setSala({ ...r.data, desfase: r.data.ahoraMs - Date.now() })).catch(() => {});
  }, [antena]);
  useEffect(() => { leerSala(); }, [leerSala]);
  useSondeo(leerSala, 2000, antena != null);

  const cambiar = async (cambios, mensaje) => {
    setError("");
    try {
      const { data } = await api.put("/admin/en-vivo", cambios);
      fijarEnVivo(data);
      if (mensaje) notita(mensaje);
      return data;
    } catch (err) {
      setError(mensajeError(err, "No se pudo guardar"));
      return null;
    }
  };

  const crearRapida = async (e) => {
    e.preventDefault();
    setOcupado(true);
    setError("");
    try {
      const g = Number(f.ganadores) || 1;
      const yapas = Number(f.yapas) || 0;
      // Cofre: una línea por puesto, en orden (1.º, 2.º…). Las que sobran se ignoran.
      const premiosPuestos = f.puestos.split("\n").map((x) => x.trim()).slice(0, g);
      const { data } = await api.post("/sorteos", {
        titulo: f.titulo.trim(),
        premio: f.premio.trim() || null,
        totalNumeros: Number(f.numeros) || 1000,
        precioPorNumero: 0,
        maxPorPersona: 1,
        acceso: "GRATIS",
        modalidad: "LLUVIA",
        cantidadGanadores: g,
        suplentes: Math.min(3, g),
        yapas,
        premioYapa: yapas > 0 ? f.premioYapa.trim() || null : null,
        premiosPuestos: premiosPuestos.some(Boolean) ? premiosPuestos : [],
        fechaSorteo: Number(f.minutos) > 0 ? enLima(Number(f.minutos)) : null,
      });
      await cambiar({ sorteoEnAntena: data.id }, `Sala «${data.titulo}» creada y en antena. Código ${data.codigo}`);
      setF(RAPIDA);
      cargar();
    } catch (err) {
      setError(mensajeError(err, "Revisa los datos de la sala"));
    } finally {
      setOcupado(false);
    }
  };

  const accion = async (que, pregunta, mensaje) => {
    if (pregunta && !confirm(pregunta)) return;
    setError("");
    try {
      const { data } = await api.post(`/sorteos/${antena}/${que}`);
      if (que === "duplicar") await cambiar({ sorteoEnAntena: data.id }, `Siguiente sala lista y en antena. Código ${data.codigo}`);
      else notita(mensaje);
      cargar();
      leerSala();
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  const sala = antena != null && salaLeida?.sorteoId === antena ? salaLeida : null;
  const ahoraSrvSala = ahora + (sala?.desfase || 0);
  // La Yapa se revela cuando termina la función de los premios, para no pisar la revelación
  const funcionTerminada = sala?.inicioFuncionMs == null
    || ahoraSrvSala >= sala.inicioFuncionMs + duracionFuncion(sala.cantidadGanadores, Math.max(0, (sala.resultados?.length || 0) - sala.cantidadGanadores));
  const yapaPorRevelar = sala?.estado === "FINALIZADO" && sala.yapas > 0 && !sala.yapaRevelada;
  if (!ajustes) return <AdminLayout etq="Transmisión" titulo="En vivo"><p className="tenue">Cargando…</p></AdminLayout>;

  const tema = temaVigente(ajustes);
  const publica = (ajustes.urlPublica || window.location.origin).replace(/\/+$/, "");
  const ahoraSrv = ahora + (sala?.desfase || 0);
  const abiertas = sorteos.filter((s) => s.estado !== "CANCELADO").slice(0, 30);

  return (
    <AdminLayout
      etq="Transmisión"
      titulo="En vivo"
      acciones={
        <>
          <a className="btn btn-chico btn-senal" href="/tv" target="_blank" rel="noopener noreferrer"><Tv size={15} /> Abrir pantalla de transmisión</a>
          <a className="btn btn-chico" href="/tv?zonas" target="_blank" rel="noopener noreferrer">Con guía de zonas</a>
        </>
      }
    >
      {error && <Aviso tipo="error">{error}</Aviso>}
      {(ajustes.pausa || ajustes.emergencia) && (
        <Aviso tipo="aviso">{ajustes.emergencia ? "Modo emergencia: no se cierra ninguna sala sola y la pantalla muestra «Pausa técnica»." : "La transmisión está en pausa."}</Aviso>
      )}

      <div className="envivo">
        <section className="pila-g">
          {/* ---------- la sala en antena ---------- */}
          <div className="panel panel-p pila">
            <div className="fila-sep">
              <h2 style={{ fontSize: 18 }}><Radio size={17} style={{ verticalAlign: -3, color: "var(--pink)" }} /> En antena</h2>
              <select className="entrada" style={{ maxWidth: 320, minHeight: 40 }} value={antena ?? 0}
                onChange={(e) => cambiar({ sorteoEnAntena: Number(e.target.value) }, Number(e.target.value) ? "Sala puesta en antena" : "Antena vacía")}>
                <option value={0}>{!ajustes || (antena && !abiertas.some((s) => s.id === antena)) ? "Cargando…" : "— Ninguna (pantalla de espera) —"}</option>
                {abiertas.map((s) => <option key={s.id} value={s.id}>#{s.id} · {s.titulo} · {s.estado.toLowerCase()}</option>)}
              </select>
            </div>
            {sala ? (
              <>
                <div className="fila" style={{ gap: 18, flexWrap: "wrap" }}>
                  <Estado estado={sala.estado} />
                  <span className="fila mono" style={{ gap: 6 }}><Users size={15} /> {plural(sala.personas, "persona", "personas")}</span>
                  <span className="mono tenue">{sala.espectadores} mirando la sala</span>
                  {sala.codigo && <span className="mono">Código <strong style={{ color: "var(--ink)", letterSpacing: "0.12em" }}>{sala.codigo}</strong></span>}
                  {sala.estado === "ACTIVO" && sala.cierreMs && <span className="mono">Cierra en {restante(sala.cierreMs - ahoraSrv)}</span>}
                  {sala.estado === "CERRADO" && sala.rondaFaroMs && <span className="mono">Faro en {restante(sala.rondaFaroMs - ahoraSrv)}</span>}
                </div>
                {sala.codigo && (
                  <p className="fila" style={{ gap: 8, flexWrap: "wrap", fontSize: 14 }}>
                    Enlace para el comentario fijado: <code className="mono" style={{ color: "var(--cyan)" }}>{publica}/j/{sala.codigo}</code>
                    <button className="btn btn-chico" onClick={() => navigator.clipboard?.writeText(`${publica}/j/${sala.codigo}`).then(() => notita("Enlace copiado"))}><Copy size={14} /> Copiar</button>
                  </p>
                )}
                <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}>
                  {sala.estado === "ACTIVO" && (
                    <button className="btn btn-senal" disabled={!sala.personas}
                      onClick={() => accion("cerrar", `¿Cerrar las inscripciones de «${sala.titulo}»? Se sortea con la señal del faro en unos segundos.`, "Inscripciones cerradas: el resultado sale en unos segundos")}>
                      <Lock size={15} /> Cerrar inscripciones y sortear
                    </button>
                  )}
                  {yapaPorRevelar && (
                    <button className="btn btn-yapa" disabled={!funcionTerminada}
                      title={funcionTerminada ? undefined : "Espera a que terminen de salir los premios"}
                      onClick={() => accion("yapa", null, "¡La Yapa sale ahora en todas las pantallas!")}>
                      <Sparkles size={15} /> {funcionTerminada ? "Revelar la Yapa" : "La Yapa, al terminar la función"}
                    </button>
                  )}
                  {sala.estado === "FINALIZADO" && (
                    <button className="btn" onClick={() => cambiar({ repetir: true }, "Repetición en todas las pantallas")}><RotateCcw size={15} /> Repetir la función</button>
                  )}
                  <button className="btn" onClick={() => accion("duplicar", null)}><Plus size={15} /> Siguiente sala (igual a esta)</button>
                  <Link className="btn btn-fantasma" to={`/sorteos/${antena}/en-vivo`} target="_blank"><ExternalLink size={15} /> Sala pública</Link>
                  {sala.estado === "FINALIZADO" && <Link className="btn btn-fantasma" to={`/sorteos/${antena}/verificar`} target="_blank"><ShieldCheck size={15} /> Verificar</Link>}
                  {sala.estado === "ACTIVO" && (
                    <button className="btn btn-peligro btn-chico" onClick={() => accion("cancelar", "¿Cancelar esta sala? No se sorteará.", "Sala cancelada")}><XCircle size={14} /> Cancelar</button>
                  )}
                </div>
                <ChipsSala s={sala} />
                {sala.yapa?.length > 0 && (
                  <p style={{ fontSize: 14 }}>Yapa{sala.premioYapa ? ` (${sala.premioYapa})` : ""}: <strong style={{ color: "var(--ink)" }}>{sala.yapa.map((r) => r.nombre).join(" · ")}</strong></p>
                )}
                {sala.nuevos?.length > 0 && (
                  <p className="tenue" style={{ fontSize: 13 }}>Últimos en entrar: {sala.nuevos.map((n) => n.nombre).join(" · ")}</p>
                )}
              </>
            ) : (
              <p className="tenue">No hay sala en antena: la pantalla de transmisión muestra a XENO esperando.</p>
            )}
          </div>

          {/* ---------- crear sala rápida ---------- */}
          <form className="panel panel-p formulario" onSubmit={crearRapida}>
            <h2 style={{ fontSize: 18 }}><Sparkles size={17} style={{ verticalAlign: -3, color: "var(--amber)" }} /> Sala gratis rápida (Lluvia de nombres)</h2>
            <div className="dos-campos">
              <div className="campo"><label htmlFor="rt">Título</label><input id="rt" className="entrada" required maxLength={80} value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Sorteo navideño en vivo" /></div>
              <div className="campo"><label htmlFor="rp">Premio</label><input id="rp" className="entrada" maxLength={120} value={f.premio} onChange={(e) => setF({ ...f, premio: e.target.value })} placeholder="Panetón + S/ 50 de saldo" /></div>
            </div>
            <div className="dos-campos" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
              <div className="campo"><label htmlFor="rg">Ganadores</label><input id="rg" className="entrada" type="number" min={1} max={20} value={f.ganadores} onChange={(e) => setF({ ...f, ganadores: e.target.value })} /></div>
              <div className="campo"><label htmlFor="rn">Cupos</label><input id="rn" className="entrada" type="number" min={2} max={100000} value={f.numeros} onChange={(e) => setF({ ...f, numeros: e.target.value })} /></div>
              <div className="campo"><label htmlFor="rm">Se cierra sola en</label>
                <select id="rm" className="entrada" value={f.minutos} onChange={(e) => setF({ ...f, minutos: e.target.value })}>
                  <option value={0}>Yo la cierro</option>
                  {[2, 3, 5, 10, 15, 30].map((m) => <option key={m} value={m}>{m} minutos</option>)}
                </select>
              </div>
            </div>
            <details className="extras">
              <summary>Cofre y Yapa (opcional)</summary>
              <div className="campo">
                <label htmlFor="rc">Premio de cada puesto <span className="tenue">(una línea por puesto: 1.º, 2.º…)</span></label>
                <textarea id="rc" className="entrada" rows={Math.min(5, Math.max(2, Number(f.ganadores) || 1))} maxLength={2400}
                  value={f.puestos} onChange={(e) => setF({ ...f, puestos: e.target.value })} placeholder={"Audífonos\nParlante\nTaza"} />
              </div>
              <div className="dos-campos">
                <div className="campo"><label htmlFor="ry">Yapa <span className="tenue">(premio extra al final)</span></label>
                  <select id="ry" className="entrada" value={f.yapas} onChange={(e) => setF({ ...f, yapas: e.target.value })}>
                    <option value={0}>Sin Yapa</option>
                    {[1, 2, 3].map((n) => <option key={n} value={n}>{n === 1 ? "1 Yapa" : `${n} Yapas`}</option>)}
                  </select>
                </div>
                <div className="campo"><label htmlFor="ryp">Premio de la Yapa</label>
                  <input id="ryp" className="entrada" maxLength={200} disabled={!Number(f.yapas)} value={f.premioYapa}
                    onChange={(e) => setF({ ...f, premioYapa: e.target.value })} placeholder="Taza de XENO" />
                </div>
              </div>
              <p className="tenue" style={{ fontSize: 12.5 }}>La Yapa sale del mismo sorteo verificable, entre quienes no salieron antes. Tú decides cuándo mostrarla con «Revelar la Yapa».</p>
            </details>
            <button className="btn btn-senal btn-grande" disabled={ocupado}><Plus size={17} /> Crear y poner en antena</button>
          </form>

          {/* ---------- control de la transmisión ---------- */}
          <div className="panel panel-p pila">
            <h2 style={{ fontSize: 18 }}>Pantalla</h2>
            <div className="interruptores">
              <Interruptor etq="QR y código" valor={ajustes.qrVisible} onCambio={(v) => cambiar({ qrVisible: v })} />
              <Interruptor etq="Sonidos" valor={ajustes.sonido} onCambio={(v) => cambiar({ sonido: v })} />
              <Interruptor etq="Voz de XENO" valor={ajustes.voz} onCambio={(v) => cambiar({ voz: v })} />
              <Interruptor etq="Animaciones" valor={ajustes.animaciones} onCambio={(v) => cambiar({ animaciones: v })} />
            </div>
            <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}>
              {ajustes.pausa
                ? <button className="btn" onClick={() => cambiar({ pausa: false }, "Seguimos")}><Play size={15} /> Quitar pausa</button>
                : <button className="btn" onClick={() => cambiar({ pausa: true }, "En pausa")}><Pause size={15} /> Pausa</button>}
              <input className="entrada" style={{ maxWidth: 320, minHeight: 40 }} maxLength={140} placeholder="Mensaje de la pausa (opcional)"
                defaultValue={ajustes.mensajePausa || ""} onBlur={(e) => e.target.value !== (ajustes.mensajePausa || "") && cambiar({ mensajePausa: e.target.value }, "Mensaje guardado")} />
              {ajustes.emergencia
                ? <button className="btn btn-peligro" onClick={() => cambiar({ emergencia: false }, "Emergencia terminada")}>Terminar emergencia</button>
                : <button className="btn btn-peligro" onClick={() => confirm("¿Activar el modo emergencia? Ninguna sala se cerrará sola y la pantalla dirá «Pausa técnica». Ningún resultado cambia.") && cambiar({ emergencia: true }, "Modo emergencia activo")}><AlertTriangle size={15} /> Emergencia</button>}
            </div>
          </div>

          <div className="panel panel-p pila">
            <h2 style={{ fontSize: 18 }}>Tema de temporada</h2>
            <p style={{ fontSize: 14 }}>Ahora se ve: <strong style={{ color: "var(--ink)" }}>{tema.nombre}</strong>{ajustes.tema === "AUTO" ? " (por calendario, hora de Lima)" : ""}.</p>
            <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}>
              <select className="entrada" style={{ maxWidth: 260, minHeight: 40 }} value={ajustes.tema} onChange={(e) => cambiar({ tema: e.target.value }, "Tema cambiado")}>
                <option value="AUTO">Automático por fecha</option>
                {Object.values(TEMAS).map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
              <label className="fila" style={{ gap: 6, fontSize: 14 }}>hasta
                <input className="entrada" type="datetime-local" style={{ maxWidth: 220, minHeight: 40 }} defaultValue={ajustes.temaHasta?.slice(0, 16) || ""}
                  onBlur={(e) => cambiar({ temaHasta: e.target.value ? `${e.target.value}:00` : null }, "Fecha guardada")} />
              </label>
              <input className="entrada" style={{ maxWidth: 260, minHeight: 40 }} maxLength={80} placeholder="Frase propia (opcional)" defaultValue={ajustes.temaTexto || ""}
                onBlur={(e) => e.target.value !== (ajustes.temaTexto || "") && cambiar({ temaTexto: e.target.value }, "Frase guardada")} />
            </div>
            <p className="tenue" style={{ fontSize: 12.5 }}>Al pasar la fecha «hasta», vuelve solo al tema por calendario.</p>
          </div>

          <div className="panel panel-p pila">
            <h2 style={{ fontSize: 18 }}>Funciones</h2>
            <div className="interruptores">
              <Interruptor etq="Salas gratuitas" valor={ajustes.salasGratis} onCambio={(v) => cambiar({ salasGratis: v })} />
              <Interruptor etq="Lluvia de nombres" valor={ajustes.juegoLluvia} onCambio={(v) => cambiar({ juegoLluvia: v })} />
              <Interruptor etq="Sorteo clásico" valor={ajustes.juegoClasico} onCambio={(v) => cambiar({ juegoClasico: v })} />
              <Interruptor etq="Experimental" valor={ajustes.experimental} onCambio={(v) => cambiar({ experimental: v })} />
              <Interruptor etq="Pagos automáticos" valor={false} deshabilitado ayuda="Bloqueado: no hay un proveedor de pagos contratado y verificado" />
            </div>
            <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}>
              <label className="fila" style={{ gap: 6, fontSize: 14, flex: 1 }}>Dirección pública
                <input className="entrada" style={{ minHeight: 40 }} placeholder="https://…" defaultValue={ajustes.urlPublica || ""}
                  onBlur={(e) => e.target.value !== (ajustes.urlPublica || "") && cambiar({ urlPublica: e.target.value }, "Dirección guardada")} />
              </label>
            </div>
            <p className="tenue" style={{ fontSize: 12.5 }}>Es la dirección que va en el QR y en el enlace corto (la del túnel o tu dominio).</p>
          </div>
        </section>

        {/* ---------- vista previa de lo que sale en la transmisión ---------- */}
        <aside className="envivo-vista">
          <span className="etq">Así se ve en la transmisión</span>
          <div className="envivo-marco"><iframe title="Vista previa de la transmisión" src="/tv" /></div>
          <p className="tenue" style={{ fontSize: 12.5 }}>Captura la ventana de /tv con LIVE Studio u OBS en vertical. Toca «Activar sonido y voz» en esa ventana antes de salir en vivo.</p>
        </aside>
      </div>
    </AdminLayout>
  );
}

function Interruptor({ etq, valor, onCambio, deshabilitado = false, ayuda }) {
  return (
    <label className={`interruptor ${deshabilitado ? "off" : ""}`} title={ayuda}>
      <input type="checkbox" role="switch" checked={Boolean(valor)} disabled={deshabilitado} onChange={(e) => onCambio?.(e.target.checked)} />
      <span className="interruptor-pista" aria-hidden="true" />
      <span>{etq}{ayuda && <small className="tenue" style={{ display: "block", fontSize: 11.5 }}>{ayuda}</small>}</span>
    </label>
  );
}
