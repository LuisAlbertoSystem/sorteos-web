import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, ArrowRight, Tv } from "lucide-react";
import api from "../api/axios";
import HojaPago from "../components/HojaPago";
import Armadillo from "../components/Armadillo";
import { Aviso, Estado, Esqueleto, Anillo } from "../components/ui";
import { monto, numeroTxt, restante, plural, fecha } from "../lib/format";
import { useAhora } from "../lib/hooks";
import { ordinal } from "../lib/lluvia";

/** Un boleto: número grande a la izquierda y su estado en palabras simples a la derecha. */
function Boleto({ b, total, ganador, suplente, puesto }) {
  const revision = b.estado === "RESERVADO" && b.codigoPago;
  const franja = ganador ? "var(--amber)" : b.estado === "VENDIDO" ? "var(--green)" : revision ? "var(--violet)" : "var(--amber)";
  return (
    <div className={`boleto ${ganador ? "ganador" : ""}`} style={{ "--c": franja }}>
      <div className={`boleto-num ${ganador || b.estado === "VENDIDO" ? "iris-txt" : ""}`}>{numeroTxt(b.numero, total)}</div>
      <div className="boleto-cuerpo">
        <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}>
          <Estado estado={ganador ? "GANADOR" : revision ? "REVISION" : b.estado} texto={ganador ? (puesto ? `¡Ganaste el ${ordinal(puesto)} premio!` : "¡Ganaste!") : undefined} />
          {suplente && <span className="lluvia-etq">Suplente n.º {suplente}</span>}
        </div>
        <span className="tenue" style={{ fontSize: 13 }}>
          {ganador ? "Tu número salió. Te escribiremos para entregarte el premio." : suplente ? "Si algún premio no se entrega, pasa a ti. Te avisaremos." : revision ? <>Código <span className="mono suave">{b.codigoPago}</span> · lo estamos revisando</> :
            b.estado === "VENDIDO" ? "Pago confirmado. Ya participa." :
              `Apartado el ${fecha(b.fechaCompra)}`}
        </span>
      </div>
    </div>
  );
}

