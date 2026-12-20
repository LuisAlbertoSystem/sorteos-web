import { useCallback, useEffect, useState } from "react";
import { Check, Undo2, MessageCircle, Inbox } from "lucide-react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Reveal } from "../../components/ui";
import { monto, fecha, mensajeError, linkWhatsapp } from "../../lib/format";

function AdminPagos() {
  const [pendientes, setPendientes] = useState([]);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  const cargar = useCallback(() => {
    api.get("/boletos/pendientes-confirmar")
      .then((r) => setPendientes(r.data))
      .catch(() => setMensaje({ tipo: "error", texto: "No se pudieron cargar los pagos" }));
  }, []);

  useEffect(() => {
    cargar();
    const id = setInterval(cargar, 30000);
    return () => clearInterval(id);
  }, [cargar]);

  const confirmar = async (b) => {
    try {
      await api.post(`/boletos/${b.id}/confirmar-pago`);
      setMensaje({ tipo: "ok", texto: `Pago confirmado: número ${b.numero}` });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo confirmar") });
    }
  };

  const liberar = async (b) => {
    if (!confirm(`¿Liberar el número ${b.numero}? Volverá a estar disponible.`)) return;
    try {
      await api.post(`/boletos/${b.id}/liberar`);
      setMensaje({ tipo: "ok", texto: `Número ${b.numero} liberado` });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo liberar") });
    }
  };

  return (
    <AdminLayout
      eyebrow="Verificación"
      title="Pagos por confirmar"
      acciones={<span className="chip">Se actualiza cada 30 s</span>}
    >
      {mensaje.texto && <div className={`msg ${mensaje.tipo === "ok" ? "msg-ok" : "msg-error"}`}>{mensaje.texto}</div>}

      <Reveal className="card panel">
        <p className="muted" style={{ marginBottom: 12 }}>
          Compara el código de operación con tu Yape o Plin antes de confirmar. Si no llega el pago, libera el número.
        </p>

        {pendientes.length === 0 ? (
          <div className="empty"><Inbox size={30} style={{ marginBottom: 8 }} /><div>No hay pagos esperando confirmación.</div></div>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Sorteo</th>
                  <th>Cliente</th>
                  <th>Código</th>
                  <th>Reservado</th>
                  <th style={{ textAlign: "right" }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pendientes.map((b) => {
                  const wsp = linkWhatsapp(
                    b.usuarioTelefono,
                    `Hola ${b.usuarioNombre}, recibimos tu pago del número ${b.numero} del sorteo "${b.sorteoTitulo}".`
                  );
                  return (
                    <tr key={b.id}>
                      <td><strong className="gradient-text" style={{ fontFamily: "var(--font-display)", fontSize: 22 }}>{String(b.numero).padStart(3, "0")}</strong></td>
                      <td>{b.sorteoTitulo}<div className="muted">{b.precioPorNumero != null && monto(b.precioPorNumero)}</div></td>
                      <td>
                        {b.usuarioNombre}
                        <div className="muted">{b.usuarioCorreo}</div>
                        {b.usuarioTelefono && <div className="muted">{b.usuarioTelefono}</div>}
                      </td>
                      <td><code style={{ fontFamily: "var(--font-display)", fontSize: 16, color: "var(--cyan)" }}>{b.codigoPago}</code></td>
                      <td className="muted">{fecha(b.fechaCompra)}</td>
                      <td>
                        <div className="row-actions" style={{ justifyContent: "flex-end" }}>
                          {wsp && (
                            <a href={wsp} target="_blank" rel="noreferrer" className="btn btn-sm" title="Escribir al cliente">
                              <MessageCircle size={14} />
                            </a>
                          )}
                          <button className="btn btn-sm btn-danger" onClick={() => liberar(b)}><Undo2 size={14} /> Liberar</button>
                          <button className="btn btn-sm btn-success" onClick={() => confirmar(b)}><Check size={14} /> Confirmar</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Reveal>
    </AdminLayout>
  );
}

export default AdminPagos;
