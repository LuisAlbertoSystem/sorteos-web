import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles, Trophy, Calendar } from "lucide-react";
import api from "../api/axios";
import Armadillo from "../components/Armadillo";
import TarjetaSorteo, { ImagenSorteo } from "../components/TarjetaSorteo";
import { Medidor, Esqueleto, CuentaArriba } from "../components/ui";
import { Pie } from "../components/Barra";
import { monto, numeroTxt, fecha } from "../lib/format";
import { useSesion } from "../lib/hooks";
import { useEnVivo } from "../lib/envivo";
import { temaVigente } from "../lib/temas";
import Xeno from "../components/Xeno";

const BOLAS = [
  { n: "07", c: "#ff4d9d", top: "2%", left: "6%", d: "0s" },
  { n: "23", c: "#8b5cf6", top: "8%", left: "78%", d: "1.2s" },
  { n: "41", c: "#22d3ee", top: "62%", left: "-2%", d: "2.4s" },
  { n: "88", c: "#ffb020", top: "80%", left: "16%", d: "0.6s" },
  { n: "15", c: "#34d399", top: "36%", left: "88%", d: "3s" },
];

const PASOS = [
  ["Elige tus números", "Tócalos en el tablero o pide que te los demos al azar. Si tienes un número de la suerte, búscalo."],
  ["Paga con un solo Yape", "Pagas el total con Yape o Plin y escribes el código de la operación. Te los apartamos mientras tanto."],
  ["Se cierra y se sortea", "El ganador sale de un número aleatorio público que nadie conoce antes: ni nosotros."],
  ["Compruébalo tú", "Con un botón, tu propio celular repite la cuenta y te confirma que nadie hizo trampa."],
];

