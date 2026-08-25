import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const rol = localStorage.getItem("rol");
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("rol");
    navigate("/login");
  };

  return (
    <nav style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "12px 24px", background: "#1f3864", color: "white"
    }}>
      <div style={{ display: "flex", gap: 20 }}>
        <Link to="/sorteos" style={{ color: "white" }}>Sorteos</Link>
        {token && <Link to="/mis-boletos" style={{ color: "white" }}>Mis boletos</Link>}
        {rol === "ADMIN" && (
          <>
            <Link to="/admin" style={{ color: "white" }}>Panel Admin</Link>
            <Link to="/admin/usuarios" style={{ color: "white" }}>Usuarios</Link>
          </>
        )}
      </div>
      <div>
        {token ? (
          <button onClick={handleLogout} style={{ padding: "6px 12px" }}>
            Cerrar sesión
          </button>
        ) : (
          <Link to="/login" style={{ color: "white" }}>Iniciar sesión</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;