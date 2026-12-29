import { useMemo, useState } from "react";
import { TIEMPOS, gotasDe, ordinal } from "../../lib/lluvia";
import { numeroTxt } from "../../lib/format";

/**
 * Escenario de la Lluvia de nombres. Solo dibuja: qué nombre sale y cuándo lo deciden el
 * resultado publicado y el guion puro (`estadoFuncion`). Cada gota es un número vendido real.
 */
export default function Escenario({
  personas, funcion, resultados, premios, total, mios, apagado, encima,
  premiosPuestos = [], premioYapa = null, yapa = [], yapaFoco = null,
}) {
  const { gotas, total: cuantas } = useMemo(() => gotasDe(personas), [personas]);
  const foco = funcion?.foco ?? null;
  const enFoco = foco ? resultados.find((r) => r.posicion === foco.posicion) : null;
  const revelando = funcion?.etapa === "revela" || funcion?.etapa === "fin";
  const reveladas = funcion ? [...funcion.reveladas].sort((a, b) => a - b) : [];
  const suplentes = resultados.filter((r) => r.posicion > premios);
  // Cofre: cada puesto puede tener su propio premio (el 1.º, el 2.º…)
  const premioDe = (pos) => premiosPuestos[pos - 1] || null;
  // Con muchas filas (premios + suplentes + Yapa), el podio se compacta para que entre completo
  // En una repetición, la Yapa ya revelada vuelve a aparecer recién al final
  const yapaVisible = funcion?.etapa === "fin" ? yapa : [];
  const filas = reveladas.length + (funcion?.suplentesVisibles && suplentes.length ? 1 : 0) + yapaVisible.length;
  // También mientras hay un nombre en el foco: el podio deja espacio al nombre grande
  const compacto = filas >= 4 || Boolean(foco);

  return (
    <div className="escenario">
      <div className={`lluvia ${revelando || apagado || yapaFoco ? "atenuada" : ""}`} aria-hidden="true">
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

      {foco && enFoco && !yapaFoco && (
        <Foco key={foco.posicion} r={enFoco} avance={foco.avance} total={total} mio={mios.has(enFoco.numero)} premio={premioDe(foco.posicion)} />
      )}
      {yapaFoco && (
        <Foco key={`yapa-${yapaFoco.r.posicion}`} r={yapaFoco.r} avance={yapaFoco.avance} total={total} mio={mios.has(yapaFoco.r.numero)} premio={premioYapa} yapa />
      )}

      {reveladas.length > 0 && !yapaFoco && (
        <ol className={`podio ${compacto ? "compacto" : ""}`} aria-label="Ganadores revelados">
          {reveladas.map((pos) => {
            const r = resultados.find((x) => x.posicion === pos);
            if (!r) return null;
            const mio = mios.has(r.numero);
            return (
              <li key={pos} className={`podio-fila ${pos === 1 ? "primero" : ""} ${mio ? "mio" : ""}`}>
                <span className="fila" style={{ gap: 12, minWidth: 0 }}>
                  <span className="podio-pos">{ordinal(pos)}</span>
                  <span className="pila podio-quien">
                    <span className="podio-nombre">{r.nombre}</span>
                    {premioDe(pos) && <span className="podio-premio">{premioDe(pos)}</span>}
                  </span>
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
          {yapaVisible.map((r) => (
            <li key={`yapa-${r.posicion}`} className={`podio-fila yapa ${mios.has(r.numero) ? "mio" : ""}`}>
              <span className="fila" style={{ gap: 12, minWidth: 0 }}>
                <span className="podio-pos">Yapa</span>
                <span className="pila podio-quien">
                  <span className="podio-nombre">{r.nombre}</span>
                  {premioYapa && <span className="podio-premio">{premioYapa}</span>}
                </span>
                {mios.has(r.numero) && <span className="pill-tu">Tú</span>}
              </span>
              <span className="mono podio-num">n.º {numeroTxt(r.numero, total)}</span>
            </li>
          ))}
        </ol>
      )}

      {encima && <div className="escenario-encima">{encima}</div>}
    </div>
  );
}

function Foco({ r, avance, total, mio, premio = null, yapa = false }) {
  // El retraso se fija al montar: quien llega a mitad de la revelación la ve en el punto exacto
  const [retraso] = useState(() => -Math.round(avance * TIEMPOS.porPremioMs));
  return (
    <div className="foco" role="status" aria-live="assertive">
      <div className={`foco-caja ${yapa ? "foco-yapa" : ""}`} style={{ animationDuration: `${TIEMPOS.porPremioMs}ms`, animationDelay: `${retraso}ms` }}>
        <span className="foco-etq">{yapa ? "¡La Yapa!" : `${ordinal(r.posicion)} premio`}</span>
        {premio && <span className="foco-premio">{premio}</span>}
        <span className={`foco-nombre ${mio ? "mio" : "iris-txt"}`}>{r.nombre}</span>
        <span className="mono tenue">número {numeroTxt(r.numero, total)}</span>
        {mio && <span className="pill-tu grande">¡Eres tú!</span>}
      </div>
    </div>
  );
}
