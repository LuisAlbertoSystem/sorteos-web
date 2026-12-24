export const monto = (n) =>
  `S/ ${Number(n ?? 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const fecha = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es-PE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
};

export const fechaLarga = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es-PE", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
};

export const soloDigitos = (s) => (s || "").replace(/\D/g, "");

/** Código de operación: solo letras y números, en mayúsculas (igual que el servidor). */
export const limpiarCodigo = (s) => (s || "").replace(/[^0-9a-z]/gi, "").toUpperCase().slice(0, 20);

/** Ancho fijo según el total: en un sorteo de 1000 números, el 7 se ve «007». */
export const digitos = (total) => String(Math.max(1, (total || 1) - 1)).length;
export const numeroTxt = (n, total) => String(n).padStart(digitos(total), "0");

export function mensajeError(err, porDefecto = "Algo salió mal, inténtalo de nuevo") {
  if (!err?.response) return "Sin conexión con el servidor. Revisa tu internet.";
  return err.response.data?.mensaje || porDefecto;
}

export function camposError(err) {
  return err?.response?.data?.campos || {};
}

/** Enlace de WhatsApp con el mensaje ya escrito. */
export function linkWhatsapp(numero, texto) {
  const n = soloDigitos(numero);
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
}

/** mm:ss o h:mm:ss restantes. */
export function restante(ms) {
  if (ms <= 0) return "0:00";
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/** Solo dejamos volver a rutas internas (evita que un enlace nos mande a otro sitio). */
export const destinoSeguro = (v, porDefecto = "/") => (v && v.startsWith("/") && !v.startsWith("//") ? v : porDefecto);
