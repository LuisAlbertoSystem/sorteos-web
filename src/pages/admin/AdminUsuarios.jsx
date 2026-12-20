import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Reveal } from "../../components/ui";
import { mensajeError } from "../../lib/format";

function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/usuarios")
      .then((r) => setUsuarios(r.data))
      .catch((err) => setError(mensajeError(err, "No se pudieron cargar los usuarios")));
  }, []);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return usuarios.filter((u) => `${u.nombre} ${u.correo}`.toLowerCase().includes(q));
  }, [usuarios, busqueda]);

  return (
    <AdminLayout
      eyebrow="Personas"
      title="Usuarios"
      acciones={
        <div className="card" style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 999 }}>
          <Search size={16} color="#7f7ca8" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o correo"
            style={{ background: "none", border: "none", outline: "none", color: "inherit", font: "inherit", width: 240 }}
          />
        </div>
      }
    >
      {error && <div className="msg msg-error">{error}</div>}
      <Reveal className="card panel">
        <p className="muted" style={{ marginBottom: 12 }}>{usuarios.length} cuentas registradas</p>
        {visibles.length === 0 ? (
          <div className="empty">No hay usuarios que coincidan.</div>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th></tr></thead>
              <tbody>
                {visibles.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.nombre}</strong></td>
                    <td className="muted">{u.correo}</td>
                    <td><span className={`badge ${u.rol === "ADMIN" ? "badge-activo" : "badge-disponible"}`}>{u.rol}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Reveal>
    </AdminLayout>
  );
}

export default AdminUsuarios;
