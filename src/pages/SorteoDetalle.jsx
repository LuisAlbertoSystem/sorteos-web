import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Dices, Minus, Plus, Share2, ShieldCheck, Trophy, X, Grid3x3, Sparkles, Clock, CloudRain, Tv } from "lucide-react";
import api, { archivoUrl } from "../api/axios";
import Cumulo from "../components/Cumulo";
import HojaPago from "../components/HojaPago";
import { Estado, Medidor, Aviso, Esqueleto } from "../components/ui";
import { useNotita } from "../lib/notita";
import { monto, mensajeError, numeroTxt, restante, fechaLarga, plural, soloDigitos } from "../lib/format";
import { useAhora, useSesion, useSondeo } from "../lib/hooks";
import { ordinal, porcentaje, probabilidad } from "../lib/lluvia";

const clave = (id) => `seleccion-${id}`;

/** Busca el número libre más cercano al que la persona quiere (para «tu número de la suerte»). */
function libreMasCercano(n, estados) {
  for (let d = 0; d < estados.length; d++) {
    if (estados[n + d] === "D") return n + d;
    if (n - d >= 0 && estados[n - d] === "D") return n - d;
  }
  return null;
}

function SorteoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notita = useNotita();
  const { logueado } = useSesion();
  const ahora = useAhora();

  const [sorteo, setSorteo] = useState(null);
  const [mapa, setMapa] = useState(null);
  const [mios, setMios] = useState([]);
  const [config, setConfig] = useState({});
  const [error, setError] = useState("");
  const [errorCompra, setErrorCompra] = useState("");
  const [seleccion, setSeleccion] = useState(() => {
    try { return new Set(JSON.parse(sessionStorage.getItem(clave(id)) || "[]")); } catch { return new Set(); }
  });
  const [cantidad, setCantidad] = useState(1);
  const [suerte, setSuerte] = useState("");
  const [resaltar, setResaltar] = useState(null);
  const [comprando, setComprando] = useState(false);
  const [compra, setCompra] = useState(null);
  // null = la vista automática: cuadrícula hasta 1000 números, galaxia para sorteos enormes
  const [vista, setVista] = useState(null);

  const cargarSorteo = useCallback(() =>
    api.get(`/sorteos/${id}`).then((r) => setSorteo(r.data)).catch((e) => setError(mensajeError(e, "No encontramos este sorteo"))), [id]);
  // Si alguien más tomó un número que tenías elegido, lo quitamos y avisamos
  const seleccionRef = useRef(seleccion);
  useEffect(() => { seleccionRef.current = seleccion; }, [seleccion]);
  const cargarMapa = useCallback(() => api.get(`/sorteos/${id}/mapa`).then(({ data }) => {
    setMapa(data);
    const perdidos = [...seleccionRef.current].filter((n) => data.estados[n] !== "D");
    if (perdidos.length) {
      setSeleccion((s) => new Set([...s].filter((n) => !perdidos.includes(n))));
      notita(`${perdidos.map((n) => numeroTxt(n, data.total)).join(", ")} ya ${perdidos.length === 1 ? "fue tomado" : "fueron tomados"}`);
    }
  }).catch(() => {}), [id, notita]);
  const cargarMios = useCallback(() => {
    if (!logueado) return;
    api.get("/boletos/mis-boletos").then((r) => setMios(r.data.filter((b) => String(b.sorteoId) === String(id)))).catch(() => {});
  }, [id, logueado]);

  useEffect(() => { cargarSorteo(); cargarMapa(); }, [cargarSorteo, cargarMapa]);
  useEffect(() => { cargarMios(); }, [cargarMios]);
  useEffect(() => { api.get("/configuracion").then((r) => setConfig(r.data)).catch(() => {}); }, []);

  const vivo = sorteo && (sorteo.estado === "ACTIVO" || sorteo.estado === "CERRADO");
  useSondeo(() => { cargarMapa(); cargarSorteo(); }, sorteo?.estado === "CERRADO" ? 4000 : 8000, Boolean(vivo));

  // La selección sobrevive a «entrar y volver»
  useEffect(() => { sessionStorage.setItem(clave(id), JSON.stringify([...seleccion])); }, [id, seleccion]);

  const misBoletos = useMemo(() => (logueado ? mios : []), [logueado, mios]);
  const propios = useMemo(() => new Set(misBoletos.filter((b) => b.estado !== "DISPONIBLE").map((b) => b.numero)), [misBoletos]);
  const maximo = sorteo?.maxPorPersona || 10;
  const permitidos = Math.max(0, maximo - propios.size);
  const porPagar = misBoletos.filter((b) => b.estado === "RESERVADO" && !b.codigoPago);

  const alternar = (n) => {
    setErrorCompra("");
    setSeleccion((s) => {
      const nuevo = new Set(s);
      if (nuevo.has(n)) nuevo.delete(n);
      else if (nuevo.size < permitidos) nuevo.add(n);
      else notita(`Puedes tener hasta ${maximo} números en este sorteo`);
      return nuevo;
    });
  };

  const buscarSuerte = (e) => {
    e.preventDefault();
    if (!mapa || suerte === "") return;
    const n = Number(suerte);
    if (n >= mapa.total) return notita(`Este sorteo va del ${numeroTxt(0, mapa.total)} al ${numeroTxt(mapa.total - 1, mapa.total)}`);
    const libre = libreMasCercano(n, mapa.estados);
    if (libre == null) return notita("Ya no quedan números libres");
    setResaltar(libre);
    if (libre !== n) notita(`El ${numeroTxt(n, mapa.total)} está tomado; el libre más cercano es el ${numeroTxt(libre, mapa.total)}`);
    if (!seleccion.has(libre)) alternar(libre);
    setSuerte("");
  };

  const reservar = async () => {
    if (!logueado) {
      navigate(`/entrar?volver=${encodeURIComponent(`/sorteos/${id}`)}`);
      return;
    }
    setComprando(true);
    setErrorCompra("");
    try {
      const cuerpo = seleccion.size ? { numeros: [...seleccion] } : { cantidad };
      const { data } = await api.post(`/boletos/comprar/${id}`, cuerpo);
      setCompra(data);
      setSeleccion(new Set());
      setResaltar(null);
      setCantidad(1);
    } catch (err) {
      setErrorCompra(mensajeError(err, "No se pudo reservar"));
    } finally {
      setComprando(false);
      cargarMapa();
      cargarMios();
      cargarSorteo();
    }
  };

  const compartir = async () => {
    const url = window.location.href;
    const texto = `${sorteo.titulo} · ${monto(sorteo.precioPorNumero)} el número`;
    if (navigator.share) {
      try { await navigator.share({ title: sorteo.titulo, text: texto, url }); } catch { /* cancelado */ }
    } else {
      await navigator.clipboard?.writeText(url);
      notita("Enlace copiado");
    }
  };

  if (error && !sorteo) {
    return (
      <div className="marco pagina pila-g">
        <Aviso tipo="error">{error}</Aviso>
        <Link to="/" className="btn" style={{ alignSelf: "flex-start" }}><ArrowLeft size={16} /> Volver</Link>
      </div>
    );
  }

  // Una sala gratuita no tiene tablero ni pago: se entra con un alias en la sala en vivo
  if (sorteo?.acceso === "GRATIS") return <Navigate to={`/sorteos/${sorteo.id}/en-vivo`} replace />;

  if (!sorteo || !mapa) {
    return (
      <div className="marco pagina dos">
        <div className="cumulo-caja"><Esqueleto alto="100%" estilo={{ borderRadius: "50%" }} /></div>
        <div className="pila-g"><Esqueleto alto={20} ancho="40%" /><Esqueleto alto={60} /><Esqueleto alto={200} /></div>
      </div>
    );
  }

  const t = mapa.total;
  const imagen = archivoUrl(sorteo.imagenUrl);
  const activo = sorteo.estado === "ACTIVO";
  const aReservar = seleccion.size || cantidad;
  const conteo = { D: 0, R: 0, V: 0 };
  for (const c of mapa.estados) conteo[c]++;
  const cuadricula = vista ? vista === "cuadricula" : t <= 1000;
  const msRonda = sorteo.rondaFaroFecha ? new Date(sorteo.rondaFaroFecha).getTime() - ahora : null;
  const lluvia = sorteo.modalidad === "LLUVIA";
  const resultados = sorteo.resultados || [];
  const premiados = new Set(resultados.filter((r) => r.premio).map((r) => r.numero));
  const esGanador = (n) => sorteo.estado === "FINALIZADO" && (lluvia ? premiados.has(n) : sorteo.numeroGanador === n);
  const misVendidos = misBoletos.filter((b) => b.estado === "VENDIDO").length;
  const chance = misVendidos ? probabilidad(misVendidos, Math.max(conteo.V, misVendidos), sorteo.cantidadGanadores || 1) : 0;

  return (
    <main className="marco pagina">
      <div className="fila-sep" style={{ marginBottom: 16 }}>
        <Link to="/" className="btn btn-chico btn-fantasma"><ArrowLeft size={15} /> Sorteos</Link>
        <button className="btn btn-chico" onClick={compartir}><Share2 size={15} /> Compartir</button>
      </div>

      <div className="dos">
        <section className="panel panel-p">
          <div className="fila-sep" style={{ marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: 20 }}>Tablero de números</h2>
              <span className="tenue" style={{ fontSize: 13 }}>{activo ? "Toca un número libre para elegirlo" : "Así quedó el tablero"}</span>
            </div>
            {t <= 3000 && (
              <div className="vistas" role="group" aria-label="Cómo ver el tablero">
                <button className={cuadricula ? "on" : ""} onClick={() => setVista("cuadricula")} aria-pressed={cuadricula}><Grid3x3 size={14} /> Números</button>
                <button className={!cuadricula ? "on" : ""} onClick={() => setVista("galaxia")} aria-pressed={!cuadricula}><Sparkles size={14} /> Galaxia</button>
              </div>
            )}
          </div>

          {cuadricula ? (
            <div className="tabla-numeros">
              {Array.from({ length: t }, (_, n) => {
                const e = mapa.estados[n];
                const libre = e === "D" && !propios.has(n);
                const gana = esGanador(n);
                return (
                  <button
                    key={n}
                    className={`${e} ${propios.has(n) ? "propio" : ""} ${seleccion.has(n) ? "sel" : ""} ${gana ? "gana" : ""}`}
                    disabled={!activo || !libre}
                    onClick={() => alternar(n)}
                    aria-pressed={seleccion.has(n)}
                    aria-label={`Número ${n}, ${gana ? "ganador" : propios.has(n) ? "tuyo" : e === "D" ? "libre" : e === "R" ? "reservado" : "vendido"}`}
                  >
                    {numeroTxt(n, t)}
                  </button>
                );
              })}
            </div>
          ) : (
            <Cumulo
              total={t}
              estados={mapa.estados}
              propios={propios}
              seleccion={seleccion}
              resaltar={resaltar}
              ganador={sorteo.estado === "FINALIZADO" ? sorteo.numeroGanador : null}
              elegible={activo && permitidos > 0}
              onElegir={alternar}
              etiqueta={`Tablero: ${conteo.V} vendidos, ${conteo.R} reservados, ${conteo.D} libres`}
            />
          )}

          <div className="leyenda" style={{ marginTop: 12 }}>
            <span><i style={{ background: "rgba(255,255,255,.12)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.25)" }} />Libres {conteo.D}</span>
            <span><i style={{ background: "var(--amber)" }} />Apartados {conteo.R}</span>
            <span><i style={{ background: "var(--grad)" }} />Vendidos {conteo.V}</span>
            {seleccion.size > 0 && <span><i style={{ background: "var(--cyan)" }} />Elegidos {seleccion.size}</span>}
            {propios.size > 0 && <span><i style={{ background: "#fff", boxShadow: "0 0 0 2px var(--violet)" }} />Tuyos {propios.size}</span>}
          </div>
        </section>

        <section className="pila-g">
          <div className="panel panel-p pila-g">
            {imagen && <div style={{ aspectRatio: "16/9", borderRadius: 16, background: `center/cover url("${imagen}")` }} role="img" aria-label={sorteo.titulo} />}
            <div className="pila" style={{ gap: 10 }}>
              <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}>
                <Estado estado={sorteo.estado} texto={activo ? "En vivo" : undefined} />
                {lluvia && <span className="lluvia-etq"><CloudRain size={13} /> Lluvia de nombres</span>}
              </div>
              <h1 style={{ fontSize: "clamp(26px,3vw,38px)" }}>{sorteo.titulo}</h1>
              {sorteo.premio && <p style={{ fontSize: 16, color: "var(--ink)" }}><Trophy size={15} color="var(--amber)" style={{ verticalAlign: -2, marginRight: 6 }} />{sorteo.premio}</p>}
              {sorteo.descripcion && <p>{sorteo.descripcion}</p>}
              {lluvia && (
                <p style={{ fontSize: 14 }}>
                  {plural(sorteo.cantidadGanadores, "premio", "premios")}{sorteo.suplentes > 0 && ` y ${plural(sorteo.suplentes, "suplente", "suplentes")}`} del mismo sorteo verificable.
                  Al cerrar, los nombres caen en una sala en vivo y se revelan del último premio al primero.
                </p>
              )}
            </div>

            <div className="pila" style={{ gap: 4 }}>
              <div className="precio"><span className="cifra" style={{ fontSize: 32 }}>{monto(sorteo.precioPorNumero)}</span><span className="tenue">por número</span></div>
              {sorteo.fechaSorteo && <span className="tenue" style={{ fontSize: 13 }}>Sorteo anunciado para el {fechaLarga(sorteo.fechaSorteo)}</span>}
            </div>
            <Medidor vendidos={conteo.V} reservados={conteo.R} total={t} />
          </div>

          {porPagar.length > 0 && (
            <Aviso tipo="ambar">
              Tienes {plural(porPagar.length, "número", "números")} por pagar.{" "}
              <button className="btn btn-chico" style={{ marginLeft: 6 }} onClick={() => setCompra({ boletos: porPagar.map((b) => ({ id: b.id, numero: b.numero })), expiraEn: porPagar.map((b) => b.expiraEn).filter(Boolean).sort()[0] })}>
                Pagar ahora
              </button>
            </Aviso>
          )}

          {activo && (
            <div className="panel panel-p pila-g">
              {permitidos === 0 ? (
                <Aviso>Ya tienes {maximo} números en este sorteo, el máximo por persona. ¡Suerte!</Aviso>
              ) : (
                <>
                  {seleccion.size > 0 ? (
                    <div className="pila" style={{ gap: 10 }}>
                      <span className="etq">Tus elegidos</span>
                      <div className="fila" style={{ flexWrap: "wrap", gap: 6 }}>
                        {[...seleccion].sort((a, b) => a - b).map((n) => (
                          <span key={n} className="num-chip">
                            {numeroTxt(n, t)}
                            <button onClick={() => alternar(n)} aria-label={`Quitar ${n}`}><X size={13} /></button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="fila-sep">
                      <span className="fila" style={{ gap: 8 }}><Dices size={18} color="var(--pink)" /> ¿Cuántos al azar?</span>
                      <div className="fila" style={{ gap: 4 }} role="group" aria-label="Cantidad de números">
                        <button className="btn btn-icono" onClick={() => setCantidad((c) => Math.max(1, c - 1))} disabled={cantidad <= 1} aria-label="Uno menos"><Minus size={16} /></button>
                        <span className="cifra" style={{ fontSize: 24, minWidth: 44, textAlign: "center" }} aria-live="polite">{cantidad}</span>
                        <button className="btn btn-icono" onClick={() => setCantidad((c) => Math.min(permitidos, conteo.D, c + 1))} disabled={cantidad >= Math.min(permitidos, conteo.D)} aria-label="Uno más"><Plus size={16} /></button>
                      </div>
                    </div>
                  )}

                  <form onSubmit={buscarSuerte} className="fila" style={{ gap: 8 }}>
                    <input
                      className="entrada mono"
                      inputMode="numeric"
                      placeholder="¿Tienes un número de la suerte?"
                      value={suerte}
                      onChange={(e) => setSuerte(soloDigitos(e.target.value).slice(0, String(t).length))}
                      aria-label="Buscar mi número de la suerte"
                    />
                    <button className="btn" disabled={suerte === ""}>Buscar</button>
                  </form>

                  {errorCompra && <Aviso tipo="error">{errorCompra}</Aviso>}

                  <button className="btn btn-senal btn-grande btn-bloque" onClick={reservar} disabled={comprando || conteo.D === 0}>
                    {conteo.D === 0
                      ? "Sin números libres"
                      : comprando
                        ? "Apartando…"
                        : !logueado
                          ? "Entrar para reservar"
                          : `Reservar ${plural(aReservar, "número", "números")} · ${monto(Number(sorteo.precioPorNumero) * aReservar)}`}
                  </button>
                  <p className="tenue" style={{ fontSize: 12, textAlign: "center" }}>
                    Te los apartamos {config.minutosReserva || 60} min mientras pagas con Yape o Plin · Hasta {maximo} por persona
                    {propios.size > 0 && ` (ya tienes ${propios.size})`}
                  </p>
                  {misVendidos > 0 && (
                    <p className="tenue" style={{ fontSize: 12, textAlign: "center", marginTop: -8 }}>
                      Con lo vendido ahora, tu probabilidad de ganar {lluvia && sorteo.cantidadGanadores > 1 ? "al menos un premio" : "el premio"} es <span className="mono suave">{porcentaje(chance)}</span>
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {sorteo.estado === "CERRADO" && (
            <div className="panel panel-p pila-g" style={{ textAlign: "center", alignItems: "center" }}>
              <Clock size={28} color="var(--amber)" />
              <div>
                <div className="etq">Ventas cerradas · {lluvia ? "los ganadores salen" : "el ganador sale"} en</div>
                <div className="cifra" style={{ fontSize: 48, margin: "10px 0" }}>{msRonda != null && msRonda > 0 ? restante(msRonda) : "Sorteando…"}</div>
                <p style={{ fontSize: 14 }}>Las ventas cerraron y la lista de participantes quedó sellada. El ganador lo decide un número aleatorio público que nadie conoce de antemano, ni siquiera nosotros.</p>
              </div>
              <div className="fila" style={{ gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                <Link to={`/sorteos/${id}/en-vivo`} className="btn btn-senal"><Tv size={16} /> Míralo en vivo</Link>
                <Link to={`/sorteos/${id}/verificar`} className="btn"><ShieldCheck size={16} /> Ver la lista sellada</Link>
              </div>
            </div>
          )}

          {sorteo.estado === "FINALIZADO" && lluvia && (
            <div className="panel panel-p pila-g">
              <div className="fila-sep">
                <span className="etq">Ganadores</span>
                <Link to={`/sorteos/${id}/en-vivo`} className="btn btn-chico"><Tv size={14} /> Ver la función</Link>
              </div>
              <ol className="lista-premios">
                {resultados.map((r) => (
                  <li key={r.posicion}>
                    <span className="tenue">{r.premio ? `${ordinal(r.posicion)} premio` : `Suplente ${r.posicion - sorteo.cantidadGanadores}`}</span>
                    <span className={`fuerte ${propios.has(r.numero) ? "mio" : ""}`}>{r.nombre} <span className="mono tenue">· {numeroTxt(r.numero, t)}</span></span>
                  </li>
                ))}
              </ol>
              {resultados.some((r) => r.premio && propios.has(r.numero)) && <Aviso tipo="ok">¡Uno de tus números ganó! Te escribiremos para entregarte el premio.</Aviso>}
              {!resultados.some((r) => r.premio && propios.has(r.numero)) && resultados.some((r) => propios.has(r.numero)) && (
                <Aviso>Quedaste de suplente: si algún premio no se entrega, pasa a ti.</Aviso>
              )}
              <Link to={`/sorteos/${id}/verificar`} className="btn btn-senal" style={{ alignSelf: "center" }}><ShieldCheck size={16} /> Verificar el resultado</Link>
            </div>
          )}

          {sorteo.estado === "FINALIZADO" && !lluvia && (
            <div className="panel panel-p pila-g" style={{ textAlign: "center", alignItems: "center" }}>
              <span className="etq">Número ganador</span>
              <div className="ganador-grande iris-txt">{numeroTxt(sorteo.numeroGanador ?? 0, t)}</div>
              <p style={{ fontSize: 16, color: "var(--ink)" }}>{sorteo.ganadorNombre}</p>
              {propios.has(sorteo.numeroGanador) && <Aviso tipo="ok">¡Es tu número! Te escribiremos para entregarte el premio.</Aviso>}
              {sorteo.metodo === "VERIFICABLE" ? (
                <Link to={`/sorteos/${id}/verificar`} className="btn btn-senal"><ShieldCheck size={16} /> Verificar el resultado</Link>
              ) : (
                <span className="tenue" style={{ fontSize: 13 }}>Sorteo realizado de forma manual.</span>
              )}
            </div>
          )}

          {sorteo.estado === "CANCELADO" && <Aviso tipo="error">Este sorteo fue cancelado. Si pagaste, te devolveremos el dinero.</Aviso>}

          {sorteo.bases && (
            <details className="panel panel-p">
              <summary style={{ cursor: "pointer" }} className="etq">Bases de este sorteo</summary>
              <p style={{ whiteSpace: "pre-line", marginTop: 12, fontSize: 14 }}>{sorteo.bases}</p>
            </details>
          )}
        </section>
      </div>

      {compra && (
        <HojaPago
          abierta
          onCerrar={() => { setCompra(null); cargarMios(); }}
          boletos={compra.boletos}
          precio={sorteo.precioPorNumero}
          total={t}
          sorteoTitulo={sorteo.titulo}
          expiraEn={compra.expiraEn}
          minutosReserva={config.minutosReserva}
          onListo={() => { cargarMios(); cargarMapa(); }}
        />
      )}
    </main>
  );
}

export default SorteoDetalle;
