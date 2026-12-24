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

/** Medidor de señal: 24 barras. Verde = vendido, ámbar = reservado. */
export function Medidor({ vendidos = 0, reservados = 0, total = 0, barras = 24 }) {
  const on = total ? Math.round((vendidos / total) * barras) : 0;
  const res = total ? Math.round(((vendidos + reservados) / total) * barras) : 0;
  const pct = total ? Math.round(((vendidos + reservados) / total) * 100) : 0;
  return (
    <div className="medidor" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${pct}% tomado`}>
      {Array.from({ length: barras }, (_, i) => (
        <i key={i} className={i < on ? "on" : i < res ? "res" : ""} style={{ height: `${40 + (i / barras) * 60}%` }} />
      ))}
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
  const color = f < 0.2 ? "var(--rojo)" : f < 0.5 ? "var(--ambar)" : "var(--senal)";
  return (
    <div className="anillo" aria-label={`Quedan ${texto}`}>
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--capa-3)" strokeWidth="3" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"
          strokeDasharray={largo} strokeDashoffset={largo * (1 - f)} style={{ transition: "stroke-dashoffset 1s linear" }} />
      </svg>
      <span style={texto && texto.length > 5 ? { fontSize: 10 } : undefined}>{texto}</span>
    </div>
  );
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
