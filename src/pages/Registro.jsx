import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import Armadillo from "../components/Armadillo";
import api from "../api/axios";
import { mensajeError } from "../lib/format";
import AuthVisual from "../components/AuthVisual";

function Registro() {
  const [form, setForm] = useState({ nombre: "", correo: "", telefono: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await api.post("/usuarios", form);
      navigate("/login", { state: { registrado: true } });
    } catch (err) {
      setError(mensajeError(err, "No se pudo crear la cuenta. Revisa los datos."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthVisual
        titulo={<>Tu suerte empieza con un <span className="gradient-text">registro</span>.</>}
        texto="Crea tu cuenta, elige tu número y sigue el sorteo desde tu celular o computadora."
      />
      <div className="auth-form">
        <div className="card auth-card rise">
          <div className="brand" style={{ marginBottom: 18 }}>
            <span className="brand-mark"><Armadillo size={38} /></span>
            <span className="gradient-text">Lecherazos</span>
          </div>
          <h2>Crear cuenta</h2>
          <p style={{ marginBottom: 22 }}>Toma menos de un minuto.</p>

          {error && <div className="msg msg-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="nombre">Nombre completo</label>
              <input id="nombre" className="input" name="nombre" value={form.nombre} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="correo">Correo</label>
              <input id="correo" className="input" type="email" name="correo" value={form.correo} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="tel">Celular (opcional)</label>
              <input id="tel" className="input" type="tel" name="telefono" value={form.telefono} onChange={handleChange} placeholder="Para avisarte si ganas" />
            </div>
            <div className="field">
              <label htmlFor="pass">Contraseña (mínimo 6 caracteres)</label>
              <input id="pass" className="input" type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={enviando}>
              <UserPlus size={17} /> {enviando ? "Creando…" : "Crear cuenta"}
            </button>
          </form>

          <p style={{ fontSize: 14, marginTop: 22, textAlign: "center" }}>
            ¿Ya tienes cuenta? <Link to="/login" style={{ color: "var(--cyan)", fontWeight: 600 }}>Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Registro;
