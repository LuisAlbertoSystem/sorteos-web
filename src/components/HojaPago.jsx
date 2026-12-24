import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Camera, CircleCheck, QrCode } from "lucide-react";
import api, { archivoUrl } from "../api/axios";
import { Hoja, Copiar, Anillo, Aviso } from "./ui";
import { monto, mensajeError, linkWhatsapp, limpiarCodigo, numeroTxt, restante } from "../lib/format";
import { useAhora } from "../lib/hooks";

/**
 * Pagar uno o varios números reservados con UN solo Yape/Plin por el total.
 * Paso 1: pagar (datos para copiar, QR). Paso 2: escribir el código de operación y,
 * si quiere, adjuntar la foto del voucher. Todo en la misma hoja, sin cambiar de pantalla.
 */
function HojaPago({ abierta, onCerrar, boletos, precio, total: totalNumeros, sorteoTitulo, expiraEn, minutosReserva = 60, onListo }) {
  const [config, setConfig] = useState(null);
  const [paso, setPaso] = useState(1);
  const [codigo, setCodigo] = useState("");
  const [foto, setFoto] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);
  const ahora = useAhora();

  useEffect(() => {
    if (!abierta) return;
    api.get("/configuracion").then((r) => setConfig(r.data)).catch(() => setConfig({}));
  }, [abierta]);

  const vistaFoto = useMemo(() => (foto ? URL.createObjectURL(foto) : null), [foto]);
  useEffect(() => () => vistaFoto && URL.revokeObjectURL(vistaFoto), [vistaFoto]);

  const cuanto = Number(precio || 0) * boletos.length;
  const ids = boletos.map((b) => b.id);
  const numeros = boletos.map((b) => numeroTxt(b.numero, totalNumeros));
  const quedaMs = expiraEn ? new Date(expiraEn).getTime() - ahora : null;
  const vencida = quedaMs != null && quedaMs <= 0;

  const reportar = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await api.post("/boletos/reportar-pago", { boletoIds: ids, codigoPago: codigo });
      if (foto) {
        const datos = new FormData();
        datos.append("archivo", foto);
        ids.forEach((id) => datos.append("boletoIds", id));
        // La foto ayuda, pero no es obligatoria: si falla, el pago igual queda reportado.
        await api.post("/boletos/comprobante", datos).catch(() => {});
      }
      setListo(true);
      onListo?.();
    } catch (err) {
      setError(mensajeError(err, "No se pudo registrar el código"));
    } finally {
      setEnviando(false);
    }
  };

  const textoWsp = `Hola, pagué ${monto(cuanto)} por ${numeros.length === 1 ? "el número" : "los números"} ${numeros.join(", ")} de «${sorteoTitulo}». Código: ${codigo || "—"}`;
  const wsp = linkWhatsapp(config?.numeroWhatsapp, textoWsp);
  const qr = archivoUrl(config?.qrImagenUrl);
  const sinDatos = config && !config.numeroYape && !config.numeroPlin && !qr;

  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} titulo={listo ? "Pago recibido" : "Completa tu pago"}>
      {listo ? (
        <div className="pila-g" style={{ alignItems: "center", textAlign: "center", padding: "10px 0" }}>
          <CircleCheck size={44} color="var(--senal)" />
          <div>
            <div className="fila" style={{ justifyContent: "center", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {numeros.map((n) => <span key={n} className="num-chip propio">{n}</span>)}
            </div>
            <p>Revisaremos tu pago y te avisaremos por correo. Mientras tanto, tus números siguen apartados para ti.</p>
          </div>
          {wsp && (
            <a href={wsp} target="_blank" rel="noreferrer" className="btn btn-bloque">
              <MessageCircle size={17} /> Avisar por WhatsApp
            </a>
          )}
          <button className="btn btn-senal btn-bloque" onClick={onCerrar}>Listo</button>
        </div>
      ) : (
        <div className="pila-g">
          <div className="fila" style={{ gap: 16 }}>
            {quedaMs != null && (
              <Anillo restanteMs={quedaMs} totalMs={minutosReserva * 60000} texto={restante(quedaMs)} />
            )}
            <div style={{ minWidth: 0 }}>
              <div className="etq">Total a pagar</div>
              <div className="cifra" style={{ fontSize: 34 }}>{monto(cuanto)}</div>
              <div className="tenue" style={{ fontSize: 13 }}>{sorteoTitulo}</div>
            </div>
          </div>

          <div className="fila" style={{ flexWrap: "wrap", gap: 6 }}>
            {numeros.map((n) => <span key={n} className="num-chip propio">{n}</span>)}
          </div>

          <div className="pasos-pago" aria-hidden="true"><i className="on" /><i className={paso === 2 ? "on" : ""} /></div>

          {vencida && <Aviso tipo="error">Esta reserva venció. Vuelve al sorteo para elegir otra vez.</Aviso>}

          {paso === 1 && !vencida && (
            <>
              <div className="etq">1 · Paga {numeros.length > 1 ? "todo en un solo pago" : ""}</div>
              {!config && <div className="esqueleto" style={{ height: 120 }} />}
              {sinDatos && <Aviso tipo="ambar">Todavía no publicamos el número para pagar. Escríbenos y te lo pasamos.</Aviso>}
              <div className="pila" style={{ gap: 8 }}>
                <Copiar etiqueta="Yape" valor={config?.numeroYape} grande />
                <Copiar etiqueta="Plin" valor={config?.numeroPlin} grande />
                <Copiar etiqueta="Monto exacto" valor={cuanto.toFixed(2)} />
              </div>
              {qr && (
                <div className="fila" style={{ gap: 16, alignItems: "center" }}>
                  <img src={qr} alt="Código QR para pagar" className="qr" style={{ maxWidth: 140 }} />
                  <p style={{ fontSize: 13 }}><QrCode size={14} style={{ verticalAlign: -2 }} /> Desde el celular, guarda la imagen y ábrela en tu app de Yape o Plin.</p>
                </div>
              )}
              <button className="btn btn-senal btn-grande btn-bloque" onClick={() => setPaso(2)}>Ya pagué</button>
            </>
          )}

          {paso === 2 && !vencida && (
            <form className="formulario" onSubmit={reportar}>
              <div className="etq">2 · Cuéntanos tu pago</div>
              <div className="campo">
                <label htmlFor="codigo-op">Código o número de operación</label>
                <input
                  id="codigo-op"
                  className="entrada entrada-codigo"
                  autoComplete="off"
                  inputMode="text"
                  placeholder="000000"
                  value={codigo}
                  onChange={(e) => setCodigo(limpiarCodigo(e.target.value))}
                  autoFocus
                />
                <span className="ayuda">Está en el comprobante de Yape o Plin. Entre 6 y 20 letras o números.</span>
              </div>
              <label className="subir-foto">
                {vistaFoto ? <img src={vistaFoto} alt="" /> : <Camera size={20} />}
                <span>{foto ? foto.name : "Adjuntar foto del voucher (opcional, nos ayuda a confirmar más rápido)"}</span>
                <input type="file" accept="image/*" hidden onChange={(e) => setFoto(e.target.files?.[0] || null)} />
              </label>
              {error && <Aviso tipo="error">{error}</Aviso>}
              <div className="fila">
                <button type="button" className="btn" onClick={() => setPaso(1)}>Atrás</button>
                <button type="submit" className="btn btn-senal btn-grande" style={{ flex: 1 }} disabled={enviando || codigo.length < 6}>
                  {enviando ? "Enviando…" : "Enviar"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </Hoja>
  );
}

export default HojaPago;
