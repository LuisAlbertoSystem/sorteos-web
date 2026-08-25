import { useState } from "react";
import api from "../api/axios";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await api.post("/login", { correo, password });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("rol", response.data.rol);
      navigate("/sorteos");
    } catch (err) {
      setError("Correo o contraseña incorrectos");
    }
  };

  return (
    <div className="lux-login-shell">
      <div className="lux-login-panel">
        <div className="lux-eyebrow">Lecherazos · Sorteos</div>
        <p className="lux-login-statement">
          Cada número es una oportunidad de cambiar tu suerte.
        </p>
        <div className="lux-login-panel__rule" />
      </div>

      <div className="lux-form-panel">
        <div className="lux-form-card">
          <h2>Iniciar sesión</h2>
          {error && <p className="lux-error">{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="lux-field">
              <label>Correo</label>
              <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
            </div>
            <div className="lux-field">
              <label>Contraseña</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="lux-btn-outline">Ingresar</button>
          </form>
          <p style={{ fontSize: 13, color: "var(--lux-ink-soft)", marginTop: 20 }}>
            ¿No tienes cuenta? <Link to="/registro" style={{ color: "var(--lux-ink)" }}>Regístrate</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;