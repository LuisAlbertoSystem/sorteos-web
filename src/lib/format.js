export const monto = (n) =>
  `S/ ${Number(n ?? 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const fecha = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("es-PE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
};

export const soloDigitos = (s) => (s || "").replace(/\D/g, "");

export function mensajeError(err, fallback = "Algo salió mal, inténtalo de nuevo") {
  return err?.response?.data?.mensaje || fallback;
}

/** Enlace de WhatsApp con mensaje ya escrito. */
export function linkWhatsapp(numero, texto) {
  const n = soloDigitos(numero);
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
}
