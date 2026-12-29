import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import api from "../api/axios";
import { Aviso, Esqueleto } from "../components/ui";
import { cerrarSesion } from "../lib/sesion";
import { mensajeError, soloDigitos } from "../lib/format";

function Cuenta() {
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState(null);
  const [msgPerfil, setMsgPerfil] = useState(null);
  const [clave, setClave] = useState({ actual: "", nueva: "" });
  const [msgClave, setMsgClave] = useState(null);

  useEffect(() => {
    api.get("/cuenta").then((r) => setPerfil({ ...r.data, telefono: r.data.telefono || "" })).catch(() => setPerfil({}));
  }, []);

  const guardarPerfil = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put("/cuenta", { nombre: perfil.nombre, telefono: soloDigitos(perfil.telefono) || null });
      localStorage.setItem("nombre", data.nombre);
      setMsgPerfil({ tipo: "ok", texto: "Datos guardados" });
    } catch (err) {
      setMsgPerfil({ tipo: "error", texto: mensajeError(err) });
    }
  };

  const cambiarClave = async (e) => {
    e.preventDefault();
    try {
      await api.put("/cuenta/password", { passwordActual: clave.actual, passwordNueva: clave.nueva });
      // Cambiar la contraseña cierra todas las sesiones, también esta: volvemos a entrar
      cerrarSesion();
      navigate("/entrar?recuperada=1", { replace: true });
    } catch (err) {
      setMsgClave({ tipo: "error", texto: mensajeError(err) });
    }
  };

  const salir = () => { cerrarSesion(); navigate("/"); };

  return (
    <main className="marco pagina" style={{ maxWidth: 640 }}>
      <div className="cabeza">
        <div><span className="etq">Cuenta</span><h1 style={{ fontSize: 34 }}>{perfil?.nombre || "Mi cuenta"}</h1><p>{perfil?.correo}</p></div>
        <button className="btn" onClick={salir}><LogOut size={15} /> Salir</button>
      </div>

      <div className="pila-g">
        <form className="panel panel-p formulario" onSubmit={guardarPerfil}>
          <span className="etq">Tus datos</span>
          {!perfil ? <Esqueleto alto={110} /> : (
            <div className="dos-campos">
              <div className="campo">
                <label htmlFor="nombre">Nombre</label>
                <input id="nombre" className="entrada" value={perfil.nombre || ""} onChange={(e) => setPerfil({ ...perfil, nombre: e.target.value })} required />
              </div>
              <div className="campo">
                <label htmlFor="tel">Celular</label>
                <input id="tel" className="entrada" inputMode="tel" value={perfil.telefono} onChange={(e) => setPerfil({ ...perfil, telefono: e.target.value })} />
              </div>
            </div>
          )}
          {msgPerfil && <Aviso tipo={msgPerfil.tipo}>{msgPerfil.texto}</Aviso>}
          <button className="btn" style={{ alignSelf: "flex-start" }}>Guardar</button>
        </form>

        <form className="panel panel-p formulario" onSubmit={cambiarClave}>
          <span className="etq">Contraseña</span>
          <div className="dos-campos">
            <div className="campo">
              <label htmlFor="actual">Actual</label>
              <input id="actual" type="password" className="entrada" autoComplete="current-password" value={clave.actual} onChange={(e) => setClave({ ...clave, actual: e.target.value })} required />
            </div>
            <div className="campo">
              <label htmlFor="nueva">Nueva</label>
              <input id="nueva" type="password" className="entrada" autoComplete="new-password" minLength={6} value={clave.nueva} onChange={(e) => setClave({ ...clave, nueva: e.target.value })} required />
            </div>
          </div>
          <span className="ayuda tenue" style={{ fontSize: 12 }}>Al cambiarla se cierran tus sesiones en todos los equipos.</span>
          {msgClave && <Aviso tipo={msgClave.tipo}>{msgClave.texto}</Aviso>}
          <button className="btn" style={{ alignSelf: "flex-start" }}>Cambiar contraseña</button>
        </form>
      </div>
    </main>
  );
}

export default Cuenta;
