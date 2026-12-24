import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles, Wallet, Radio } from "lucide-react";
import api from "../api/axios";
import Cumulo from "../components/Cumulo";
import TarjetaSorteo from "../components/TarjetaSorteo";
import Marca from "../components/Marca";
import { Estado, Medidor, Esqueleto } from "../components/ui";
import { Pie } from "../components/Barra";
import { monto, numeroTxt, fecha } from "../lib/format";
import { useSondeo } from "../lib/hooks";

/**
 * La portada ES el sorteo destacado: su cúmulo en vivo y un solo botón.
 * Nada de banners ni «por qué elegirnos»: lo que importa se ve en el primer vistazo.
 */
function Inicio() {
  const [sorteos, setSorteos] = useState(null);
  const [mapa, setMapa] = useState(null);

  useEffect(() => {
    api.get("/sorteos").then((r) => setSorteos(r.data)).catch(() => setSorteos([]));
  }, []);

  const activos = (sorteos || []).filter((s) => s.estado === "ACTIVO" || s.estado === "CERRADO");
  const resultados = (sorteos || []).filter((s) => s.estado === "FINALIZADO").sort((a, b) => b.id - a.id);
  // Destacado: el activo que más se está moviendo
  const destacado = [...activos].sort((a, b) => (b.vendidos + b.reservados) / b.totalNumeros - (a.vendidos + a.reservados) / a.totalNumeros)[0];
  const otros = activos.filter((s) => s.id !== destacado?.id);

  const cargarMapa = () => destacado && api.get(`/sorteos/${destacado.id}/mapa`).then((r) => setMapa(r.data)).catch(() => {});
  useEffect(() => { cargarMapa(); }, [destacado?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useSondeo(cargarMapa, 10000, Boolean(destacado));

  if (sorteos === null) {
    return (
      <div className="marco portada">
        <Esqueleto alto={420} estilo={{ borderRadius: "50%", aspectRatio: 1, height: "auto", maxWidth: 520 }} />
        <div className="pila-g"><Esqueleto alto={20} ancho="40%" /><Esqueleto alto={56} /><Esqueleto alto={48} ancho="60%" /></div>
      </div>
    );
  }

  return (
    <>
      <main className="marco">
        {destacado ? (
          <section className="portada">
            <div>
              {mapa ? (
                <Cumulo total={mapa.total} estados={mapa.estados} etiqueta={`Números de ${destacado.titulo}: ${destacado.vendidos} vendidos de ${destacado.totalNumeros}`} />
              ) : (
                <div className="cumulo-caja"><Esqueleto alto="100%" estilo={{ borderRadius: "50%" }} /></div>
              )}
            </div>
            <div className="portada-info entrar">
              <div className="fila" style={{ gap: 10 }}>
                <Estado estado={destacado.estado} texto={destacado.estado === "ACTIVO" ? "En vivo" : undefined} />
                <span className="etq">{destacado.totalNumeros} números · {destacado.maxPorPersona ? `hasta ${destacado.maxPorPersona} por persona` : ""}</span>
              </div>
              <h1>{destacado.titulo}</h1>
              {destacado.premio && <p style={{ fontSize: 17 }}>{destacado.premio}</p>}
              <div className="precio">
                <span className="cifra">{monto(destacado.precioPorNumero)}</span>
                <span className="tenue">por número</span>
              </div>
              <div className="pila" style={{ gap: 8, maxWidth: 420 }}>
                <Medidor vendidos={destacado.vendidos} reservados={destacado.reservados} total={destacado.totalNumeros} />
                <span className="tenue" style={{ fontSize: 13 }}>
                  Quedan <span className="mono suave">{destacado.disponibles}</span> libres
                  {destacado.fechaSorteo && <> · sorteo el {fecha(destacado.fechaSorteo)}</>}
                </span>
              </div>
              <div className="fila" style={{ flexWrap: "wrap" }}>
                <Link to={`/sorteos/${destacado.id}`} className="btn btn-senal btn-grande">
                  {destacado.estado === "ACTIVO" ? "Elegir mis números" : "Ver el sorteo"} <ArrowRight size={18} />
                </Link>
                <Link to="/como-funciona" className="btn btn-fantasma"><ShieldCheck size={16} /> Ganador verificable</Link>
              </div>
            </div>
          </section>
        ) : (
          <section className="vacio" style={{ padding: "90px 20px" }}>
            <Marca tam={64} />
            <h2 style={{ color: "var(--hueso)" }}>Sin señales por ahora</h2>
            <p>Pronto abrimos un nuevo sorteo. Vuelve en unos días.</p>
          </section>
        )}

        {otros.length > 0 && (
          <section style={{ marginTop: 30 }}>
            <div className="cabeza"><div><span className="etq">Otras señales</span><h2>Más sorteos abiertos</h2></div></div>
            <div className="rejilla">{otros.map((s) => <TarjetaSorteo key={s.id} sorteo={s} />)}</div>
          </section>
        )}

        <section style={{ marginTop: 56 }}>
          <div className="cabeza"><div><span className="etq">Protocolo</span><h2>Así funciona</h2></div></div>
          <div className="pasos">
            <div><Sparkles size={18} color="var(--senal)" /><h3>Elige o deja que el azar elija</h3><p>Toca estrellas libres del cúmulo o pide números al azar.</p></div>
            <div><Wallet size={18} color="var(--senal)" /><h3>Un solo Yape por todo</h3><p>Pagas el total, escribes el código y listo. Los apartamos mientras tanto.</p></div>
            <div><Radio size={18} color="var(--senal)" /><h3>Señal del faro público</h3><p>Al cerrar, una señal aleatoria mundial que nadie controla decide al ganador.</p></div>
            <div><ShieldCheck size={18} color="var(--senal)" /><h3>Compruébalo tú</h3><p>Tu navegador repite la cuenta y confirma que nadie hizo trampa.</p></div>
          </div>
        </section>

        {resultados.length > 0 && (
          <section style={{ marginTop: 56 }}>
            <div className="cabeza"><div><span className="etq">Archivo</span><h2>Resultados</h2></div></div>
            <div className="panel lista-filas" style={{ padding: "4px 16px" }}>
              {resultados.slice(0, 8).map((s) => (
                <Link key={s.id} to={`/sorteos/${s.id}`} className="fila-enlace">
                  <span className="mini cifra iris-txt" style={{ display: "grid", placeItems: "center", fontSize: 18 }}>
                    {numeroTxt(s.numeroGanador ?? 0, s.totalNumeros)}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontWeight: 500 }}>{s.titulo}</span>
                    <span className="tenue" style={{ fontSize: 13 }}>Ganó {s.ganadorNombre || "—"}</span>
                  </span>
                  {s.metodo === "VERIFICABLE" ? <span className="fila tenue" style={{ gap: 6, fontSize: 12 }}><ShieldCheck size={14} /> Verificable</span> : <span className="etq">Manual</span>}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Pie />
    </>
  );
}

export default Inicio;
