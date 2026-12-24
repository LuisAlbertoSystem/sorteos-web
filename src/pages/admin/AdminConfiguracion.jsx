import { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import api, { archivoUrl } from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Aviso } from "../../components/ui";
import { useNotita } from "../../lib/notita";
import { mensajeError, soloDigitos } from "../../lib/format";

function AdminConfiguracion() {
  const notita = useNotita();
  const [f, setF] = useState({ numeroYape: "", numeroPlin: "", numeroWhatsapp: "" });
  const [qr, setQr] = useState(null);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    api.get("/configuracion").then((r) => {
      setF({ numeroYape: r.data.numeroYape || "", numeroPlin: r.data.numeroPlin || "", numeroWhatsapp: r.data.numeroWhatsapp || "" });
      setQr(archivoUrl(r.data.qrImagenUrl));
    }).catch(() => setError("No se pudo cargar la configuración"));
  }, []);

  const cambiar = (e) => setF({ ...f, [e.target.name]: soloDigitos(e.target.value) });

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try { await api.put("/configuracion", f); notita("Datos de pago guardados"); } catch (err) { setError(mensajeError(err, "No se pudo guardar")); } finally { setGuardando(false); }
  };

  const subirQr = async (archivo) => {
    const datos = new FormData();
    datos.append("archivo", archivo);
    try { const { data } = await api.post("/configuracion/qr", datos); setQr(archivoUrl(data.qrImagenUrl)); notita("QR actualizado"); } catch (err) { setError(mensajeError(err, "No se pudo subir el QR")); }
  };

  return (
    <AdminLayout etq="Cobros" titulo="Ajustes de pago">
      <div className="dos" style={{ gridTemplateColumns: "minmax(0,1fr) 280px" }}>
        <form className="panel panel-p formulario" onSubmit={guardar}>
          <span className="etq">Lo que ve la persona al pagar</span>
          <div className="dos-campos">
            <div className="campo"><label htmlFor="y">Yape</label><input id="y" name="numeroYape" className="entrada mono" inputMode="tel" value={f.numeroYape} onChange={cambiar} placeholder="999999999" /></div>
            <div className="campo"><label htmlFor="pl">Plin</label><input id="pl" name="numeroPlin" className="entrada mono" inputMode="tel" value={f.numeroPlin} onChange={cambiar} placeholder="999999999" /></div>
          </div>
          <div className="campo">
            <label htmlFor="w">WhatsApp para comprobantes</label>
            <input id="w" name="numeroWhatsapp" className="entrada mono" inputMode="tel" value={f.numeroWhatsapp} onChange={cambiar} placeholder="51999999999" />
            <span className="ayuda">Con código de país, sin «+». Ej.: 51 y luego tu número.</span>
          </div>
          {error && <Aviso tipo="error">{error}</Aviso>}
          <button className="btn btn-senal" style={{ alignSelf: "flex-start" }} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button>
        </form>

        <div className="panel panel-p pila" style={{ alignItems: "center", textAlign: "center" }}>
          <span className="etq">QR de cobro</span>
          {qr ? <img src={qr} alt="QR de cobro" className="qr" /> : <p className="tenue" style={{ padding: 30 }}>Sin QR todavía</p>}
          <label className="btn btn-chico"><Upload size={14} /> {qr ? "Cambiar" : "Subir"} QR<input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && subirQr(e.target.files[0])} /></label>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminConfiguracion;
