import { useEffect, useMemo, useRef, useState } from "react";
import { Minimize2 } from "lucide-react";
import { numeroTxt } from "../lib/format";
import { useMenosMovimiento } from "../lib/hooks";

/**
 * El tablero como un cúmulo de estrellas. Cada número es un punto de una espiral de girasol
 * (ángulo áureo): el 0 queda al centro y los demás se abren hacia afuera, siempre bien
 * repartidos, sean 50 o 100 000 números.
 *
 * Dos lienzos: el de abajo (estático) dibuja todas las estrellas una vez por cambio de datos;
 * el de arriba dibuja solo lo que se mueve (selección, puntero, ganador). Así no redibujamos
 * 100 000 puntos en cada cuadro.
 */

const AUREO = Math.PI * (3 - Math.sqrt(5));
const COLOR = {
  D: "rgba(236,235,228,0.24)",
  R: "#ffb547",
  V: "#c6ff4a",
};
const IRIS = ["#c6ff4a", "#7fe7ff", "#b9a2ff", "#ff8fd6", "#ffd27a", "#c6ff4a"];
const NOMBRE = { D: "libre", R: "reservado", V: "vendido" };

function useTamano(ref) {
  const [t, setT] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setT((p) => (Math.abs(p.w - width) < 1 && Math.abs(p.h - height) < 1 ? p : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return t;
}

/** Posiciones de la espiral y una rejilla para encontrar rápido la estrella bajo el dedo. */
function geometria(total, w, h, lupa = null) {
  const cx = w / 2;
  const cy = h / 2;
  const radio = (Math.min(w, h) / 2) * 0.94;
  const c = radio / Math.sqrt(Math.max(total, 1));
  const xs = new Float32Array(total);
  const ys = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const r = c * Math.sqrt(i + 0.5);
    const a = i * AUREO;
    xs[i] = cx + r * Math.cos(a);
    ys[i] = cy + r * Math.sin(a);
    if (lupa) {
      xs[i] = lupa.ox + (xs[i] - lupa.ox) * lupa.z;
      ys[i] = lupa.oy + (ys[i] - lupa.oy) * lupa.z;
    }
  }
  const z = lupa?.z || 1;
  const celda = Math.max(c * 2 * z, 12);
  const cols = Math.ceil(w / celda) + 1;
  const rejilla = new Map();
  for (let i = 0; i < total; i++) {
    if (xs[i] < -celda || ys[i] < -celda || xs[i] > w + celda || ys[i] > h + celda) continue;
    const k = Math.floor(ys[i] / celda) * cols + Math.floor(xs[i] / celda);
    const lista = rejilla.get(k);
    if (lista) lista.push(i);
    else rejilla.set(k, [i]);
  }
  const punto = Math.min(Math.max(c * 0.42, 0.7), 15) * z;
  return { xs, ys, c, punto, celda, cols, rejilla };
}

function masCercano(g, x, y, alcance) {
  const cx = Math.floor(x / g.celda);
  const cy = Math.floor(y / g.celda);
  let mejor = -1;
  let dMejor = alcance * alcance;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const lista = g.rejilla.get((cy + dy) * g.cols + (cx + dx));
      if (!lista) continue;
      for (const i of lista) {
        const d = (g.xs[i] - x) ** 2 + (g.ys[i] - y) ** 2;
        if (d < dMejor) { dMejor = d; mejor = i; }
      }
    }
  }
  return mejor;
}

function prepararLienzo(canvas, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return ctx;
}

