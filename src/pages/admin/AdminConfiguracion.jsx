import { useEffect, useState } from "react";
import { Save, Upload, QrCode } from "lucide-react";
import api, { archivoUrl } from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Reveal } from "../../components/ui";
import { mensajeError, soloDigitos } from "../../lib/format";

function AdminConfiguracion() {
  const [form, setForm] = useState({ numeroYape: "", numeroPlin: "", numeroWhatsapp: "" });
  const [qr, setQr] = useState(null);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    api.get("/configuracion").then((r) => {
      setForm({
        numeroYape: r.data.numeroYape || "",
        numeroPlin: r.data.numeroPlin || "",
        numeroWhatsapp: r.data.numeroWhatsapp || "",
      });
      setQr(archivoUrl(r.data.qrImagenUrl));
    });
  }, []);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje({ tipo: "", texto: "" });
    try {
      await api.put("/configuracion", form);
      setMensaje({ tipo: "ok", texto: "Datos de pago guardados" });
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo guardar") });
    } finally {
      setGuardando(false);
    }
  };

  const subirQr = async (archivo) => {
    const datos = new FormData();
    datos.append("archivo", archivo);
    try {
      const { data } = await api.post("/configuracion/qr", datos);
      setQr(archivoUrl(data.qrImagenUrl));
      setMensaje({ tipo: "ok", texto: "QR actualizado" });
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo subir el QR") });
    }
  };

  return (
    <AdminLayout eyebrow="Cobros" title="Configuración de pagos">
      {mensaje.texto && <div className={`msg ${mensaje.tipo === "ok" ? "msg-ok" : "msg-error"}`}>{mensaje.texto}</div>}

      <div className="two-col">
        <Reveal className="card panel">
          <h3>Números para cobrar</h3>
          <p className="muted" style={{ marginBottom: 16 }}>Los clientes los verán al momento de pagar.</p>
          <form onSubmit={guardar}>
            <div className="field"><label>Número de Yape</label><input className="input" name="numeroYape" value={form.numeroYape} onChange={cambiar} placeholder="999 999 999" /></div>
            <div className="field"><label>Número de Plin</label><input className="input" name="numeroPlin" value={form.numeroPlin} onChange={cambiar} placeholder="999 999 999" /></div>
            <div className="field">
              <label>WhatsApp para comprobantes</label>
              <input className="input" name="numeroWhatsapp" value={form.numeroWhatsapp} onChange={cambiar} placeholder="51999999999" />
              <span className="muted">Con código de país y sin "+". Ej: 51999999999</span>
            </div>
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              <Save size={16} /> {guardando ? "Guardando…" : "Guardar datos"}
            </button>
            {form.numeroWhatsapp && <span className="muted" style={{ marginLeft: 12 }}>Se usará: {soloDigitos(form.numeroWhatsapp)}</span>}
          </form>
        </Reveal>

        <Reveal delay={100} className="card panel">
          <h3><QrCode size={18} style={{ verticalAlign: -3 }} /> Código QR de cobro</h3>
          <p className="muted" style={{ marginBottom: 16 }}>Sube la imagen QR de tu Yape o Plin (JPG, PNG, WEBP o GIF, máximo 5 MB).</p>
          {qr ? (
            <img src={qr} alt="QR actual" className="upload-preview" style={{ background: "#fff", padding: 10 }} />
          ) : (
            <div className="empty" style={{ border: "1px dashed var(--line)", borderRadius: 16 }}>Aún no hay QR cargado</div>
          )}
          <label className="btn btn-primary" style={{ marginTop: 16, cursor: "pointer" }}>
            <Upload size={16} /> Subir QR
            <input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && subirQr(e.target.files[0])} />
          </label>
        </Reveal>
      </div>
    </AdminLayout>
  );
}

export default AdminConfiguracion;
