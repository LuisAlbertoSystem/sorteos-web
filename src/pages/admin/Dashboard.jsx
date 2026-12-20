import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, Ticket, Clock, Gift, Users, TrendingUp, ArrowRight } from "lucide-react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { CountUp, Progress, Reveal } from "../../components/ui";
import { monto } from "../../lib/format";

function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargar = () =>
      api.get("/admin/estadisticas")
        .then((r) => { setDatos(r.data); setError(""); })
        .catch(() => setError("No pudimos cargar las estadísticas"));
    cargar();
    const id = setInterval(cargar, 30000);
    return () => clearInterval(id);
  }, []);

  const tarjetas = datos && [
    { label: "Ingresos confirmados", value: datos.ingresosConfirmados, prefix: "S/ ", decimals: 2, icon: TrendingUp, color: "#34d399" },
    { label: "Números vendidos", value: datos.numerosVendidos, icon: Ticket, color: "#8b5cf6" },
    { label: "Pagos por confirmar", value: datos.pagosPorConfirmar, icon: Wallet, color: "#ffb020", to: "/admin/pagos" },
    { label: "Reservas sin pago", value: datos.numerosReservados, icon: Clock, color: "#f97316" },
    { label: "Sorteos activos", value: datos.sorteosActivos, icon: Gift, color: "#22d3ee", to: "/admin/sorteos" },
    { label: "Usuarios", value: datos.totalUsuarios, icon: Users, color: "#ff4d9d", to: "/admin/usuarios" },
  ];

  const dias = datos?.reservasUltimos7Dias || [];
  const maxDia = Math.max(1, ...dias.map((d) => d.reservas));

  return (
    <AdminLayout eyebrow="Resumen en vivo" title="Hola, aquí va tu negocio">
      {error && <div className="msg msg-error">{error}</div>}

      {!datos && !error && <div className="card empty">Cargando estadísticas…</div>}

      {datos && (
        <>
          <div className="stat-grid">
            {tarjetas.map((t, i) => {
              const Icon = t.icon;
              const contenido = (
                <div className="card stat tilt" style={{ "--c": t.color }}>
                  <div className="ico" style={{ color: t.color }}><Icon size={20} /></div>
                  <div className="label">{t.label}</div>
                  <div className="value">
                    <CountUp value={t.value} prefix={t.prefix} decimals={t.decimals} />
                  </div>
                </div>
              );
              return (
                <Reveal key={t.label} delay={i * 60}>
                  {t.to ? <Link to={t.to} style={{ textDecoration: "none" }}>{contenido}</Link> : contenido}
                </Reveal>
              );
            })}
          </div>

          <div className="two-col">
            <Reveal className="card panel">
              <h3>Reservas en los últimos 7 días</h3>
              <p className="muted">Números reservados por día.</p>
              <div className="bars">
                {dias.map((d) => (
                  <div key={d.dia} className="bar-col">
                    <span className="bar-value">{d.reservas}</span>
                    <div
                      className="bar"
                      style={{ height: `${(d.reservas / maxDia) * 100}%`, animationDelay: `${dias.indexOf(d) * 70}ms` }}
                      title={`${d.dia}: ${d.reservas} reservas`}
                    />
                    <span className="bar-label">{d.dia}</span>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={100} className="card panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h3>Pagos que esperan tu revisión</h3>
              <p className="muted">Números con código de operación reportado.</p>
              <div className="big-number gradient-text" style={{ fontSize: 56 }}>
                <CountUp value={datos.pagosPorConfirmar} />
              </div>
              <Link to="/admin/pagos" className="btn btn-primary" style={{ marginTop: "auto" }}>
                Revisar pagos <ArrowRight size={16} />
              </Link>
            </Reveal>
          </div>

          <Reveal className="card panel">
            <h3>Avance por sorteo</h3>
            <p className="muted" style={{ marginBottom: 16 }}>Vendidos frente al total de números y los ingresos confirmados.</p>
            {datos.sorteos.length === 0 && <div className="empty">Aún no has creado sorteos.</div>}
            <div style={{ display: "grid", gap: 16 }}>
              {datos.sorteos.map((s) => {
                const ocupados = s.vendidos + s.reservados;
                return (
                  <div key={s.id} className="pay-box" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr auto", gap: 18, alignItems: "center" }}>
                    <div>
                      <strong>{s.titulo}</strong>
                      <div className="muted">{s.estado} · {s.vendidos} vendidos · {s.reservados} reservados</div>
                    </div>
                    <div>
                      <Progress value={ocupados} max={s.total} />
                      <div className="muted" style={{ marginTop: 6 }}>{ocupados} de {s.total}</div>
                    </div>
                    <div className="price gradient-text">{monto(s.ingresos)}</div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </>
      )}
    </AdminLayout>
  );
}

export default Dashboard;
