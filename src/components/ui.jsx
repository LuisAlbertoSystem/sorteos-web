import { useCallback, useEffect, useRef, useState } from "react";
import { NotitaCtx } from "../lib/notita";
import { X, Check, Copy, AlertTriangle, CircleCheck, Info } from "lucide-react";

const ETIQUETAS = {
  ACTIVO: ["Activo", "activo"],
  CERRADO: ["Ventas cerradas", "cerrado"],
  FINALIZADO: ["Finalizado", "finalizado"],
  CANCELADO: ["Cancelado", "cancelado"],
  DISPONIBLE: ["Libre", ""],
  RESERVADO: ["Por pagar", "reservado"],
  REVISION: ["En revisión", "revision"],
  VENDIDO: ["Participando", "vendido"],
  GANADOR: ["Ganador", "activo"],
};

export function Estado({ estado, texto }) {
  const [etq, clase] = ETIQUETAS[estado] || [estado, ""];
  return <span className={`estado ${clase ? `estado-${clase}` : ""}`}>{texto || etq}</span>;
}

/** Barra de avance: degradado = vendido, ámbar = apartado mientras pagan. */
export function Medidor({ vendidos = 0, reservados = 0, total = 0 }) {
  const v = total ? (vendidos / total) * 100 : 0;
  const r = total ? (reservados / total) * 100 : 0;
  const pct = Math.round(v + r);
  return (
    <div className="medidor" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${pct}% tomado`}>
      <span className="v" style={{ width: `${v}%` }} />
      <span className="r" style={{ width: `${r}%` }} />
    </div>
  );
}

export function Aviso({ tipo = "info", children }) {
  const Icono = tipo === "error" ? AlertTriangle : tipo === "ok" ? CircleCheck : tipo === "ambar" ? AlertTriangle : Info;
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === "error" ? "alert" : "status"}>
      <Icono size={16} />
      <div>{children}</div>
    </div>
  );
}

/** Ventana que en el celular sube desde abajo, como una hoja. */
export function Hoja({ abierta, onCerrar, titulo, children, ancha = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!abierta) return;
    const previo = document.activeElement;
    const alTeclear = (e) => e.key === "Escape" && onCerrar?.();
    window.addEventListener("keydown", alTeclear);
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => {
      window.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = "";
      previo?.focus?.();
    };
  }, [abierta, onCerrar]);

  if (!abierta) return null;
  return (
    <div className="velo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar?.()}>
      <div ref={ref} tabIndex={-1} className={`hoja ${ancha ? "hoja-ancha" : ""}`} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="hoja-cabeza">
          <h3>{titulo}</h3>
          {onCerrar && (
            <button className="btn btn-icono btn-fantasma" onClick={onCerrar} aria-label="Cerrar">
              <X size={18} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

export function Copiar({ valor, etiqueta, grande = false }) {
  const [hecho, setHecho] = useState(false);
  if (!valor) return null;
  const copiar = async () => {
    try { await navigator.clipboard.writeText(valor); } catch { /* sin portapapeles */ }
    setHecho(true);
    setTimeout(() => setHecho(false), 1400);
  };
  return (
    <button type="button" className="dato-pago" onClick={copiar} style={{ width: "100%", cursor: "pointer", textAlign: "left", color: "inherit" }}>
      <span>
        <span className="etq" style={{ display: "block", marginBottom: 2 }}>{etiqueta}</span>
        <strong style={grande ? { fontSize: 22 } : undefined}>{valor}</strong>
      </span>
      <span className="fila tenue" style={{ fontSize: 12, gap: 6 }}>
        {hecho ? <><Check size={15} color="var(--senal)" /> Copiado</> : <><Copy size={15} /> Copiar</>}
      </span>
    </button>
  );
}

/** Anillo que se vacía con el tiempo que queda. */
export function Anillo({ restanteMs, totalMs, texto }) {
  const f = totalMs > 0 ? Math.max(0, Math.min(1, restanteMs / totalMs)) : 0;
  const r = 28;
  const largo = 2 * Math.PI * r;
  const color = f < 0.2 ? "var(--red)" : f < 0.5 ? "var(--amber)" : "var(--cyan)";
  return (
    <div className="anillo" aria-label={`Quedan ${texto}`}>
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="4" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={largo} strokeDashoffset={largo * (1 - f)} style={{ transition: "stroke-dashoffset 1s linear" }} />
      </svg>
      <span style={texto && texto.length > 5 ? { fontSize: 10 } : undefined}>{texto}</span>
    </div>
  );
}

/** Número que sube desde cero al aparecer (sin animación si la persona la desactivó). */
export function CuentaArriba({ valor = 0, duracion = 900 }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const quieto = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let cuadro;
    const t0 = performance.now();
    const paso = (t) => {
      const f = quieto ? 1 : Math.min(1, (t - t0) / duracion);
      setV(Math.round(valor * (1 - Math.pow(1 - f, 3))));
      if (f < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [valor, duracion]);
  return <>{v.toLocaleString("es-PE")}</>;
}

export function Esqueleto({ alto = 18, ancho = "100%", estilo }) {
  return <div className="esqueleto" style={{ height: alto, width: ancho, ...estilo }} />;
}

/* ---------- Notitas (avisos breves abajo) ---------- */

export function ProveedorNotitas({ children }) {
  const [texto, setTexto] = useState(null);
  const temporizador = useRef();
  const mostrar = useCallback((t) => {
    setTexto(t);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setTexto(null), 2600);
  }, []);
  return (
    <NotitaCtx.Provider value={mostrar}>
      {children}
      {texto && <div className="notita" role="status">{texto}</div>}
    </NotitaCtx.Provider>
  );
}
