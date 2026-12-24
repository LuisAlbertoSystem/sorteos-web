import { useCallback, useEffect, useState } from "react";
import { Download, Check } from "lucide-react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Aviso } from "../../components/ui";
import { useNotita } from "../../lib/notita";
import { monto, fecha, mensajeError } from "../../lib/format";

const ACCIONES = {
  PAGO_CONFIRMADO: "Pago confirmado",
  RESERVA_LIBERADA: "Reserva liberada",
  SORTEO_CREADO: "Sorteo creado",
  SORTEO_EDITADO: "Sorteo editado",
  SORTEO_ELIMINADO: "Sorteo eliminado",
  SORTEO_CANCELADO: "Sorteo cancelado",
  SORTEO_CERRADO: "Ventas cerradas",
  SORTEO_FINALIZADO: "Sorteo finalizado",
  SORTEO_SORTEADO: "Sorteado con el faro",
  DEVOLUCION_REALIZADA: "Devolución hecha",
  BOLETO_ELIMINADO: "Boleto eliminado",
};

function Finanzas() {
  const notita = useNotita();
  const [devoluciones, setDevoluciones] = useState([]);
  const [auditoria, setAuditoria] = useState([]);
  const [error, setError] = useState("");

  const cargar = useCallback(() => {
    api.get("/admin/devoluciones").then((r) => setDevoluciones(r.data)).catch(() => {});
    api.get("/admin/auditoria").then((r) => setAuditoria(r.data)).catch(() => {});
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const descargarCsv = async () => {
    try {
      const { data } = await api.get("/admin/reportes/ventas.csv", { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `ventas-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(mensajeError(err, "No se pudo generar el reporte"));
    }
  };

  const devuelto = async (d) => {
    if (!confirm(`¿Ya devolviste ${monto(d.monto)} a ${d.usuarioNombre}?`)) return;
    try {
      await api.post(`/admin/devoluciones/${d.id}/realizar`);
      notita("Devolución registrada");
      cargar();
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  const pendientes = devoluciones.filter((d) => d.estado === "PENDIENTE");
  const porDevolver = pendientes.reduce((t, d) => t + Number(d.monto || 0), 0);

  return (
    <AdminLayout etq="Dinero y trazabilidad" titulo="Finanzas" acciones={<button className="btn" onClick={descargarCsv}><Download size={16} /> Ventas en CSV</button>}>
      <div className="pila-g">
        {error && <Aviso tipo="error">{error}</Aviso>}

        <section className="panel panel-p pila">
          <div className="fila-sep">
            <span className="etq">Devoluciones pendientes · {pendientes.length}</span>
            {porDevolver > 0 && <span className="cifra" style={{ fontSize: 22, color: "var(--ambar)" }}>{monto(porDevolver)}</span>}
          </div>
          {pendientes.length === 0 ? <p className="tenue">No debes nada a nadie.</p> : (
            <div className="tabla-caja">
              <table className="tabla">
                <thead><tr><th>Persona</th><th>Sorteo</th><th>Número</th><th>Código</th><th>Monto</th><th /></tr></thead>
                <tbody>
                  {pendientes.map((d) => (
                    <tr key={d.id}>
                      <td>{d.usuarioNombre}<div className="tenue" style={{ fontSize: 12 }}>{d.usuarioCorreo}{d.usuarioTelefono && ` · ${d.usuarioTelefono}`}</div></td>
                      <td className="suave">{d.sorteoTitulo}</td>
                      <td className="mono">{d.numero}</td>
                      <td className="mono suave">{d.codigoPago}</td>
                      <td className="mono">{monto(d.monto)}</td>
                      <td style={{ textAlign: "right" }}><button className="btn btn-chico" onClick={() => devuelto(d)}><Check size={14} /> Ya devolví</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel panel-p pila">
          <span className="etq">Bitácora · últimas {auditoria.length} acciones</span>
          <div className="tabla-caja">
            <table className="tabla">
              <thead><tr><th>Cuándo</th><th>Quién</th><th>Qué</th><th>Detalle</th></tr></thead>
              <tbody>
                {auditoria.map((r) => (
                  <tr key={r.id}>
                    <td className="mono tenue" style={{ whiteSpace: "nowrap", fontSize: 12 }}>{fecha(r.fecha)}</td>
                    <td className="suave">{r.correo}</td>
                    <td><span className="ficha">{ACCIONES[r.accion] || r.accion}</span></td>
                    <td className="tenue" style={{ fontSize: 13 }}>{r.detalle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

export default Finanzas;
