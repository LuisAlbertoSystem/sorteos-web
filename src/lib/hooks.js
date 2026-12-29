import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { estaLogueado, esAdmin } from "./sesion";

/** El reloj actual, actualizado cada `cada` ms. */
export function useAhora(cada = 1000) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), cada);
    return () => clearInterval(id);
  }, [cada]);
  return ahora;
}

/** Repite `fn` cada `ms` mientras la pestaña esté visible (no gastamos datos en segundo plano). */
export function useSondeo(fn, ms, activo = true) {
  const ref = useRef(fn);
  useEffect(() => { ref.current = fn; });
  useEffect(() => {
    if (!activo) return;
    let id;
    const iniciar = () => { clearInterval(id); id = setInterval(() => ref.current(), ms); };
    const alCambiar = () => {
      if (document.visibilityState === "visible") { ref.current(); iniciar(); } else clearInterval(id);
    };
    iniciar();
    document.addEventListener("visibilitychange", alCambiar);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", alCambiar); };
  }, [ms, activo]);
}

const suscribirSesion = (cb) => {
  window.addEventListener("sesion", cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener("sesion", cb); window.removeEventListener("storage", cb); };
};

/** Estado de sesión reactivo. */
export function useSesion() {
  const logueado = useSyncExternalStore(suscribirSesion, estaLogueado);
  const admin = useSyncExternalStore(suscribirSesion, esAdmin);
  return { logueado, admin };
}

export function useMenosMovimiento() {
  const [menos, setMenos] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const fn = (e) => setMenos(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return menos;
}
