import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

function Registro() {
  const [form, setForm] = useState({ nombre: "", correo: "", telefono: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/usuarios", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.mensaje || "No se pudo crear la cuenta. Revisa los datos.");
    }
  };

  return (
    <div className="lux-login-shell">
      <div className="lux-login-panel">
        <div className="lux-eyebrow">Lecherazos · Sorteos</div>
        <p className="lux-login-statement">
          Regístrate y participa en el próximo sorteo.
        </p>
        <div className="lux-login-panel__rule" />
      </div>

      <div className="lux-form-panel">
        <div className="lux-form-card">
          <h2>Crear cuenta</h2>
          {error && <p className="lux-error">{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="lux-field">
              <label>Nombre completo</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} required />
            </div>
            <div className="lux-field">
              <label>Correo</label>
              <input type="email" name="correo" value={form.correo} onChange={handleChange} required />
            </div>
            <div className="lux-field">
              <label>Celular (opcional)</label>
              <input
                type="tel"
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
                placeholder="Para avisarte si ganas"
              />
            </div>
            <div className="lux-field">
              <label>Contraseña</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            <button type="submit" className="lux-btn-outline">Crear cuenta</button>
          </form>
          <p style={{ fontSize: 13, color: "var(--lux-ink-soft)", marginTop: 20 }}>
            ¿Ya tienes cuenta? <Link to="/login" style={{ color: "var(--lux-ink)" }}>Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Registro;