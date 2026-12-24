import { useEffect, useRef, useState } from "react";
import api from "../../api/axios";

const REACCIONES = [
  { tipo: "aplauso", emoji: "👏" },
  { tipo: "fuego", emoji: "🔥" },
  { tipo: "corazon", emoji: "💜" },
  { tipo: "sorpresa", emoji: "😮" },
  { tipo: "suerte", emoji: "🍀" },
];
const EMOJI = Object.fromEntries(REACCIONES.map((r) => [r.tipo, r.emoji]));

/**
 * Reacciones anónimas. Las propias salen al instante; las de los demás, cuando llegan en la
 * siguiente lectura de la sala (como mucho 8 a la vez, para no tapar la pantalla).
 */
export default function Reacciones({ sorteoId, recientes }) {
  const [burbujas, setBurbujas] = useState([]);
  const vistas = useRef(null);
  const propias = useRef({});
  const seq = useRef(0);

  const lanzar = (tipos) => {
    const nuevas = tipos.slice(0, 8).map((tipo) => ({ id: ++seq.current, emoji: EMOJI[tipo], x: 8 + Math.random() * 84 }));
    if (!nuevas.length) return;
    setBurbujas((b) => [...b.slice(-24), ...nuevas]);
    window.setTimeout(() => setBurbujas((b) => b.filter((x) => !nuevas.includes(x))), 2200);
  };

  useEffect(() => {
    if (!recientes) return;
    // Al entrar no repetimos lo que ya pasó: solo lo que llegue después
    if (vistas.current === null) {
      vistas.current = new Set(recientes.map((r) => r.id));
      return;
    }
    const tipos = [];
    for (const r of recientes) {
      if (vistas.current.has(r.id)) continue;
      vistas.current.add(r.id);
      if (propias.current[r.tipo] > 0) propias.current[r.tipo]--;
      else if (EMOJI[r.tipo]) tipos.push(r.tipo);
    }
    if (vistas.current.size > 200) vistas.current = new Set(recientes.map((r) => r.id));
    lanzar(tipos);
  }, [recientes]);

  const enviar = (tipo) => {
    lanzar([tipo]);
    propias.current[tipo] = (propias.current[tipo] || 0) + 1;
    api.post(`/sorteos/${sorteoId}/sala/reaccion`, { tipo }).catch(() => {
      propias.current[tipo] = Math.max(0, (propias.current[tipo] || 0) - 1);
    });
  };

  return (
    <div style={{ position: "relative" }}>
      <div className="burbujas" aria-hidden="true">
        {burbujas.map((b) => <span key={b.id} className="burbuja" style={{ left: `${b.x}%` }}>{b.emoji}</span>)}
      </div>
      <div className="fila" style={{ gap: 8, flexWrap: "wrap" }} role="group" aria-label="Reaccionar">
        {REACCIONES.map((r) => (
          <button key={r.tipo} className="btn btn-chico reaccion" onClick={() => enviar(r.tipo)} aria-label={`Reaccionar: ${r.tipo}`}>
            <span aria-hidden="true">{r.emoji}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
