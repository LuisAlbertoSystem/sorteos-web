import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import Acceso from "../components/Acceso";
import { Aviso } from "../components/ui";
import { mensajeError, soloDigitos } from "../lib/format";

function Recuperar() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nueva, setNueva] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = (fn) => async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try { await fn(); } catch (err) { setError(mensajeError(err)); } finally { setEnviando(false); }
  };

  const pedir = enviar(async () => {
    await api.post("/solicitar-recuperacion", { correo: correo.trim() });
    setPaso(2);
  });

  const cambiar = enviar(async () => {
    await api.post("/confirmar-recuperacion", { correo: correo.trim(), codigo, nuevaPassword: nueva });
    navigate("/entrar?recuperada=1", { replace: true });
  });

  return (
    <Acceso titulo="Recupera tu acceso." texto="Te enviamos un código de 6 dígitos a tu correo. Vence en 15 minutos.">
      <div className="pila-g">
        <div><span className="etq">Paso {paso} de 2</span><h1 style={{ fontSize: 30, marginTop: 8 }}>{paso === 1 ? "¿Cuál es tu correo?" : "Revisa tu correo"}</h1></div>
        {paso === 1 ? (
          <form className="formulario" onSubmit={pedir}>
            <div className="campo">
              <label htmlFor="correo">Correo de tu cuenta</label>
              <input id="correo" className="entrada" type="email" autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required autoFocus />
            </div>
            {error && <Aviso tipo="error">{error}</Aviso>}
            <button className="btn btn-senal btn-grande" disabled={enviando}>{enviando ? "Enviando…" : "Enviarme el código"}</button>
          </form>
        ) : (
          <form className="formulario" onSubmit={cambiar}>
            <Aviso>Si <strong>{correo}</strong> tiene cuenta, ya te llegó un código. Mira también en «spam».</Aviso>
            <div className="campo">
              <label htmlFor="codigo">Código</label>
              <input id="codigo" className="entrada entrada-codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={codigo} onChange={(e) => setCodigo(soloDigitos(e.target.value))} required autoFocus />
            </div>
            <div className="campo">
              <label htmlFor="nueva">Nueva contraseña</label>
              <input id="nueva" className="entrada" type="password" autoComplete="new-password" minLength={6} value={nueva} onChange={(e) => setNueva(e.target.value)} required />
            </div>
            {error && <Aviso tipo="error">{error}</Aviso>}
            <button className="btn btn-senal btn-grande" disabled={enviando || codigo.length !== 6}>{enviando ? "Guardando…" : "Cambiar contraseña"}</button>
            <button type="button" className="btn btn-fantasma" onClick={() => setPaso(1)}>Usar otro correo</button>
          </form>
        )}
        <Link to="/entrar" className="tenue" style={{ fontSize: 14 }}>Volver a entrar</Link>
      </div>
    </Acceso>
  );
}

export default Recuperar;
