import { useEffect, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Pencil, Trash2, ImagePlus, Trophy } from "lucide-react";

function FinalizarSorteo({ sorteo, onFinalizado }) {
  const [numero, setNumero] = useState("");
  const [mensaje, setMensaje] = useState("");

  const handleFinalizar = async (e) => {
    e.preventDefault();
    setMensaje("");
    try {
      await api.post(`/sorteos/${sorteo.id}/finalizar`, { numeroGanador: Number(numero) });
      setNumero("");
      onFinalizado();
    } catch (err) {
      setMensaje(err.response?.data?.mensaje || "Error al finalizar");
    }
  };

  if (sorteo.estado === "FINALIZADO") {
    return (
      <div className="ticket-chip" style={{ borderStyle: "solid", borderColor: "var(--color-success)", color: "var(--color-success)" }}>
        <Trophy size={14} /> {sorteo.ganadorNombre}
      </div>
    );
  }

  return (
    <form onSubmit={handleFinalizar} style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input
        type="number"
        placeholder="N° tómbola"
        value={numero}
        onChange={(e) => setNumero(e.target.value)}
        className="input"
        style={{ width: 100 }}
        required
      />
      <button type="submit" className="btn btn-primary">Finalizar</button>
      {mensaje && <span style={{ fontSize: 12, color: "var(--color-danger)" }}>{mensaje}</span>}
    </form>
  );
}

function SubirImagen({ sorteo, onSubido }) {
  const [subiendo, setSubiendo] = useState(false);

  const handleChange = async (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    setSubiendo(true);
    const formData = new FormData();
    formData.append("archivo", archivo);
    try {
      await api.post(`/sorteos/${sorteo.id}/imagen`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      onSubido();
    } catch {
      // silencioso, se puede reintentar
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <label className="btn btn-ghost" style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
      <ImagePlus size={14} />
      {subiendo ? "Subiendo..." : "Imagen"}
      <input type="file" accept="image/*" onChange={handleChange} style={{ display: "none" }} />
    </label>
  );
}

function AdminSorteos() {
  const [sorteos, setSorteos] = useState([]);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({ titulo: "", descripcion: "", totalNumeros: "", precioPorNumero: "" });
  const [mensaje, setMensaje] = useState("");

  const cargarSorteos = () => {
    api.get("/sorteos").then((res) => setSorteos(res.data)).catch(() => setMensaje("Error al cargar sorteos"));
  };

  useEffect(() => { cargarSorteos(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    try {
      if (editando) {
        await api.put(`/sorteos/${editando.id}`, form);
      } else {
        await api.post("/sorteos", form);
      }
      setForm({ titulo: "", descripcion: "", totalNumeros: "", precioPorNumero: "" });
      setEditando(null);
      cargarSorteos();
    } catch {
      setMensaje("Error al guardar. Revisa los campos.");
    }
  };

  const handleEditar = (sorteo) => {
    setEditando(sorteo);
    setForm({
      titulo: sorteo.titulo,
      descripcion: sorteo.descripcion || "",
      totalNumeros: sorteo.totalNumeros,
      precioPorNumero: sorteo.precioPorNumero
    });
  };

  const handleEliminar = async (id) => {
    if (!confirm("¿Eliminar este sorteo?")) return;
    await api.delete(`/sorteos/${id}`);
    cargarSorteos();
  };

  const badgeClass = { ACTIVO: "badge-active", FINALIZADO: "badge-finished", CANCELADO: "badge-cancelled" };

  return (
    <AdminLayout eyebrow="Panel administrativo" title="Sorteos">
      <div className="card" style={{ padding: 24, marginBottom: 32 }}>
        <h3 style={{ marginBottom: 16, fontSize: 16 }}>
          {editando ? `Editando: ${editando.titulo}` : "Crear nuevo sorteo"}
        </h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <input name="titulo" placeholder="Título" value={form.titulo} onChange={handleChange} required className="input" />
          <input name="descripcion" placeholder="Descripción" value={form.descripcion} onChange={handleChange} className="input" />
          <input name="totalNumeros" type="number" placeholder="Total de números" value={form.totalNumeros} onChange={handleChange} required className="input" />
          <input name="precioPorNumero" type="number" step="0.01" placeholder="Precio por número" value={form.precioPorNumero} onChange={handleChange} required className="input" />
        </form>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <button onClick={handleSubmit} className="btn btn-primary">
            {editando ? "Guardar cambios" : "Crear sorteo"}
          </button>
          {editando && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => { setEditando(null); setForm({ titulo: "", descripcion: "", totalNumeros: "", precioPorNumero: "" }); }}
            >
              Cancelar
            </button>
          )}
        </div>
        {mensaje && <p style={{ color: "var(--color-danger)", fontSize: 13, marginTop: 10 }}>{mensaje}</p>}
      </div>

      <div className="sorteos-grid">
        {sorteos.map((s) => (
          <div key={s.id} className="card sorteo-card">
            <div
              className="sorteo-card__media"
              style={s.imagenUrl ? { backgroundImage: `url(http://localhost:8080${s.imagenUrl})` } : {}}
            >
              {!s.imagenUrl && "Sin imagen"}
            </div>
            <div className="sorteo-card__body">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <h3 style={{ fontSize: 16 }}>{s.titulo}</h3>
                <span className={`badge ${badgeClass[s.estado]}`}>{s.estado}</span>
              </div>
              <div className="sorteo-card__meta">
                <span>{s.totalNumeros} números</span>
                <span>·</span>
                <span>S/ {s.precioPorNumero}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => handleEditar(s)} className="btn btn-ghost" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <Pencil size={13} /> Editar
                </button>
                <button onClick={() => handleEliminar(s.id)} className="btn btn-danger-ghost" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <Trash2 size={13} /> Eliminar
                </button>
              </div>
            </div>
            <div className="sorteo-card__footer">
              <SubirImagen sorteo={s} onSubido={cargarSorteos} />
              <FinalizarSorteo sorteo={s} onFinalizado={cargarSorteos} />
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export default AdminSorteos;