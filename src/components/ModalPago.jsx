import { useEffect, useState } from "react";
import { Copy, Check, MessageCircle, Smartphone, QrCode, Sparkles } from "lucide-react";
import api, { archivoUrl } from "../api/axios";
import { Modal } from "./ui";
import { monto, mensajeError, linkWhatsapp, soloDigitos } from "../lib/format";

function CopiaDato({ etiqueta, valor }) {
  const [copiado, setCopiado] = useState(false);
  if (!valor) return null;

  const copiar = async () => {
    await navigator.clipboard?.writeText(valor);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  };

  return (
    <div className="pay-box">
      <div>
        <div className="muted">{etiqueta}</div>
        <strong style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>{valor}</strong>
      </div>
      <button className="icon-btn" onClick={copiar} aria-label={`Copiar ${etiqueta}`}>
        {copiado ? <Check size={16} /> : <Copy size={16} />}
      </button>
    </div>
  );
}

/**
 * Pantalla de pago de un número reservado: muestra Yape/Plin, QR y WhatsApp,
 * y deja reportar el código de operación.
 */
function ModalPago({ open, onClose, boletoId, numero, monto: montoPagar, sorteoTitulo, onReportado }) {
  const [config, setConfig] = useState(null);
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!open) return;
    api.get("/configuracion").then((r) => setConfig(r.data)).catch(() => setConfig({}));
  }, [open]);

  const reportar = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await api.post(`/boletos/${boletoId}/reportar-pago`, { codigoPago: soloDigitos(codigo) });
      setListo(true);
      onReportado?.();
    } catch (err) {
      setError(mensajeError(err, "No se pudo registrar el código"));
    } finally {
      setEnviando(false);
    }
  };

  const textoWsp =
    `Hola! Acabo de pagar S/ ${montoPagar} por el número ${numero} del sorteo "${sorteoTitulo}". ` +
    `Adjunto mi comprobante.`;
  const wsp = linkWhatsapp(config?.numeroWhatsapp, textoWsp);
  const qr = archivoUrl(config?.qrImagenUrl);

  return (
    <Modal open={open} onClose={onClose} title="Completa tu pago">
      <p style={{ textAlign: "center" }}>Tu número reservado</p>
      <div className="ticket-number gradient-text">{numero}</div>
      <p style={{ textAlign: "center", marginBottom: 18 }}>
        {sorteoTitulo} · <strong style={{ color: "var(--ink)" }}>{monto(montoPagar)}</strong>
      </p>

      {listo ? (
        <div className="msg msg-ok" style={{ textAlign: "center" }}>
          <Sparkles size={18} style={{ verticalAlign: -4 }} /> ¡Recibido! Confirmaremos tu pago en breve y tu número quedará participando.
        </div>
      ) : (
        <>
          <div className="msg msg-info" style={{ marginTop: 0 }}>
            Paga por <strong>Yape</strong> o <strong>Plin</strong> al número indicado. Luego escribe el código de operación de tu comprobante.
          </div>

          <div style={{ display: "grid", gridTemplateColumns: qr ? "1fr 1fr" : "1fr", gap: 14, alignItems: "start", marginBottom: 6 }}>
            <div>
              <CopiaDato etiqueta="Yape" valor={config?.numeroYape} />
              <CopiaDato etiqueta="Plin" valor={config?.numeroPlin} />
              {!config?.numeroYape && !config?.numeroPlin && (
                <p className="muted">Pronto publicaremos el número para pagar.</p>
              )}
            </div>
            {qr && (
              <div style={{ textAlign: "center" }}>
                <img src={qr} alt="QR para pagar" className="qr-img" />
                <span className="muted"><QrCode size={13} style={{ verticalAlign: -2 }} /> Escanea desde tu celular</span>
              </div>
            )}
          </div>

          {wsp && (
            <a href={wsp} target="_blank" rel="noreferrer" className="btn btn-success btn-block" style={{ margin: "12px 0" }}>
              <MessageCircle size={17} /> Enviar comprobante por WhatsApp
            </a>
          )}

          <form onSubmit={reportar} style={{ marginTop: 16 }}>
            <div className="field">
              <label htmlFor="codigo-op"><Smartphone size={14} style={{ verticalAlign: -2 }} /> Código de operación (6 dígitos)</label>
              <input
                id="codigo-op"
                className="input input-otp"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={codigo}
                onChange={(e) => setCodigo(soloDigitos(e.target.value))}
                required
              />
            </div>
            {error && <div className="msg msg-error">{error}</div>}
            <button type="submit" className="btn btn-primary btn-block" disabled={enviando || codigo.length !== 6}>
              {enviando ? "Enviando..." : "Reportar mi pago"}
            </button>
          </form>
        </>
      )}
    </Modal>
  );
}

export default ModalPago;
