import { useEffect, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Radio, Ticket, Inbox, Users, Settings, HandCoins, LogOut, ArrowUpRight } from "lucide-react";
import api from "../api/axios";
import Marca from "../components/Marca";
import { cerrarSesion, getCorreo } from "../lib/sesion";
import { useSondeo } from "../lib/hooks";

const ITEMS = [
  { to: "/admin", label: "Resumen", icon: LayoutDashboard, end: true },
  { to: "/admin/en-vivo", label: "En vivo", icon: Radio },
  { to: "/admin/pagos", label: "Pagos", icon: Inbox, cuenta: true },
  { to: "/admin/sorteos", label: "Sorteos", icon: Ticket },
  { to: "/admin/finanzas", label: "Finanzas", icon: HandCoins },
  { to: "/admin/usuarios", label: "Usuarios", icon: Users },
  { to: "/admin/configuracion", label: "Configuración", icon: Settings },
];

function AdminLayout({ children, etq, titulo, acciones }) {
  const navigate = useNavigate();
  const [pendientes, setPendientes] = useState(0);
  const cargar = () => api.get("/boletos/pendientes-confirmar").then((r) => setPendientes(r.data.length)).catch(() => {});
  useEffect(() => { cargar(); }, []);
  useSondeo(cargar, 20000);

  const salir = () => { cerrarSesion(); navigate("/entrar"); };

  return (
    <div className="admin">
      <aside className="admin-riel">
        <Link to="/admin" className="marca"><Marca tam={26} /> <span className="iris-txt">Lecherazos</span></Link>
        {ITEMS.map(({ to, label, icon: Icono, end, cuenta }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `riel-a${isActive ? " active" : ""}`}>
            <Icono size={17} /> {label}
            {cuenta && pendientes > 0 && <span className="cuenta">{pendientes}</span>}
          </NavLink>
        ))}
        <div className="riel-pie" style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
          <Link to="/" className="riel-a"><ArrowUpRight size={17} /> Ver el sitio</Link>
          <button className="riel-a" onClick={salir} style={{ background: "none", border: 0, cursor: "pointer", textAlign: "left" }} title={getCorreo() || ""}>
            <LogOut size={17} /> Salir
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <div className="cabeza">
          <div>{etq && <span className="etq">{etq}</span>}<h1 style={{ fontSize: "clamp(24px,2.6vw,32px)" }}>{titulo}</h1></div>
          {acciones && <div className="fila" style={{ flexWrap: "wrap" }}>{acciones}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;
