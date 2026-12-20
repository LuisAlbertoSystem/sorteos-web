import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Mail, ArrowLeft } from "lucide-react";
import api from "../api/axios";
import { mensajeError, soloDigitos } from "../lib/format";
import Armadillo from "../components/Armadillo";
import AuthVisual from "../components/AuthVisual";

function Recuperar() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nueva, setNueva] = useState("");
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [enviando, setEnviando] = useState(false);

  const pedirCodigo = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setMensaje({ tipo: "", texto: "" });
    try {
      await api.post("/solicitar-recuperacion", { correo });
      setPaso(2);
      setMensaje({ tipo: "ok", texto: "Si el correo está registrado, te enviamos un código de 6 dígitos." });
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo enviar el código") });
    } finally {
      setEnviando(false);
    }
  };

  const cambiar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setMensaje({ tipo: "", texto: "" });
    try {
      await api.post("/confirmar-recuperacion", { correo, codigo, nuevaPassword: nueva });
      navigate("/login", { state: { registrado: true } });
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo cambiar la contraseña") });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthVisual
        titulo={<>Recupera tu acceso en <span className="gradient-text">dos pasos</span>.</>}
        texto="Te enviamos un código al correo. Con él creas una contraseña nueva."
      />
      <div className="auth-form">
        <div className="card auth-card rise">
          <div className="brand" style={{ marginBottom: 18 }}>
            <span className="brand-mark"><Armadillo size={38} /></span>
            <span className="gradient-text">Lecherazos</span>
          </div>
          <h2>{paso === 1 ? "Olvidé mi contraseña" : "Escribe tu código"}</h2>
          <p style={{ marginBottom: 22 }}>
            {paso === 1 ? "Ingresa el correo de tu cuenta." : `Revisa ${correo} (también la carpeta de spam).`}
          </p>

          {mensaje.texto && <div className={`msg ${mensaje.tipo === "ok" ? "msg-ok" : "msg-error"}`}>{mensaje.texto}</div>}

          {paso === 1 ? (
            <form onSubmit={pedirCodigo}>
              <div className="field">
                <label htmlFor="correo"><Mail size={14} style={{ verticalAlign: -2 }} /> Correo</label>
                <input id="correo" className="input" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={enviando}>
                {enviando ? "Enviando…" : "Enviar código"}
              </button>
            </form>
          ) : (
            <form onSubmit={cambiar}>
              <div className="field">
                <label htmlFor="codigo"><KeyRound size={14} style={{ verticalAlign: -2 }} /> Código (6 dígitos)</label>
                <input id="codigo" className="input input-otp" inputMode="numeric" maxLength={6} value={codigo} onChange={(e) => setCodigo(soloDigitos(e.target.value))} required />
              </div>
              <div className="field">
                <label htmlFor="nueva">Nueva contraseña (mínimo 6 caracteres)</label>
                <input id="nueva" className="input" type="password" minLength={6} value={nueva} onChange={(e) => setNueva(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={enviando || codigo.length !== 6}>
                {enviando ? "Guardando…" : "Cambiar contraseña"}
              </button>
              <button type="button" className="btn btn-link" style={{ marginTop: 14 }} onClick={() => setPaso(1)}>
                <ArrowLeft size={14} /> Usar otro correo
              </button>
            </form>
          )}

          <p style={{ fontSize: 14, marginTop: 22, textAlign: "center" }}>
            <Link to="/login" style={{ color: "var(--cyan)", fontWeight: 600 }}>Volver a ingresar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Recuperar;