function MisNumeros() {
  const [boletos, setBoletos] = useState(null);
  const [sorteos, setSorteos] = useState({});
  const [config, setConfig] = useState({});
  const [pagando, setPagando] = useState(null);
  const [error, setError] = useState("");
  const ahora = useAhora();

  const cargar = useCallback(() => {
    api.get("/boletos/mis-boletos").then((r) => setBoletos(r.data)).catch(() => setError("No pudimos cargar tus números"));
  }, []);

  useEffect(() => {
    cargar();
    api.get("/sorteos").then((r) => setSorteos(Object.fromEntries(r.data.map((s) => [s.id, s])))).catch(() => {});
    api.get("/configuracion").then((r) => setConfig(r.data)).catch(() => {});
  }, [cargar]);

  // Agrupados por sorteo, y los sorteos con algo por pagar primero
  const grupos = useMemo(() => {
    const m = new Map();
    (boletos || []).forEach((b) => {
      if (!m.has(b.sorteoId)) m.set(b.sorteoId, []);
      m.get(b.sorteoId).push(b);
    });
    return [...m.entries()]
      .map(([sorteoId, lista]) => ({ sorteoId, lista: lista.sort((a, b) => a.numero - b.numero) }))
      .sort((a, b) => {
        const pa = a.lista.some((x) => x.estado === "RESERVADO" && !x.codigoPago) ? 0 : 1;
        const pb = b.lista.some((x) => x.estado === "RESERVADO" && !x.codigoPago) ? 0 : 1;
        return pa - pb || b.sorteoId - a.sorteoId;
      });
  }, [boletos]);

  return (
    <main className="marco pagina">
      <div className="cabeza">
        <div><span className="etq">Tu suerte</span><h1 style={{ fontSize: "clamp(28px,3.4vw,40px)" }}>Mis números</h1></div>
        <Link to="/" className="btn">Ver sorteos <ArrowRight size={16} /></Link>
      </div>

      {error && <Aviso tipo="error">{error}</Aviso>}
      {boletos === null && !error && <div className="pila"><Esqueleto alto={110} /><Esqueleto alto={110} /></div>}

      {boletos?.length === 0 && (
        <div className="panel vacio">
          <Armadillo size={90} />
          <p>Todavía no tienes números. Elige un sorteo y toca los números que quieras.</p>
          <Link to="/" className="btn btn-senal">Ver sorteos</Link>
        </div>
      )}

      <div className="pila-g">
        {grupos.map(({ sorteoId, lista }) => {
          const s = sorteos[sorteoId];
          const total = s?.totalNumeros || 1000;
          const porPagar = lista.filter((b) => b.estado === "RESERVADO" && !b.codigoPago);
          const vence = porPagar.map((b) => b.expiraEn).filter(Boolean).sort()[0];
          const quedaMs = vence ? new Date(vence).getTime() - ahora : null;
          const precio = lista[0]?.precioPorNumero;
          return (
            <section key={sorteoId} className="panel panel-p pila">
              <div className="fila-sep">
                <div style={{ minWidth: 0 }}>
                  <Link to={`/sorteos/${sorteoId}`} style={{ textDecoration: "none" }}><h2 style={{ fontSize: 20 }}>{lista[0]?.sorteoTitulo}</h2></Link>
                  <span className="tenue" style={{ fontSize: 13 }}>{plural(lista.length, "número", "números")} · {monto(precio)} c/u</span>
                </div>
                {s && <Estado estado={s.estado} />}
              </div>

              {porPagar.length > 0 && (
                <div className="aviso aviso-ambar" style={{ alignItems: "center", flexWrap: "wrap" }}>
                  {quedaMs != null && <Anillo restanteMs={quedaMs} totalMs={(config.minutosReserva || 60) * 60000} texto={restante(quedaMs)} />}
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <strong style={{ color: "var(--ink)" }}>{plural(porPagar.length, "número apartado", "números apartados")}</strong>
                    <div style={{ fontSize: 13 }}>Si no pagas a tiempo, vuelven a quedar libres.</div>
                  </div>
                  <button className="btn btn-senal" onClick={() => setPagando({ sorteoId, boletos: porPagar, expiraEn: vence, precio, total, titulo: lista[0]?.sorteoTitulo })}>
                    Pagar {monto(Number(precio) * porPagar.length)}
                  </button>
                </div>
              )}

              <div className="rejilla" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10 }}>
                {lista.map((b) => {
                  const lluvia = s?.modalidad === "LLUVIA";
                  const gano = b.ganador || (!lluvia && s?.estado === "FINALIZADO" && s.numeroGanador === b.numero);
                  return (
                    <Boleto key={b.id} b={b} total={total} ganador={gano}
                      puesto={lluvia && gano ? b.posicion : null}
                      suplente={b.suplente && b.posicion ? b.posicion - (s?.cantidadGanadores || 0) : null} />
                  );
                })}
              </div>

              {s?.estado === "FINALIZADO" && s.metodo === "VERIFICABLE" && (
                <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}>
                  <Link to={`/sorteos/${sorteoId}/verificar`} className="btn btn-chico"><ShieldCheck size={14} /> Verificar el resultado</Link>
                  {s.modalidad === "LLUVIA" && <Link to={`/sorteos/${sorteoId}/en-vivo`} className="btn btn-chico"><Tv size={14} /> Ver la función</Link>}
                </div>
              )}
              {s?.estado === "CERRADO" && (
                <Link to={`/sorteos/${sorteoId}/en-vivo`} className="btn btn-chico btn-senal" style={{ alignSelf: "flex-start" }}><Tv size={14} /> Míralo en vivo</Link>
              )}
            </section>
          );
        })}
      </div>

      {pagando && (
        <HojaPago
          abierta
          onCerrar={() => { setPagando(null); cargar(); }}
          boletos={pagando.boletos.map((b) => ({ id: b.id, numero: b.numero }))}
          precio={pagando.precio}
          total={pagando.total}
          sorteoTitulo={pagando.titulo}
          expiraEn={pagando.expiraEn}
          minutosReserva={config.minutosReserva}
          onListo={cargar}
        />
      )}
    </main>
  );
}

export default MisNumeros;
