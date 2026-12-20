import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { LayoutDashboard, Gift, Wallet, Users, Settings, LogOut, Home, HandCoins } from "lucide-react";
import Armadillo from "../components/Armadillo";
import { cerrarSesion, getCorreo } from "../lib/sesion";

const ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/sorteos", label: "Sorteos", icon: Gift },
  { to: "/admin/pagos", label: "Pagos", icon: Wallet, badgeKey: "pagos" },
  { to: "/admin/finanzas", label: "Finanzas", icon: HandCoins },
  { to: "/admin/usuarios", label: "Usuarios", icon: Users },
  { to: "/admin/configuracion", label: "Configuración", icon: Settings },
];

function AdminLayout({ children, eyebrow, title, acciones }) {
  const navigate = useNavigate();
  const [pendientes, setPendientes] = useState(0);

  useEffect(() => {
    const cargar = () =>
      api.get("/boletos/pendientes-confirmar").then((r) => setPendientes(r.data.length)).catch(() => {});
    cargar();
    const id = setInterval(cargar, 30000);
    return () => clearInterval(id);
  }, []);

  const salir = () => {
    cerrarSesion();
    navigate("/login");
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink to="/admin" className="brand">
          <span className="brand-mark"><Armadillo size={38} /></span>
          <span className="gradient-text">Lecherazos</span>
        </NavLink>

        {ITEMS.map(({ to, label, icon: Icon, end, badgeKey }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-nav${isActive ? " active" : ""}`}>
            <Icon size={18} />
            {label}
            {badgeKey === "pagos" && pendientes > 0 && <span className="count">{pendientes}</span>}
          </NavLink>
        ))}

        <div className="spacer" />
        <NavLink to="/" className="admin-nav"><Home size={18} /> Ver sitio público</NavLink>
        <button className="admin-nav" onClick={salir} title={getCorreo() || ""}>
          <LogOut size={18} /> Cerrar sesión
        </button>
      </aside>

      <main className="admin-main">
        <div className="admin-head">
          <div>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h1>{title}</h1>
          </div>
          {acciones}
        </div>
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;
