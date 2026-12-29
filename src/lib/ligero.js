/**
 * Modo ligero para celulares modestos: menos partículas y sin desenfoques caros. Se decide una vez
 * al abrir, según lo que el navegador dice del equipo, y la persona lo puede forzar con ?ligero=1/0.
 */
export function detectarLigero() {
  try {
    const q = new URLSearchParams(window.location.search).get("ligero");
    if (q === "1" || q === "0") {
      sessionStorage.setItem("lz-ligero", q);
      return q === "1";
    }
    const guardado = sessionStorage.getItem("lz-ligero");
    if (guardado) return guardado === "1";
  } catch { /* sin almacenamiento */ }
  const nav = window.navigator || {};
  const pocosNucleos = nav.hardwareConcurrency && nav.hardwareConcurrency <= 4;
  const pocaMemoria = nav.deviceMemory && nav.deviceMemory <= 3;
  const ahorro = nav.connection?.saveData;
  const menos = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return Boolean(pocosNucleos || pocaMemoria || ahorro || menos);
}
