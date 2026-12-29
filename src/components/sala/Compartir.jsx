import { useEffect, useState } from "react";
import { Check, Link2, MessageCircle, QrCode } from "lucide-react";

/**
 * Compartir la sala: WhatsApp (lo más usado en el Perú), copiar el enlace y un QR para mostrar
 * en pantalla o imprimir. El QR se genera en el navegador, solo cuando se pide.
 */
export default function Compartir({ titulo, url: urlDada }) {
  const url = urlDada || window.location.href.split("#")[0];
  const [copiado, setCopiado] = useState(false);
  const [qr, setQr] = useState(null);
  const [verQr, setVerQr] = useState(false);

  useEffect(() => {
    if (!verQr || qr) return;
    let vivo = true;
    import("qrcode").then((QR) =>
      QR.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#070816", light: "#ffffff" } })
        .then((svg) => { if (vivo) setQr(svg); })
    );
    return () => { vivo = false; };
  }, [verQr, qr, url]);

  const texto = `Mira en vivo «${titulo}» en Lecherazos: ${url}`;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch { setCopiado(false); }
  };

  return (
    <div className="pila">
      <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}>
        <a className="btn btn-chico" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={15} /> WhatsApp
        </a>
        <button className="btn btn-chico" onClick={copiar} aria-live="polite">
          {copiado ? <Check size={15} /> : <Link2 size={15} />} {copiado ? "Enlace copiado" : "Copiar enlace"}
        </button>
        <button className="btn btn-chico" aria-pressed={verQr} onClick={() => setVerQr((v) => !v)}>
          <QrCode size={15} /> QR
        </button>
      </div>
      {verQr && (
        <figure className="pila" style={{ gap: 6, margin: 0 }}>
          {qr ? (
            // SVG que genera la librería qrcode en este navegador a partir del enlace de la sala
            <div className="qr-sala" role="img" aria-label={`Código QR de ${url}`} dangerouslySetInnerHTML={{ __html: qr }} />
          ) : (
            <div className="qr-sala esqueleto" aria-busy="true" />
          )}
          <figcaption className="tenue" style={{ fontSize: 12.5 }}>Escanéalo para entrar a la sala</figcaption>
        </figure>
      )}
    </div>
  );
}
