import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sparkles, LogIn } from "lucide-react";
import Armadillo from "../components/Armadillo";
import api from "../api/axios";
import { guardarSesion } from "../lib/sesion";
import { mensajeError } from "../lib/format";
import AuthVisual from "../components/AuthVisual";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      const { data } = await api.post("/login", { correo, password });
      guardarSesion({ token: data.token, rol: data.rol, correo: data.correo });
      const destino = location.state?.from || (data.rol === "ADMIN" ? "/admin" : "/sorteos");
      navigate(destino, { replace: true });
    } catch (err) {
      setError(mensajeError(err, "Correo o contraseña incorrectos"));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthVisual
        titulo={<>Cada número es una <span className="gradient-text">oportunidad</span>.</>}
        texto="Entra para ver tus números, pagar y seguir los sorteos en vivo."
      />
      <div className="auth-form">
        <div className="card auth-card rise">
          <div className="brand" style={{ marginBottom: 18 }}>
            <span className="brand-mark"><Armadillo size={38} /></span>
            <span className="gradient-text">Lecherazos</span>
          </div>
          <h2>Bienvenido de nuevo <Sparkles size={20} color="#ffb020" style={{ verticalAlign: -3 }} /></h2>
          <p style={{ marginBottom: 22 }}>Inicia sesión para participar.</p>

          {location.state?.registrado && <div className="msg msg-ok">Cuenta creada. Ya puedes ingresar.</div>}
          {error && <div className="msg msg-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="correo">Correo</label>
              <input id="correo" className="input" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="pass">Contraseña</label>
              <input id="pass" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <div style={{ textAlign: "right", marginBottom: 14 }}><Link to="/recuperar" style={{ color: "var(--cyan)", fontSize: 13 }}>¿Olvidaste tu contraseña?</Link></div>
            <button type="submit" className="btn btn-primary btn-block" disabled={enviando}>
              <LogIn size={17} /> {enviando ? "Ingresando…" : "Ingresar"}
            </button>
          </form>

          <p style={{ fontSize: 14, marginTop: 22, textAlign: "center" }}>
            ¿No tienes cuenta? <Link to="/registro" style={{ color: "var(--cyan)", fontWeight: 600 }}>Regístrate</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
