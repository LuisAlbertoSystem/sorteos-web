import { useEffect, useMemo, useState } from "react";
import { useEnVivo } from "../lib/envivo";
import { temaVigente } from "../lib/temas";
import { detectarLigero } from "../lib/ligero";

/**
 * El fondo de siempre (luces que flotan) llevado al espacio: estrellas fijas, un planeta con anillo
 * y la decoración de la temporada. Pone en <html> el tema (data-tema) y el modo ligero (.ligero),
 * que el CSS usa para cambiar colores y quitar efectos caros. No toca nada del juego.
 */
export default function Ambiente({ decoracion = true }) {
  const enVivo = useEnVivo(30000);
  const [ligero] = useState(detectarLigero);
  const [ms, setMs] = useState(() => Date.now());
  // El tema por calendario puede cambiar a medianoche con la página abierta
  useEffect(() => { const id = setInterval(() => setMs(Date.now()), 60000); return () => clearInterval(id); }, []);
  const tema = useMemo(() => temaVigente(enVivo, ms), [enVivo, ms]);

  useEffect(() => {
    const h = document.documentElement;
    h.dataset.tema = tema.id.toLowerCase();
    h.classList.toggle("ligero", ligero);
  }, [tema.id, ligero]);

  return (
    <>
      <div className="orbs" aria-hidden="true">
        <span /><span /><span />
        <i className="estrellas" />
        <i className="planeta" />
      </div>
      {decoracion && tema.decor && <Decoracion tipo={tema.decor} cuantas={ligero ? 10 : 28} />}
    </>
  );
}

const FORMAS = { nieve: "❄", chispas: "✦", corazones: "♥", petalos: "❀", confeti: "■", murcielagos: "✦" };

/** Partículas suaves que caen; solo transform y opacidad (baratas para el celular). */
export function Decoracion({ tipo, cuantas = 28 }) {
  const piezas = useMemo(
    () => Array.from({ length: cuantas }, (_, i) => {
      // Posiciones fijas por índice: la misma decoración en cada render, sin Math.random en pantalla
      const x = (i * 37.3) % 100;
      return { i, x, dur: 9 + ((i * 7) % 9), retraso: -((i * 13) % 17), tam: 8 + ((i * 5) % 10), giro: (i * 47) % 360 };
    }),
    [cuantas]
  );
  return (
    <div className={`decor decor-${tipo}`} aria-hidden="true">
      {piezas.map((p) => (
        <span
          key={p.i}
          style={{ left: `${p.x}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.retraso}s`, fontSize: p.tam, "--giro": `${p.giro}deg` }}
        >
          {FORMAS[tipo] || "✦"}
        </span>
      ))}
    </div>
  );
}
