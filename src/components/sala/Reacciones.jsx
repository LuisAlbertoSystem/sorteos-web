import { useEffect, useRef, useState } from "react";
import api from "../../api/axios";

const REACCIONES = [
  { tipo: "corazon", emoji: "💜", etq: "Me encanta", corta: "Me encanta" },
  { tipo: "fuego", emoji: "🔥", etq: "Fuego", corta: "Fuego" },
  { tipo: "aplauso", emoji: "👏", etq: "Aplausos", corta: "Aplausos" },
  { tipo: "suerte", emoji: "🍀", etq: "Suerte", corta: "Suerte" },
  { tipo: "sorpresa", emoji: "😮", etq: "Sorpresa", corta: "Wow" },
];
const EMOJI = Object.fromEntries(REACCIONES.map((r) => [r.tipo, r.emoji]));

/**
 * Reacciones anónimas, como los corazones de un en vivo: suben flotando por el lado derecho.
 * Las propias salen al instante; las de los demás, cuando llegan en la siguiente lectura de la
 * sala (como mucho 8 a la vez). `tipos` son los botones que se muestran en el riel.
 */
export default function Reacciones({ sorteoId, recientes, tipos = ["corazon", "fuego", "aplauso"] }) {
  const [burbujas, setBurbujas] = useState([]);
  const vistas = useRef(null);
  const propias = useRef({});
  const seq = useRef(0);

  const lanzar = (lista) => {
    const nuevas = lista.slice(0, 8).map((tipo) => ({ id: ++seq.current, emoji: EMOJI[tipo], x: Math.random() * 40, giro: Math.random() * 30 - 15 }));
    if (!nuevas.length) return;
    setBurbujas((b) => [...b.slice(-24), ...nuevas]);
    window.setTimeout(() => setBurbujas((b) => b.filter((x) => !nuevas.includes(x))), 2400);
  };

  useEffect(() => {
    if (!recientes) return;
    // Al entrar no repetimos lo que ya pasó: solo lo que llegue después
    if (vistas.current === null) {
      vistas.current = new Set(recientes.map((r) => r.id));
      return;
    }
    const lista = [];
    for (const r of recientes) {
      if (vistas.current.has(r.id)) continue;
      vistas.current.add(r.id);
      if (propias.current[r.tipo] > 0) propias.current[r.tipo]--;
      else if (EMOJI[r.tipo]) lista.push(r.tipo);
    }
    if (vistas.current.size > 200) vistas.current = new Set(recientes.map((r) => r.id));
    lanzar(lista);
  }, [recientes]);

  const enviar = (tipo) => {
    lanzar([tipo]);
    navigator.vibrate?.(15);
    propias.current[tipo] = (propias.current[tipo] || 0) + 1;
    api.post(`/sorteos/${sorteoId}/sala/reaccion`, { tipo }).catch(() => {
      propias.current[tipo] = Math.max(0, (propias.current[tipo] || 0) - 1);
    });
  };

  return (
    <>
      <div className="vivo-burbujas" aria-hidden="true">
        {burbujas.map((b) => <span key={b.id} className="vivo-burbuja" style={{ right: `${b.x}px`, "--giro": `${b.giro}deg` }}>{b.emoji}</span>)}
      </div>
      {REACCIONES.filter((r) => tipos.includes(r.tipo)).map((r) => (
        <button key={r.tipo} className="vivo-boton" onClick={(e) => { enviar(r.tipo); const c = e.currentTarget.firstChild; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }} aria-label={`Reaccionar: ${r.etq}`}>
          <span className="vivo-boton-circulo emoji" aria-hidden="true">{r.emoji}</span>
          <span className="vivo-boton-etq" aria-hidden="true">{r.corta}</span>
        </button>
      ))}
    </>
  );
}
