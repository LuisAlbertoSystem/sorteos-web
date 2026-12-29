import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Aviso, Esqueleto, Medidor, Estado } from "../../components/ui";
import { monto } from "../../lib/format";
import { useSondeo } from "../../lib/hooks";

/** Lo primero que ve el administrador: qué requiere su atención ahora y cómo va el dinero. */
function Pulso() {
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const cargar = () => api.get("/admin/estadisticas").then((r) => { setD(r.data); setError(""); }).catch(() => setError("No pudimos cargar el resumen"));
  useEffect(() => { cargar(); }, []);
  useSondeo(cargar, 30000);

  const dias = d?.reservasUltimos7Dias || [];
  const maxDia = Math.max(1, ...dias.map((x) => x.reservas));

  return (
    <AdminLayout etq="En vivo" titulo="Resumen">
      {error && <Aviso tipo="error">{error}</Aviso>}
      {!d && !error && <Esqueleto alto={240} />}
      {d && (
        <div className="pila-g">
          {d.pagosPorConfirmar > 0 && (
            <Link to="/admin/pagos" className="aviso aviso-ambar" style={{ textDecoration: "none" }}>
              <strong style={{ color: "var(--ink)" }}>{d.pagosPorConfirmar} pagos esperan tu confirmación.</strong> Ábrelos en la bandeja →
            </Link>
          )}
          <div className="metricas">
            <div className="metrica"><span className="etq">Ingresos confirmados</span><span className="cifra">{monto(d.ingresosConfirmados)}</span></div>
            <Link to="/admin/pagos" className="metrica"><span className="etq">Por confirmar</span><span className="cifra" style={{ color: d.pagosPorConfirmar ? "var(--ambar)" : undefined }}>{d.pagosPorConfirmar}</span></Link>
            <div className="metrica"><span className="etq">Vendidos</span><span className="cifra">{d.numerosVendidos}</span></div>
            <div className="metrica"><span className="etq">Apartados sin pago</span><span className="cifra">{d.numerosReservados}</span></div>
            <Link to="/admin/sorteos" className="metrica"><span className="etq">Sorteos activos</span><span className="cifra">{d.sorteosActivos}</span></Link>
            <Link to="/admin/usuarios" className="metrica"><span className="etq">Personas</span><span className="cifra">{d.totalUsuarios}</span></Link>
          </div>

          <div className="dos" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <section className="panel panel-p">
              <span className="etq">Reservas · últimos 7 días</span>
              <div className="barras" style={{ marginTop: 18 }}>
                {dias.map((x) => (
                  <div key={x.dia}>
                    <span className="mono tenue" style={{ fontSize: 12 }}>{x.reservas}</span>
                    <i style={{ height: `${(x.reservas / maxDia) * 100}%` }} />
                    <span className="etq" style={{ letterSpacing: 0 }}>{x.dia}</span>
                  </div>
                ))}
              </div>
            </section>
            <section className="panel panel-p pila">
              <span className="etq">Sorteos</span>
              {(d.sorteos || []).filter((s) => s.estado === "ACTIVO" || s.estado === "CERRADO").map((s) => (
                <div key={s.id} className="pila" style={{ gap: 6 }}>
                  <div className="fila-sep"><span>{s.titulo}</span><Estado estado={s.estado} /></div>
                  <Medidor vendidos={s.vendidos} reservados={s.reservados} total={s.total} barras={32} />
                  <span className="tenue mono" style={{ fontSize: 12 }}>{s.vendidos}/{s.total} vendidos · {monto(s.ingresos)}</span>
                </div>
              ))}
              {!(d.sorteos || []).some((s) => s.estado === "ACTIVO" || s.estado === "CERRADO") && <p className="tenue">No hay sorteos abiertos. <Link to="/admin/sorteos">Crea uno</Link>.</p>}
            </section>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default Pulso;
