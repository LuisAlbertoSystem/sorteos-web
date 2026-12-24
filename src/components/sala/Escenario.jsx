import { useMemo, useState } from "react";
import { TIEMPOS, gotasDe, ordinal } from "../../lib/lluvia";
import { numeroTxt } from "../../lib/format";

/**
 * Escenario de la Lluvia de nombres. Solo dibuja: qué nombre sale y cuándo lo deciden el
 * resultado publicado y el guion puro (`estadoFuncion`). Cada gota es un número vendido real.
 */
export default function Escenario({ personas, funcion, resultados, premios, total, mios, apagado, encima }) {
  const { gotas, total: cuantas } = useMemo(() => gotasDe(personas), [personas]);
  const foco = funcion?.foco ?? null;
  const enFoco = foco ? resultados.find((r) => r.posicion === foco.posicion) : null;
  const revelando = funcion?.etapa === "revela" || funcion?.etapa === "fin";
  const reveladas = funcion ? [...funcion.reveladas].sort((a, b) => a - b) : [];
  const suplentes = resultados.filter((r) => r.posicion > premios);

  return (
    <div className="escenario">
      <div className={`lluvia ${revelando || apagado ? "atenuada" : ""}`} aria-hidden="true">
        {gotas.map((g) => (
          <span
            key={g.clave}
            className={`gota t${g.tam}`}
            style={{ left: `${g.x}%`, animationDuration: `${g.dur}s`, animationDelay: `${g.retraso}s`, "--y": `${g.y}%` }}
          >
            {g.nombre}
          </span>
        ))}
      </div>

      {cuantas > gotas.length && <p className="escenario-nota">Se ven {gotas.length} de {cuantas} números</p>}

      {foco && enFoco && (
        <Foco key={foco.posicion} r={enFoco} avance={foco.avance} total={total} mio={mios.has(enFoco.numero)} />
      )}

      {reveladas.length > 0 && (
        <ol className="podio" aria-label="Ganadores revelados">
          {reveladas.map((pos) => {
            const r = resultados.find((x) => x.posicion === pos);
            if (!r) return null;
            const mio = mios.has(r.numero);
            return (
              <li key={pos} className={`podio-fila ${pos === 1 ? "primero" : ""} ${mio ? "mio" : ""}`}>
                <span className="fila" style={{ gap: 12, minWidth: 0 }}>
                  <span className="podio-pos">{ordinal(pos)}</span>
                  <span className="podio-nombre">{r.nombre}</span>
                  {mio && <span className="pill-tu">Tú</span>}
                </span>
                <span className="mono podio-num">n.º {numeroTxt(r.numero, total)}</span>
              </li>
            );
          })}
          {funcion.suplentesVisibles && suplentes.length > 0 && (
            <li className="podio-fila suplentes">
              Suplentes: {suplentes.map((r) => `${r.nombre} (n.º ${numeroTxt(r.numero, total)})`).join(" · ")}
            </li>
          )}
        </ol>
      )}

      {encima && <div className="escenario-encima">{encima}</div>}
    </div>
  );
}

function Foco({ r, avance, total, mio }) {
  // El retraso se fija al montar: quien llega a mitad de la revelación la ve en el punto exacto
  const [retraso] = useState(() => -Math.round(avance * TIEMPOS.porPremioMs));
  return (
    <div className="foco" role="status" aria-live="assertive">
      <div className="foco-caja" style={{ animationDuration: `${TIEMPOS.porPremioMs}ms`, animationDelay: `${retraso}ms` }}>
        <span className="foco-etq">{ordinal(r.posicion)} premio</span>
        <span className={`foco-nombre ${mio ? "mio" : "iris-txt"}`}>{r.nombre}</span>
        <span className="mono tenue">número {numeroTxt(r.numero, total)}</span>
        {mio && <span className="pill-tu grande">¡Eres tú!</span>}
      </div>
    </div>
  );
}