function Inicio() {
  const { logueado } = useSesion();
  const [sorteos, setSorteos] = useState(null);
  const enVivo = useEnVivo(15000);
  const tema = temaVigente(enVivo);

  useEffect(() => {
    api.get("/sorteos").then((r) => setSorteos(r.data)).catch(() => setSorteos([]));
  }, []);

  const lista = sorteos || [];
  const activos = lista.filter((s) => s.estado === "ACTIVO" || s.estado === "CERRADO");
  const resultados = lista.filter((s) => s.estado === "FINALIZADO").sort((a, b) => b.id - a.id);
  // Destacado: el sorteo abierto que más se está moviendo
  const destacado = [...activos].sort((a, b) => (b.vendidos + b.reservados) / b.totalNumeros - (a.vendidos + a.reservados) / a.totalNumeros)[0];
  const otros = activos.filter((s) => s.id !== destacado?.id);
  const abiertos = activos.filter((s) => s.estado === "ACTIVO");
  const dePago = abiertos.filter((s) => s.acceso !== "GRATIS");
  const desde = dePago.length ? Math.min(...dePago.map((s) => Number(s.precioPorNumero))) : null;
  const antena = enVivo?.sorteoEnAntena ? lista.find((s) => s.id === enVivo.sorteoEnAntena) : null;
  const libres = abiertos.reduce((a, s) => a + (s.disponibles ?? 0), 0);

  return (
    <>
      <main className="marco">
        {antena && antena.estado !== "CANCELADO" && (
          <Link to={`/sorteos/${antena.id}/en-vivo`} className="panel en-vivo-ahora">
            <Xeno size={64} animo="saluda" atuendo={tema.atuendo} />
            <span className="pila" style={{ gap: 2, minWidth: 0, flex: 1 }}>
              <span className="etq" style={{ color: "var(--pink)" }}><span className="punto-vivo" /> En vivo ahora{antena.acceso === "GRATIS" ? " · gratis" : ""}</span>
              <strong className="en-vivo-titulo">{antena.titulo}</strong>
              {antena.premio && <span className="suave" style={{ fontSize: 14 }}>{antena.premio}</span>}
            </span>
            <span className="btn btn-senal">{antena.estado === "ACTIVO" && antena.acceso === "GRATIS" ? "Entrar gratis" : "Ver en vivo"} <ArrowRight size={16} /></span>
          </Link>
        )}
        <section className="hero">
          <div className="hero-texto entrar">
            <span className="pill"><Sparkles size={15} color="#ffb020" /> Sorteos en vivo · pagas con Yape o Plin</span>
            <h1>Tu próximo número puede ser <span className="iris-txt">el ganador</span></h1>
            <p>Elige tus números en el tablero, paga con un solo Yape y mira cómo se elige al ganador con un sorteo que tú mismo puedes comprobar.</p>
            <div className="hero-acciones">
              {destacado ? (
                <Link to={`/sorteos/${destacado.id}`} className="btn btn-senal btn-grande">Elegir mis números <ArrowRight size={18} /></Link>
              ) : (
                <a href="#sorteos" className="btn btn-senal btn-grande">Ver sorteos <ArrowRight size={18} /></a>
              )}
              <Link to="/como-funciona" className="btn btn-grande"><ShieldCheck size={17} /> Cómo se elige al ganador</Link>
            </div>
          </div>

          <div className="tombola-escena" aria-hidden="true">
            <div className="tombola" />
            <div className="tombola-centro"><Armadillo size={150} /></div>
            {BOLAS.map((b) => (
              <div key={b.n} className="bola" style={{ top: b.top, left: b.left, background: `radial-gradient(circle at 30% 30%, ${b.c}, #0b0d24 120%)`, animationDelay: b.d }}>{b.n}</div>
            ))}
            {desde !== null && (
              <div className="panel boleto-flotante">
                <div className="tenue" style={{ fontSize: 12 }}>Números desde</div>
                <div className="cifra iris-txt" style={{ fontSize: 32 }}>{monto(desde)}</div>
              </div>
            )}
          </div>
        </section>

        {sorteos !== null && lista.length > 0 && (
          <section className="cifras">
            <div className="panel"><div className="cifra"><CuentaArriba valor={abiertos.length} /></div><span className="suave">Sorteos abiertos</span></div>
            <div className="panel"><div className="cifra"><CuentaArriba valor={libres} /></div><span className="suave">Números libres ahora</span></div>
            <div className="panel"><div className="cifra"><CuentaArriba valor={resultados.length} /></div><span className="suave">Ganadores publicados</span></div>
          </section>
        )}

        <section id="sorteos" className="seccion" style={{ scrollMarginTop: 90 }}>
          <div className="cabeza"><div><span className="etq">Edición actual</span><h2>Sorteos abiertos</h2></div></div>

          {sorteos === null ? (
            <div className="rejilla"><Esqueleto alto={360} /><Esqueleto alto={360} /><Esqueleto alto={360} /></div>
          ) : !destacado ? (
            <div className="panel vacio">
              <Armadillo size={90} />
              <h3 style={{ color: "var(--ink)" }}>Pronto abrimos un nuevo sorteo</h3>
              <p>Vuelve en unos días: aquí aparecerá con su premio y su tablero.</p>
            </div>
          ) : (
            <div className="pila-g">
              <Link to={`/sorteos/${destacado.id}`} className="panel destacado entrar">
                <ImagenSorteo sorteo={destacado} tamArmadillo={140} />
                <div className="destacado-cuerpo">
                  <span className="etq" style={{ color: "var(--pink)" }}>El más movido</span>
                  <h2>{destacado.titulo}</h2>
                  {destacado.premio && <p style={{ fontSize: 16 }}><Trophy size={15} color="var(--amber)" style={{ verticalAlign: -2, marginRight: 6 }} />{destacado.premio}</p>}
                  <div className="precio"><span className="cifra">{monto(destacado.precioPorNumero)}</span><span className="tenue">por número</span></div>
                  <Medidor vendidos={destacado.vendidos} reservados={destacado.reservados} total={destacado.totalNumeros} />
                  <div className="fila" style={{ flexWrap: "wrap", gap: 16, fontSize: 13 }}>
                    <span className="suave"><b style={{ color: "var(--ink)" }}>{destacado.disponibles}</b> libres de {destacado.totalNumeros}</span>
                    {destacado.fechaSorteo && <span className="suave fila" style={{ gap: 6 }}><Calendar size={14} /> Sorteo el {fecha(destacado.fechaSorteo)}</span>}
                  </div>
                  <span className="btn btn-senal" style={{ alignSelf: "flex-start" }}>
                    {destacado.estado === "ACTIVO" ? "Elegir mis números" : "Ver el sorteo"} <ArrowRight size={16} />
                  </span>
                </div>
              </Link>
              {otros.length > 0 && <div className="rejilla">{otros.map((s) => <TarjetaSorteo key={s.id} sorteo={s} />)}</div>}
            </div>
          )}
        </section>

        <section className="seccion">
          <div className="cabeza"><div><span className="etq">Así de simple</span><h2>Cómo participar</h2></div></div>
          <div className="pasos">
            {PASOS.map(([t, d], i) => (
              <div key={t} className="panel paso">
                <span className="paso-num">{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        {resultados.length > 0 && (
          <section className="seccion">
            <div className="cabeza">
              <div><span className="etq">Ganadores</span><h2>Últimos resultados</h2></div>
              <Link to="/ganadores" className="btn btn-chico"><ShieldCheck size={15} /> Ver todos y comprobar</Link>
            </div>
            <div className="panel lista-filas" style={{ padding: "6px 14px" }}>
              {resultados.slice(0, 8).map((s) => (
                <Link key={s.id} to={`/sorteos/${s.id}`} className="fila-enlace">
                  <span className="mini cifra" style={{ display: "grid", placeItems: "center", fontSize: 20 }}>
                    <span className="iris-txt">{numeroTxt(s.numeroGanador ?? 0, s.totalNumeros)}</span>
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontWeight: 600 }}>{s.titulo}</span>
                    <span className="tenue" style={{ fontSize: 13 }}>Ganó {s.ganadorNombre || "—"}</span>
                  </span>
                  {s.metodo === "VERIFICABLE"
                    ? <span className="estado estado-finalizado"><ShieldCheck size={13} /> Verificable</span>
                    : <span className="tenue" style={{ fontSize: 12 }}>Manual</span>}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="banda">
          <div>
            <h2>¿Listo para probar tu suerte?</h2>
            <p>{logueado ? "Tus números y pagos están en un solo lugar." : "Crea tu cuenta gratis en un minuto y elige tus números."}</p>
          </div>
          <Link to={logueado ? "/mis-numeros" : "/registro"} className="btn btn-grande">
            {logueado ? "Ver mis números" : "Crear mi cuenta"} <ArrowRight size={17} />
          </Link>
        </section>
      </main>
      <Pie />
    </>
  );
}

export default Inicio;
