import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Ticket, Sparkles, Trophy } from "lucide-react";
import api, { archivoUrl } from "../api/axios";
import { estaLogueado } from "../lib/sesion";
import { monto, mensajeError } from "../lib/format";
import { Badge, Progress, Reveal, CountUp } from "../components/ui";
import ModalPago from "../components/ModalPago";

function SorteoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sorteo, setSorteo] = useState(null);
  const [tablero, setTablero] = useState([]);
  const [error, setError] = useState("");
  const [comprando, setComprando] = useState(false);
  const [compra, setCompra] = useState(null);

  const cargar = useCallback(() => {
    Promise.all([api.get(`/sorteos/${id}`), api.get(`/sorteos/${id}/tablero`)])
      .then(([s, t]) => {
        setSorteo(s.data);
        setTablero(t.data);
      })
      .catch((err) => setError(mensajeError(err, "No encontramos este sorteo")));
  }, [id]);

  useEffect(() => { cargar(); }, [cargar]);

  const conteo = useMemo(() => {
    const c = { DISPONIBLE: 0, RESERVADO: 0, VENDIDO: 0 };
    tablero.forEach((n) => { c[n.estado] = (c[n.estado] || 0) + 1; });
    return c;
  }, [tablero]);

  const vendidos = conteo.VENDIDO + conteo.RESERVADO;

  const comprar = async () => {
    if (!estaLogueado()) {
      navigate("/login", { state: { from: `/sorteos/${id}` } });
      return;
    }
    setComprando(true);
    setError("");
    try {
      const { data } = await api.post(`/boletos/comprar/${id}`);
      setCompra(data);
      cargar();
    } catch (err) {
      setError(mensajeError(err, "No se pudo reservar tu número"));
    } finally {
      setComprando(false);
    }
  };

  if (error && !sorteo) {
    return (
      <div className="section">
        <div className="msg msg-error">{error}</div>
        <Link to="/sorteos" className="btn"><ArrowLeft size={16} /> Volver a sorteos</Link>
      </div>
    );
  }
  if (!sorteo) return <div className="section"><div className="card empty">Cargando sorteo…</div></div>;

  const imagen = archivoUrl(sorteo.imagenUrl);
  const activo = sorteo.estado === "ACTIVO";
  const quedan = conteo.DISPONIBLE;

  return (
    <div>
      <section className="section" style={{ paddingTop: 36 }}>
        <Link to="/sorteos" className="btn btn-sm" style={{ marginBottom: 22 }}><ArrowLeft size={15} /> Sorteos</Link>

        <div className="two-col" style={{ gridTemplateColumns: "1.1fr 1fr", alignItems: "stretch" }}>
          <Reveal className="card" >
            <div
              style={{
                height: 340,
                borderRadius: "var(--radius) var(--radius) 0 0",
                background: imagen ? `center/cover url("${imagen}")` : "linear-gradient(135deg,#2a1f5c,#5b21b6 45%,#be185d)",
              }}
            />
            <div className="card-pad">
              <Badge estado={sorteo.estado} />
              <h1 style={{ fontSize: "clamp(28px,3.4vw,42px)", margin: "12px 0" }}>{sorteo.titulo}</h1>
              {sorteo.descripcion && <p style={{ fontSize: 16 }}>{sorteo.descripcion}</p>}
            </div>
          </Reveal>

          <Reveal delay={120} className="card card-pad" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <div className="muted">Precio por número</div>
              <div className="big-number gradient-text">{monto(sorteo.precioPorNumero)}</div>
            </div>

            <div>
              <div className="muted" style={{ marginBottom: 8 }}>
                Números vendidos o reservados: <strong style={{ color: "var(--ink)" }}>{vendidos}</strong> de {sorteo.totalNumeros}
              </div>
              <Progress value={vendidos} max={sorteo.totalNumeros} />
              <div className="muted" style={{ marginTop: 8 }}>
                Quedan <strong style={{ color: "var(--ink)" }}><CountUp value={quedan} /></strong> disponibles
              </div>
            </div>

            {sorteo.estado === "FINALIZADO" && sorteo.ganadorNombre && (
              <div className="msg msg-ok" style={{ margin: 0 }}>
                <Trophy size={16} style={{ verticalAlign: -3 }} /> Ganador: <strong>{sorteo.ganadorNombre}</strong>
              </div>
            )}

            {error && <div className="msg msg-error" style={{ margin: 0 }}>{error}</div>}

            {activo && (
              <button className="btn btn-primary" onClick={comprar} disabled={comprando || quedan === 0} style={{ padding: "16px 22px", fontSize: 16 }}>
                <Sparkles size={18} />
                {quedan === 0 ? "Sin números disponibles" : comprando ? "Reservando tu número…" : "Comprar un número"}
              </button>
            )}

            <p className="muted">
              Te asignamos un número al azar. Lo reservamos 60 minutos mientras realizas el pago por Yape o Plin.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 10 }}>
        <Reveal className="section-head">
          <div>
            <div className="eyebrow">Tablero en vivo</div>
            <h2>Números del sorteo</h2>
          </div>
          <div className="legend">
            <span><i style={{ background: "rgba(255,255,255,0.08)", border: "1px solid var(--line)" }} />Disponible ({conteo.DISPONIBLE})</span>
            <span><i style={{ background: "rgba(255,176,32,0.5)" }} />Reservado ({conteo.RESERVADO})</span>
            <span><i style={{ background: "var(--grad)" }} />Vendido ({conteo.VENDIDO})</span>
          </div>
        </Reveal>
        <Reveal className="card card-pad">
          <div className="tablero">
            {tablero.map((n) => (
              <div key={n.numero} className={`cell ${n.estado}`} title={`${n.numero} · ${n.estado}`}>
                {String(n.numero).padStart(3, "0")}
              </div>
            ))}
          </div>
          {tablero.length === 0 && <div className="empty"><Ticket size={28} /> Aún no hay números en este sorteo.</div>}
        </Reveal>
      </section>

      {compra && (
        <ModalPago
          open
          onClose={() => setCompra(null)}
          boletoId={compra.boletoId}
          numero={compra.numero}
          monto={compra.monto}
          sorteoTitulo={compra.sorteoTitulo}
          onReportado={cargar}
        />
      )}
    </div>
  );
}

export default SorteoDetalle;
