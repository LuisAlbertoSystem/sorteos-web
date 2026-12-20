import { useCallback, useEffect, useState } from "react";
import { Download, Undo2, ScrollText, HandCoins } from "lucide-react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Reveal } from "../../components/ui";
import { monto, fecha, mensajeError } from "../../lib/format";

function Finanzas() {
  const [devoluciones, setDevoluciones] = useState([]);
  const [auditoria, setAuditoria] = useState([]);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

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
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo generar el reporte") });
    }
  };

  const marcarDevuelto = async (d) => {
    if (!confirm(`¿Confirmas que ya devolviste S/ ${d.monto} a ${d.usuarioNombre}?`)) return;
    try {
      await api.post(`/admin/devoluciones/${d.id}/realizar`);
      setMensaje({ tipo: "ok", texto: "Devolución registrada" });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo registrar") });
    }
  };

  const pendientes = devoluciones.filter((d) => d.estado === "PENDIENTE");

  return (
    <AdminLayout
      eyebrow="Dinero y trazabilidad"
      title="Finanzas"
      acciones={
        <button className="btn btn-primary" onClick={descargarCsv}>
          <Download size={16} /> Descargar reporte de ventas (CSV)
        </button>
      }
    >
      {mensaje.texto && <div className={`msg ${mensaje.tipo === "ok" ? "msg-ok" : "msg-error"}`}>{mensaje.texto}</div>}

      <Reveal className="card panel" style={{ marginBottom: 18 }}>
        <h3><HandCoins size={18} style={{ verticalAlign: -3 }} /> Devoluciones pendientes ({pendientes.length})</h3>
        <p className="muted" style={{ marginBottom: 12 }}>
          Se generan al cancelar un sorteo con números ya pagados. Devuelve el dinero y márcalo aquí.
        </p>
        {devoluciones.length === 0 ? (
          <div className="empty">No hay devoluciones.</div>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Sorteo</th><th>Número</th><th>Cliente</th><th>Monto</th><th>Estado</th><th style={{ textAlign: "right" }}>Acción</th></tr>
              </thead>
              <tbody>
                {devoluciones.map((d) => (
                  <tr key={d.id}>
                    <td>{d.sorteoTitulo}</td>
                    <td><strong>{String(d.numero).padStart(3, "0")}</strong></td>
                    <td>
                      {d.usuarioNombre}
                      <div className="muted">{d.usuarioCorreo}{d.usuarioTelefono ? ` · ${d.usuarioTelefono}` : ""}</div>
                    </td>
                    <td className="price">{monto(d.monto)}</td>
                    <td>
                      <span className={`badge ${d.estado === "REALIZADA" ? "badge-vendido" : "badge-reservado"}`}>
                        {d.estado === "REALIZADA" ? "Devuelto" : "Pendiente"}
                      </span>
                      {d.realizada && <div className="muted">{fecha(d.realizada)}</div>}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      {d.estado === "PENDIENTE" && (
                        <button className="btn btn-sm btn-success" onClick={() => marcarDevuelto(d)}><Undo2 size={14} /> Marcar devuelto</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Reveal>

      <Reveal delay={80} className="card panel">
        <h3><ScrollText size={18} style={{ verticalAlign: -3 }} /> Registro de actividad</h3>
        <p className="muted" style={{ marginBottom: 12 }}>Últimas 200 acciones importantes: pagos, sorteos y devoluciones.</p>
        {auditoria.length === 0 ? (
          <div className="empty">Aún no hay actividad registrada.</div>
        ) : (
          <div className="table-wrap" style={{ maxHeight: 420, overflow: "auto" }}>
            <table className="tbl">
              <thead><tr><th>Fecha</th><th>Quién</th><th>Acción</th><th>Detalle</th></tr></thead>
              <tbody>
                {auditoria.map((r) => (
                  <tr key={r.id}>
                    <td className="muted" style={{ whiteSpace: "nowrap" }}>{fecha(r.fecha)}</td>
                    <td>{r.correo}</td>
                    <td><span className="chip">{r.accion}</span></td>
                    <td className="muted">{r.detalle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Reveal>
    </AdminLayout>
  );
}

export default Finanzas;
