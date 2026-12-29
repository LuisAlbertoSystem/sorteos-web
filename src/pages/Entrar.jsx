import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import Acceso from "../components/Acceso";
import { Aviso } from "../components/ui";
import { guardarSesion } from "../lib/sesion";
import { mensajeError, destinoSeguro } from "../lib/format";

function Entrar() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const volver = destinoSeguro(params.get("volver"));
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const entrar = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      const { data } = await api.post("/login", { correo: correo.trim(), password });
      guardarSesion(data);
      navigate(data.rol === "ADMIN" && volver === "/" ? "/admin" : volver, { replace: true });
    } catch (err) {
      setError(mensajeError(err, "Correo o contraseña incorrectos"));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Acceso titulo="Tus números te esperan." texto="Entra para apartar números, pagar con Yape o Plin y seguir tus sorteos.">
      <div className="pila-g">
        <div><span className="etq">Entrar</span><h1 style={{ fontSize: 30, marginTop: 8 }}>Hola de nuevo</h1></div>
        {params.get("vencida") && <Aviso tipo="ambar">Tu sesión venció. Vuelve a entrar.</Aviso>}
        {params.get("recuperada") && <Aviso tipo="ok">Listo, ya puedes entrar con tu nueva contraseña.</Aviso>}
        <form className="formulario" onSubmit={entrar}>
          <div className="campo">
            <label htmlFor="correo">Correo</label>
            <input id="correo" className="entrada" type="email" autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required autoFocus />
          </div>
          <div className="campo">
            <label htmlFor="clave">Contraseña</label>
            <input id="clave" className="entrada" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <Aviso tipo="error">{error}</Aviso>}
          <button className="btn btn-senal btn-grande" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
        </form>
        <div className="fila-sep" style={{ fontSize: 14 }}>
          <Link to="/recuperar" className="tenue">Olvidé mi contraseña</Link>
          <Link to={`/registro?volver=${encodeURIComponent(volver)}`}>Crear cuenta</Link>
        </div>
      </div>
    </Acceso>
  );
}

export default Entrar;
