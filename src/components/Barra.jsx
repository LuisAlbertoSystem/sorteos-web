import { Link, NavLink, useNavigate } from "react-router-dom";
import { Sparkles, Ticket, UserRound, LayoutDashboard, LogOut } from "lucide-react";
import Marca from "./Marca";
import { cerrarSesion } from "../lib/sesion";
import { useSesion } from "../lib/hooks";

/** Arriba: marca y tres destinos. En el celular, los destinos bajan a una barra al alcance del pulgar. */
function Barra() {
  const navigate = useNavigate();
  const { logueado, admin } = useSesion();
  const a = ({ isActive }) => `nav-a${isActive ? " active" : ""}`;

  const salir = () => {
    cerrarSesion();
    navigate("/");
  };

  return (
    <>
      <header className="barra">
        <div className="marco">
          <Link to="/" className="marca" aria-label="Lecherazos, inicio">
            <Marca />
            <span className="iris-txt">Lecherazos</span>
          </Link>
          <nav className="nav" aria-label="Principal">
            <NavLink to="/" end className={a}>Sorteos</NavLink>
            <NavLink to="/ganadores" className={a}>Ganadores</NavLink>
            {logueado && <NavLink to="/mis-numeros" className={a}>Mis números</NavLink>}
            {logueado && <NavLink to="/cuenta" className={a}>Cuenta</NavLink>}
            {admin && (
              <Link to="/admin" className="btn btn-chico" title="Panel de administración">
                <LayoutDashboard size={15} /> Panel
              </Link>
            )}
            {logueado ? (
              <button className="btn btn-chico btn-fantasma solo-escritorio" onClick={salir} aria-label="Cerrar sesión">
                <LogOut size={15} />
              </button>
            ) : (
              <Link to="/entrar" className="btn btn-chico btn-senal">Ingresar</Link>
            )}
          </nav>
        </div>
      </header>

      <nav className="tabbar" aria-label="Accesos rápidos">
        <NavLink to="/" end><Sparkles size={20} />Sorteos</NavLink>
        <NavLink to={logueado ? "/mis-numeros" : "/entrar?volver=/mis-numeros"}><Ticket size={20} />Mis números</NavLink>
        <NavLink to={logueado ? "/cuenta" : "/entrar"}><UserRound size={20} />{logueado ? "Cuenta" : "Ingresar"}</NavLink>
      </nav>
    </>
  );
}

export function Pie() {
  return (
    <footer className="pie">
      <div className="marco fila-sep">
        <span className="fila" style={{ gap: 8 }}><Marca tam={20} caja={false} /> Lecherazos · Solo para mayores de 18 años</span>
        <span className="fila" style={{ gap: 18 }}>
          <Link to="/bases">Bases</Link>
          <Link to="/privacidad">Privacidad</Link>
          <Link to="/como-funciona">Cómo se elige al ganador</Link>
        </span>
      </div>
    </footer>
  );
}

export default Barra;
