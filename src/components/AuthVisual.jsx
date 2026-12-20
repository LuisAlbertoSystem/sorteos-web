import { Ticket } from "lucide-react";
import { Reveal } from "./ui";

/** Panel animado de la izquierda en login y registro. */
function AuthVisual({ titulo, texto }) {
  return (
    <div className="auth-visual">
      <div className="tombola-stage" style={{ width: "min(360px, 80vw)", position: "absolute", opacity: 0.55, top: "auto", inset: 0, margin: "auto", height: 360 }} aria-hidden="true">
        <div className="tombola" />
      </div>
      <Reveal className="rise" style={{ position: "relative", zIndex: 1 }}>
        <span className="pill"><Ticket size={14} /> Lecherazos · Sorteos</span>
        <h2>{titulo}</h2>
        <p style={{ marginTop: 14, maxWidth: 440, fontSize: 16 }}>{texto}</p>
      </Reveal>
    </div>
  );
}

export default AuthVisual;
