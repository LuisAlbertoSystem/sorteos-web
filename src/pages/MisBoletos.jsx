import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, CheckCircle2, Hourglass, Ticket, Wallet, CreditCard } from "lucide-react";
import api from "../api/axios";
import { monto, fecha } from "../lib/format";
import { Reveal } from "../components/ui";
import { useTilt } from "../lib/hooks";
import ModalPago from "../components/ModalPago";

/** La reserva dura 60 min; debe coincidir con app.reserva.minutos-expiracion del backend. */
const MINUTOS_RESERVA = 60;

function Vence({ desde }) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const resto = new Date(desde).getTime() + MINUTOS_RESERVA * 60000 - ahora;
  if (resto <= 0) return <span className="badge badge-cancelado">Reserva vencida</span>;
  const m = Math.floor(resto / 60000);
  const s = Math.floor((resto % 60000) / 1000);
  return <span className="chip"><Clock size={14} /> Vence en {m}:{String(s).padStart(2, "0")}</span>;
}

function NumeroCard({ boleto, color, etiqueta, badgeClass, onPagar }) {
  const tilt = useTilt();
  return (
    <Reveal>
      <div className="card ticket-card tilt" style={{ "--c": color }} {...tilt}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <span className="muted">{boleto.sorteoTitulo}</span>
          <span className={`badge ${badgeClass}`}>{etiqueta}</span>
        </div>
        <div className="num gradient-text">{String(boleto.numero).padStart(3, "0")}</div>
        <div className="muted">
          <Clock size={13} style={{ verticalAlign: -2 }} /> Reservado: {fecha(boleto.fechaCompra)}
          {boleto.precioPorNumero != null && <> · {monto(boleto.precioPorNumero)}</>}
        </div>
        {onPagar && boleto.fechaCompra && <Vence desde={boleto.fechaCompra} />}
        {boleto.codigoPago && (
          <div className="muted">
            Código de operación: <strong style={{ color: "var(--ink)" }}>{boleto.codigoPago}</strong>
          </div>
        )}
        {onPagar && (
          <button className="btn btn-primary btn-sm" onClick={onPagar} style={{ alignSelf: "flex-start" }}>
            <CreditCard size={15} /> Pagar ahora
          </button>
        )}
      </div>
    </Reveal>
  );
}

function Seccion({ titulo, icono, cantidad, vacio, children }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <h2 style={{ fontSize: 20, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
        {icono} {titulo} <span className="muted">({cantidad})</span>
      </h2>
      {cantidad === 0 ? <div className="card empty" style={{ padding: 24 }}>{vacio}</div> : <div className="grid-cards">{children}</div>}
    </section>
  );
}

function MisBoletos() {
  const [boletos, setBoletos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [pagando, setPagando] = useState(null);

  const cargar = useCallback(() => {
    api.get("/boletos/mis-boletos")
      .then((r) => setBoletos(r.data))
      .catch(() => setError("No pudimos cargar tus números"))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const porPagar = boletos.filter((b) => b.estado === "RESERVADO" && !b.codigoPago);
  const enRevision = boletos.filter((b) => b.estado === "RESERVADO" && b.codigoPago);
  const confirmados = boletos.filter((b) => b.estado === "VENDIDO");

  return (
    <div className="section" style={{ paddingTop: 40 }}>
      <Reveal className="section-head">
        <div>
          <div className="eyebrow">Tu cuenta</div>
          <h1 style={{ fontSize: 36 }}>Mis números</h1>
        </div>
        <Link to="/sorteos" className="btn btn-primary btn-sm">Comprar más</Link>
      </Reveal>

      {error && <div className="msg msg-error">{error}</div>}
      {cargando && <div className="card empty">Cargando tus números…</div>}

      {!cargando && boletos.length === 0 && !error && (
        <div className="card empty" style={{ padding: 40 }}>
          <Ticket size={32} style={{ marginBottom: 10 }} />
          <p>Todavía no tienes números. Elige un sorteo y comienza.</p>
          <Link to="/sorteos" className="btn btn-primary" style={{ marginTop: 16 }}>Ver sorteos</Link>
        </div>
      )}

      {!cargando && boletos.length > 0 && (
        <>
          <Seccion titulo="Por pagar" icono={<Wallet size={20} color="#ffb020" />} cantidad={porPagar.length} vacio="No tienes pagos pendientes.">
            {porPagar.map((b) => (
              <NumeroCard key={b.id} boleto={b} color="#ffb020" etiqueta="Reservado" badgeClass="badge-reservado" onPagar={() => setPagando(b)} />
            ))}
          </Seccion>

          <Seccion titulo="En revisión" icono={<Hourglass size={20} color="#22d3ee" />} cantidad={enRevision.length} vacio="Ningún pago en revisión.">
            {enRevision.map((b) => (
              <NumeroCard key={b.id} boleto={b} color="#22d3ee" etiqueta="Revisando" badgeClass="badge-activo" />
            ))}
          </Seccion>

          <Seccion titulo="Confirmados" icono={<CheckCircle2 size={20} color="#34d399" />} cantidad={confirmados.length} vacio="Aún no tienes números confirmados.">
            {confirmados.map((b) => (
              <NumeroCard key={b.id} boleto={b} color="#34d399" etiqueta="Participando" badgeClass="badge-vendido" />
            ))}
          </Seccion>
        </>
      )}

      {pagando && (
        <ModalPago
          open
          onClose={() => setPagando(null)}
          boletoId={pagando.id}
          numero={pagando.numero}
          monto={pagando.precioPorNumero}
          sorteoTitulo={pagando.sorteoTitulo}
          onReportado={cargar}
        />
      )}
    </div>
  );
}

export default MisBoletos;
