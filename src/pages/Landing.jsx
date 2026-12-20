import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Wallet, Ticket, Trophy, MousePointerClick } from "lucide-react";
import Armadillo from "../components/Armadillo";
import api from "../api/axios";
import SorteoCard from "../components/SorteoCard";
import { Reveal, CountUp } from "../components/ui";
import { monto } from "../lib/format";

const BOLAS = [
  { n: "07", c: "#ff4d9d", top: "2%", left: "6%", d: "0s" },
  { n: "23", c: "#8b5cf6", top: "8%", left: "78%", d: "1.2s" },
  { n: "41", c: "#22d3ee", top: "62%", left: "-2%", d: "2.4s" },
  { n: "88", c: "#ffb020", top: "72%", left: "80%", d: "0.6s" },
  { n: "15", c: "#34d399", top: "36%", left: "88%", d: "3s" },
];

function Landing() {
  const [sorteos, setSorteos] = useState([]);

  useEffect(() => {
    api.get("/sorteos").then((r) => setSorteos(r.data)).catch(() => setSorteos([]));
  }, []);

  const activos = sorteos.filter((s) => s.estado === "ACTIVO");
  const finalizados = sorteos.filter((s) => s.estado === "FINALIZADO");
  const precioMinimo = activos.length ? Math.min(...activos.map((s) => Number(s.precioPorNumero))) : null;
  const numerosEnJuego = activos.reduce((acc, s) => acc + (s.totalNumeros || 0), 0);

  return (
    <div>
      <section className="hero">
        <div className="rise">
          <span className="pill"><Sparkles size={15} color="#ffb020" /> Sorteos en vivo · pagas con Yape o Plin</span>
          <h1>
            Tu próximo número puede ser <span className="gradient-text">el ganador</span>
          </h1>
          <p style={{ fontSize: 18, maxWidth: 520 }}>
            Elige un sorteo, te asignamos un número al azar y pagas en segundos. Sin complicaciones: transparente, rápido y en tiempo real.
          </p>
          <div className="hero-actions">
            <Link to="/sorteos" className="btn btn-primary">
              Ver sorteos activos <ArrowRight size={17} />
            </Link>
            <Link to="/registro" className="btn">Crear mi cuenta</Link>
          </div>
        </div>

        <div className="tombola-stage" aria-hidden="true">
          <div className="tombola" />
          <div className="tombola-core">
            <Armadillo size={150} />
          </div>
          {BOLAS.map((b) => (
            <div
              key={b.n}
              className="ball"
              style={{ top: b.top, left: b.left, background: `radial-gradient(circle at 30% 30%, ${b.c}, #0b0d24 120%)`, animationDelay: b.d }}
            >
              {b.n}
            </div>
          ))}
          <div className="card float-ticket">
            <div className="muted">Desde</div>
            <div className="big-number gradient-text" style={{ fontSize: 34 }}>{precioMinimo !== null ? monto(precioMinimo) : "—"}</div>
          </div>
        </div>
      </section>

      <section className="stat-strip">
        <Reveal className="card">
          <div className="muted">Sorteos activos</div>
          <div className="big-number"><CountUp value={activos.length} /></div>
        </Reveal>
        <Reveal delay={80} className="card">
          <div className="muted">Números en juego</div>
          <div className="big-number"><CountUp value={numerosEnJuego} /></div>
        </Reveal>
        <Reveal delay={160} className="card">
          <div className="muted">Ganadores publicados</div>
          <div className="big-number"><CountUp value={finalizados.length} /></div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="section-head">
          <div>
            <div className="eyebrow">Edición actual</div>
            <h2>Sorteos activos</h2>
          </div>
          <Link to="/sorteos" className="btn">Ver todos <ArrowRight size={16} /></Link>
        </Reveal>

        {activos.length === 0 ? (
          <div className="card empty">Pronto publicaremos nuevos sorteos. ¡Vuelve pronto!</div>
        ) : (
          <div className="grid-cards">
            {activos.slice(0, 3).map((s, i) => (
              <Reveal key={s.id} delay={i * 90}>
                <SorteoCard sorteo={s} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <Reveal className="section-head">
          <div>
            <div className="eyebrow">Así de simple</div>
            <h2>Cómo participar</h2>
          </div>
        </Reveal>
        <div className="steps">
          {[
            { icon: MousePointerClick, t: "Elige tu sorteo", d: "Mira los premios activos y el precio por número." },
            { icon: Ticket, t: "Te damos un número", d: "Al azar y reservado 60 minutos mientras pagas." },
            { icon: Wallet, t: "Paga y confirma", d: "Yape, Plin o QR. Reporta tu código y listo." },
            { icon: Trophy, t: "Espera el sorteo", d: "Si tu número sale, te avisamos por correo." },
          ].map(({ icon: Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 90}>
              <div className="card step tilt">
                <span className="step-num">{i + 1}</span>
                <Icon size={22} color="#22d3ee" style={{ display: "block", marginBottom: 10 }} />
                <h3 style={{ fontSize: 18, marginBottom: 6 }}>{t}</h3>
                <p>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal className="cta-band-wrap">
        <div className="cta-band">
          <div>
            <h2>¿Listo para tu suerte?</h2>
            <p>Crea tu cuenta en 30 segundos y participa hoy mismo.</p>
          </div>
          <Link to="/registro" className="btn" style={{ background: "#fff", color: "#1b1040", border: "none" }}>
            Crear cuenta gratis <ArrowRight size={16} />
          </Link>
        </div>
      </Reveal>

      <footer className="footer">© {new Date().getFullYear()} Lecherazos · Sorteos con Yape, Plin y WhatsApp</footer>
    </div>
  );
}

export default Landing;
