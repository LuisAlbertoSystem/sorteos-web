import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { LogOut, LayoutDashboard } from "lucide-react";
import Armadillo from "./Armadillo";
import { estaLogueado, esAdmin, cerrarSesion, getCorreo } from "../lib/sesion";

function Navbar() {
  const navigate = useNavigate();
  useLocation(); // vuelve a renderizar al cambiar de página (refleja el estado de sesión)
  const logueado = estaLogueado();

  const salir = () => {
    cerrarSesion();
    navigate("/");
  };

  const link = ({ isActive }) => `nav-link${isActive ? " active" : ""}`;

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-mark"><Armadillo size={38} /></span>
        <span className="gradient-text">Lecherazos</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/sorteos" className={link}>Sorteos</NavLink>
        {logueado && <NavLink to="/mis-boletos" className={link}>Mis números</NavLink>}
        {logueado && <NavLink to="/cuenta" className={link}>Mi cuenta</NavLink>}
        {esAdmin() && (
          <NavLink to="/admin" className={link}>
            <LayoutDashboard size={15} style={{ verticalAlign: -3, marginRight: 4 }} />
            Panel
          </NavLink>
        )}
        {logueado ? (
          <button className="btn btn-sm" onClick={salir} title={getCorreo() || ""}>
            <LogOut size={15} /> Salir
          </button>
        ) : (
          <>
            <NavLink to="/login" className={link}>Ingresar</NavLink>
            <Link to="/registro" className="btn btn-primary btn-sm">Crear cuenta</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
