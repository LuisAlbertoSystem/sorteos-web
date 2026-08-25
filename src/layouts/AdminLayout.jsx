import { NavLink, useNavigate } from "react-router-dom";
import { Ticket, LayoutGrid, Users, LogOut } from "lucide-react";

function AdminLayout({ children, title, eyebrow }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("rol");
    navigate("/login");
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <Ticket size={20} />
          Lecherazos<span className="accent">.</span>
        </div>

        <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}>
          <LayoutGrid size={17} /> Sorteos
        </NavLink>
        <NavLink to="/admin/usuarios" className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}>
          <Users size={17} /> Usuarios
        </NavLink>

        <div className="admin-sidebar__footer">
          <button
            onClick={handleLogout}
            className="admin-nav-link"
            style={{ width: "100%", background: "none", border: "none", cursor: "pointer" }}
          >
            <LogOut size={17} /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            {eyebrow && <div className="admin-topbar__eyebrow">{eyebrow}</div>}
            <h1>{title}</h1>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;