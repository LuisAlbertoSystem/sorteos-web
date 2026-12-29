import { useEffect, useMemo, useState } from "react";
import { Search, MessageCircle } from "lucide-react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Aviso, Esqueleto } from "../../components/ui";
import { linkWhatsapp } from "../../lib/format";

function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/usuarios").then((r) => setUsuarios(r.data)).catch(() => setError("No se pudieron cargar las personas"));
  }, []);

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (usuarios || []).filter((u) => !t || [u.nombre, u.correo, u.telefono].some((x) => (x || "").toLowerCase().includes(t)));
  }, [usuarios, q]);

  return (
    <AdminLayout etq="Comunidad" titulo="Personas" acciones={usuarios && <span className="etq">{usuarios.length} cuentas</span>}>
      <div className="pila-g">
        <div className="fila" style={{ maxWidth: 420 }}>
          <Search size={16} className="tenue" />
          <input className="entrada" placeholder="Buscar por nombre, correo o celular" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {error && <Aviso tipo="error">{error}</Aviso>}
        {!usuarios && !error && <Esqueleto alto={200} />}
        {usuarios && (
          <div className="panel tabla-caja">
            <table className="tabla">
              <thead><tr><th>Nombre</th><th>Correo</th><th>Celular</th><th>Rol</th></tr></thead>
              <tbody>
                {lista.map((u) => {
                  const wsp = linkWhatsapp(u.telefono && (u.telefono.length === 9 ? `51${u.telefono}` : u.telefono), `Hola ${u.nombre}`);
                  return (
                    <tr key={u.id}>
                      <td>{u.nombre}</td>
                      <td className="suave">{u.correo}</td>
                      <td className="mono suave">{u.telefono ? (wsp ? <a href={wsp} target="_blank" rel="noreferrer"><MessageCircle size={13} style={{ verticalAlign: -2 }} /> {u.telefono}</a> : u.telefono) : "—"}</td>
                      <td><span className={`estado ${u.rol === "ADMIN" ? "estado-activo" : ""}`}>{u.rol === "ADMIN" ? "Admin" : "Cliente"}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {lista.length === 0 && <div className="vacio">Nadie coincide con «{q}».</div>}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminUsuarios;
