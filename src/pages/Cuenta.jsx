import { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import api from "../api/axios";
import { getCorreo } from "../lib/sesion";
import { mensajeError } from "../lib/format";
import { Reveal } from "../components/ui";

function Cuenta() {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetir, setRepetir] = useState("");
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [enviando, setEnviando] = useState(false);

  const cambiar = async (e) => {
    e.preventDefault();
    if (nueva !== repetir) {
      setMensaje({ tipo: "error", texto: "Las contraseñas nuevas no coinciden" });
      return;
    }
    setEnviando(true);
    setMensaje({ tipo: "", texto: "" });
    try {
      await api.put("/cuenta/password", { passwordActual: actual, passwordNueva: nueva });
      setMensaje({ tipo: "ok", texto: "Contraseña actualizada" });
      setActual(""); setNueva(""); setRepetir("");
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo cambiar la contraseña") });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="section" style={{ paddingTop: 40, maxWidth: 620 }}>
      <Reveal>
        <div className="eyebrow">Tu cuenta</div>
        <h1 style={{ fontSize: 36, marginBottom: 6 }}>Mi cuenta</h1>
        <p style={{ marginBottom: 24 }}>Sesión iniciada como <strong style={{ color: "var(--ink)" }}>{getCorreo()}</strong></p>
      </Reveal>

      <Reveal delay={80} className="card card-pad">
        <h3 style={{ marginBottom: 16 }}><KeyRound size={18} style={{ verticalAlign: -3 }} /> Cambiar contraseña</h3>
        {mensaje.texto && <div className={`msg ${mensaje.tipo === "ok" ? "msg-ok" : "msg-error"}`}>{mensaje.texto}</div>}
        <form onSubmit={cambiar}>
          <div className="field"><label htmlFor="actual">Contraseña actual</label><input id="actual" className="input" type="password" value={actual} onChange={(e) => setActual(e.target.value)} required /></div>
          <div className="field"><label htmlFor="nueva">Nueva contraseña (mínimo 6)</label><input id="nueva" className="input" type="password" minLength={6} value={nueva} onChange={(e) => setNueva(e.target.value)} required /></div>
          <div className="field"><label htmlFor="repetir">Repite la nueva contraseña</label><input id="repetir" className="input" type="password" minLength={6} value={repetir} onChange={(e) => setRepetir(e.target.value)} required /></div>
          <button type="submit" className="btn btn-primary" disabled={enviando}><ShieldCheck size={16} /> {enviando ? "Guardando…" : "Actualizar contraseña"}</button>
        </form>
      </Reveal>
    </div>
  );
}

export default Cuenta;
