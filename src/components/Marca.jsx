/**
 * Marca de Lecherazos: el armadillo de la suerte visto como una sonda.
 * Tres bandas del caparazón, un ojo y una antena que emite la señal.
 */
function Marca({ tam = 30, senal = true }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M4 22.5C4 14.5 9.4 9 16.5 9S28.5 14.5 28.5 22.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9 22.5c0-5 3.2-8.6 7.5-8.6s7.5 3.6 7.5 8.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".6" />
      <path d="M13.6 22.5c0-2.2 1.3-3.9 2.9-3.9s2.9 1.7 2.9 3.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".35" />
      <path d="M2.5 22.5h27" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16.5 9V4.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16.5" cy="3.4" r="1.9" fill={senal ? "var(--senal)" : "currentColor"} />
    </svg>
  );
}

export default Marca;
