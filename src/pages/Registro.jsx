import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import Acceso from "../components/Acceso";
import { Aviso } from "../components/ui";
import { guardarSesion } from "../lib/sesion";
import { mensajeError, camposError, soloDigitos, destinoSeguro } from "../lib/format";

function Registro() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const volver = destinoSeguro(params.get("volver"));
  const [f, setF] = useState({ nombre: "", correo: "", telefono: "", password: "", aceptaTerminos: false });
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [enviando, setEnviando] = useState(false);
  const cambiar = (e) => setF({ ...f, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const crear = async (e) => {
    e.preventDefault();
    setError("");
    setCampos({});
    setEnviando(true);
    try {
      await api.post("/usuarios", { ...f, correo: f.correo.trim(), telefono: soloDigitos(f.telefono) || null });
      // Entramos directo: nadie quiere escribir su contraseña dos veces seguidas
      const { data } = await api.post("/login", { correo: f.correo.trim(), password: f.password });
      guardarSesion(data);
      navigate(volver, { replace: true });
    } catch (err) {
      setError(mensajeError(err, "No se pudo crear la cuenta"));
      setCampos(camposError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Acceso titulo="Una cuenta, todos tus números." texto="Te avisamos por correo cuando confirmemos tu pago y si tu número sale ganador.">
      <div className="pila-g">
        <div><span className="etq">Crear cuenta</span><h1 style={{ fontSize: 30, marginTop: 8 }}>Empecemos</h1></div>
        <form className="formulario" onSubmit={crear}>
          <div className="campo">
            <label htmlFor="nombre">Nombre y apellido</label>
            <input id="nombre" name="nombre" className="entrada" autoComplete="name" value={f.nombre} onChange={cambiar} required autoFocus />
            {campos.nombre && <span className="ayuda" style={{ color: "var(--rojo)" }}>{campos.nombre}</span>}
          </div>
          <div className="campo">
            <label htmlFor="correo">Correo</label>
            <input id="correo" name="correo" className="entrada" type="email" autoComplete="email" value={f.correo} onChange={cambiar} required />
            {campos.correo && <span className="ayuda" style={{ color: "var(--rojo)" }}>{campos.correo}</span>}
          </div>
          <div className="campo">
            <label htmlFor="telefono">Celular (opcional)</label>
            <input id="telefono" name="telefono" className="entrada" inputMode="tel" autoComplete="tel" placeholder="999 999 999" value={f.telefono} onChange={cambiar} />
            <span className="ayuda">Para escribirte por WhatsApp si hay algo con tu pago o tu premio.</span>
          </div>
          <div className="campo">
            <label htmlFor="clave">Contraseña</label>
            <input id="clave" name="password" className="entrada" type="password" autoComplete="new-password" minLength={6} value={f.password} onChange={cambiar} required />
            <span className="ayuda">Mínimo 6 caracteres.</span>
          </div>
          <label className="marcar">
            <input type="checkbox" name="aceptaTerminos" checked={f.aceptaTerminos} onChange={cambiar} required />
            <span>Soy mayor de 18 años y acepto las <Link to="/bases" target="_blank">bases</Link> y la <Link to="/privacidad" target="_blank">política de privacidad</Link>.</span>
          </label>
          {error && <Aviso tipo="error">{error}</Aviso>}
          <button className="btn btn-senal btn-grande" disabled={enviando || !f.aceptaTerminos}>{enviando ? "Creando…" : "Crear cuenta"}</button>
        </form>
        <p style={{ fontSize: 14 }}>¿Ya tienes cuenta? <Link to={`/entrar?volver=${encodeURIComponent(volver)}`}>Entra</Link></p>
      </div>
    </Acceso>
  );
}

export default Registro;