function anilloIris(ctx, x, y, r, giro, grosor = 1.6) {
  let trazo = "#ffffff";
  if (ctx.createConicGradient) {
    const g = ctx.createConicGradient(giro, x, y);
    IRIS.forEach((c, i) => g.addColorStop(i / (IRIS.length - 1), c));
    trazo = g;
  }
  ctx.strokeStyle = trazo;
  ctx.lineWidth = grosor;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function Cumulo({
  total,
  estados = "",
  propios,
  seleccion,
  ganador = null,
  resaltar = null,
  elegible = false,
  onElegir,
  etiqueta = "Tablero del sorteo",
}) {
  const caja = useRef(null);
  const base = useRef(null);
  const capa = useRef(null);
  const { w, h } = useTamano(caja);
  const menos = useMenosMovimiento();
  const [puntero, setPuntero] = useState(null);
  // Lupa: si las estrellas son más chicas que el dedo, el primer toque acerca y el segundo elige
  const [lupa, setLupa] = useState(null);
  const vacio = useMemo(() => new Set(), []);
  const mios = propios || vacio;
  const elegidos = seleccion || vacio;

  const g = useMemo(() => (w && h && total ? geometria(total, w, h, lupa) : null), [total, w, h, lupa]);

  // Capa estática: todas las estrellas
  useEffect(() => {
    if (!g || !base.current) return;
    const ctx = prepararLienzo(base.current, w, h);
    const p = g.punto;
    const conEtiqueta = p >= 9;
    const halo = total <= 3000;

    for (let i = 0; i < total; i++) {
      const e = estados[i] || "D";
      const x = g.xs[i];
      const y = g.ys[i];
      if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      if (halo && e === "V") {
        ctx.fillStyle = "rgba(198,255,74,0.10)";
        ctx.beginPath();
        ctx.arc(x, y, p * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = COLOR[e] || COLOR.D;
      if (p < 1.6) {
        ctx.fillRect(x - p, y - p, p * 2, p * 2);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, p, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Mis números: núcleo blanco y aro iridiscente
    mios.forEach((i) => {
      if (i >= total) return;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(g.xs[i], g.ys[i], Math.max(p, 2.2), 0, Math.PI * 2);
      ctx.fill();
      anilloIris(ctx, g.xs[i], g.ys[i], Math.max(p, 2.2) + 3, 0);
    });

    if (conEtiqueta) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `500 ${Math.round(p * 0.82)}px "Geist Mono Variable", ui-monospace, monospace`;
      for (let i = 0; i < total; i++) {
        const e = estados[i] || "D";
        ctx.fillStyle = e === "D" ? "rgba(236,235,228,0.75)" : "#0b0f00";
        if (mios.has(i)) ctx.fillStyle = "#0b0f00";
        ctx.fillText(numeroTxt(i, total), g.xs[i], g.ys[i] + 0.5);
      }
    }
  }, [g, w, h, total, estados, mios]);

  // Capa viva: selección, puntero, número buscado y ganador
  useEffect(() => {
    if (!g || !capa.current) return;
    const ctx = prepararLienzo(capa.current, w, h);
    const p = Math.max(g.punto, 2.2);
    let cuadro;
    const t0 = performance.now();
    const hayMovimiento = !menos && (elegidos.size > 0 || ganador != null || resaltar != null);

    const dibujar = (t) => {
      const s = (t - t0) / 1000;
      ctx.clearRect(0, 0, w, h);

      elegidos.forEach((i) => {
        if (i >= total) return;
        const pulso = menos ? 0 : Math.sin(s * 4 + i) * 1.2;
        ctx.fillStyle = "#ecebe4";
        ctx.beginPath();
        ctx.arc(g.xs[i], g.ys[i], p, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ecebe4";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(g.xs[i], g.ys[i], p + 5 + pulso, 0, Math.PI * 2);
        ctx.stroke();
        if (g.punto >= 9) {
          ctx.fillStyle = "#07080a";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `600 ${Math.round(g.punto * 0.82)}px "Geist Mono Variable", ui-monospace, monospace`;
          ctx.fillText(numeroTxt(i, total), g.xs[i], g.ys[i] + 0.5);
        }
      });

      if (resaltar != null && resaltar < total) {
        const r = p + 10 + (menos ? 0 : (s * 18) % 16);
        ctx.strokeStyle = `rgba(236,235,228,${menos ? 0.8 : Math.max(0, 1 - ((s * 18) % 16) / 16)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(g.xs[resaltar], g.ys[resaltar], r, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (ganador != null && ganador < total) {
        const x = g.xs[ganador];
        const y = g.ys[ganador];
        const brillo = ctx.createRadialGradient(x, y, 0, x, y, p * 9);
        brillo.addColorStop(0, "rgba(255,255,255,0.55)");
        brillo.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = brillo;
        ctx.beginPath();
        ctx.arc(x, y, p * 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y, p * 1.4, 0, Math.PI * 2);
        ctx.fill();
        anilloIris(ctx, x, y, p * 1.4 + 6, s * 1.5, 2.2);
        anilloIris(ctx, x, y, p * 1.4 + 14 + Math.sin(s * 2) * 2, -s, 1);
      }

      if (puntero && puntero.i >= 0) {
        ctx.strokeStyle = elegible && (estados[puntero.i] || "D") === "D" ? "#c6ff4a" : "rgba(236,235,228,0.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(g.xs[puntero.i], g.ys[puntero.i], p + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (hayMovimiento) cuadro = requestAnimationFrame(dibujar);
    };
    cuadro = requestAnimationFrame(dibujar);
    return () => cancelAnimationFrame(cuadro);
  }, [g, w, h, total, estados, elegidos, ganador, resaltar, puntero, elegible, menos]);

  const ubicar = (e) => {
    if (!g) return null;
    const r = caja.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const alcance = Math.max(g.punto * 1.8, e.pointerType === "touch" ? 16 : 10);
    return { i: masCercano(g, x, y, alcance), x, y };
  };

  const alMover = (e) => {
    const u = ubicar(e);
    setPuntero(u && u.i >= 0 ? u : null);
  };

  const alTocar = (e) => {
    if (!g) return;
    const minimo = e.pointerType === "touch" ? 7 : 2.5;
    if (!lupa && g.punto < minimo) {
      const r = caja.current.getBoundingClientRect();
      // Acercamos lo suficiente para que cada estrella sea del tamaño de un dedo y se lea su número
      setLupa({ z: Math.min(Math.max(10 / g.punto, 2), 12), ox: e.clientX - r.left, oy: e.clientY - r.top });
      setPuntero(null);
      return;
    }
    const u = ubicar(e);
    if (!u || u.i < 0) return;
    setPuntero(u);
    if (elegible && (estados[u.i] || "D") === "D" && !mios.has(u.i)) onElegir?.(u.i);
  };

  const estadoDe = (i) => {
    if (mios.has(i)) return "tuyo";
    if (elegidos.has(i)) return "elegido";
    if (ganador === i) return "ganador";
    return NOMBRE[estados[i] || "D"];
  };

  return (
    <div ref={caja} className={`cumulo-caja ${elegible ? "elegible" : ""} ${lupa ? "con-lupa" : ""}`}>
      <div className="cumulo-lienzo">
        <canvas
          ref={base}
          role="img"
          aria-label={etiqueta}
          style={menos ? undefined : { animation: "cumulo-entrar 1.1s cubic-bezier(.2,.8,.2,1) both" }}
        />
        <canvas
          ref={capa}
          aria-hidden="true"
          onPointerMove={alMover}
          onPointerLeave={() => setPuntero(null)}
          onPointerDown={alTocar}
        />
      </div>
      {lupa && (
        <button className="btn btn-chico cumulo-alejar" onClick={() => { setLupa(null); setPuntero(null); }}>
          <Minimize2 size={14} /> Alejar
        </button>
      )}
      {puntero && puntero.i >= 0 && g && (
        <div className="cumulo-globo" style={{ left: g.xs[puntero.i], top: g.ys[puntero.i] }}>
          <b>{numeroTxt(puntero.i, total)}</b>
          {estadoDe(puntero.i)}
        </div>
      )}
      <style>{`@keyframes cumulo-entrar{from{opacity:0;transform:scale(.55) rotate(-40deg)}}`}</style>
    </div>
  );
}

/**
 * Cúmulo en miniatura para un sorteo sin foto. Sin datos número por número: enciende
 * tantas estrellas como vendidos, repartidas con una semilla fija para que cada sorteo tenga
 * su propia «constelación» y no cambie en cada visita.
 */
export function MiniCumulo({ semilla = 1, total = 100, vendidos = 0, reservados = 0, puntos = 420 }) {
  const ref = useRef(null);
  const { w, h } = useTamano(ref);

  useEffect(() => {
    const canvas = ref.current?.querySelector("canvas");
    if (!canvas || !w || !h) return;
    const ctx = prepararLienzo(canvas, w, h);
    const n = Math.min(puntos, Math.max(total, 60));
    const radio = Math.min(w, h) * 0.46;
    const c = radio / Math.sqrt(n);
    let s = (semilla * 2654435761) % 4294967296;
    const azar = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
    const pV = total ? vendidos / total : 0;
    const pR = total ? reservados / total : 0;
    const p = Math.min(Math.max(c * 0.38, 0.9), 3.4);
    for (let i = 0; i < n; i++) {
      const r = c * Math.sqrt(i + 0.5);
      const a = i * AUREO + semilla;
      const x = w / 2 + r * Math.cos(a);
      const y = h / 2 + r * Math.sin(a);
      const z = azar();
      ctx.fillStyle = z < pV ? COLOR.V : z < pV + pR ? COLOR.R : "rgba(236,235,228,0.2)";
      ctx.beginPath();
      ctx.arc(x, y, p, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [w, h, semilla, total, vendidos, reservados, puntos]);

  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
      <canvas style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}

export default Cumulo;
