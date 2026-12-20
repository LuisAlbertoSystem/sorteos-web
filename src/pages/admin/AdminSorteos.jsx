import { useEffect, useState } from "react";
import { Pencil, Trash2, ImagePlus, Trophy, Plus, X } from "lucide-react";
import api, { archivoUrl } from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Badge, Reveal } from "../../components/ui";
import { monto, mensajeError } from "../../lib/format";

const VACIO = { titulo: "", descripcion: "", totalNumeros: "", precioPorNumero: "" };

function AdminSorteos() {
  const [sorteos, setSorteos] = useState([]);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [mostrarForm, setMostrarForm] = useState(false);

  const cargar = () =>
    api.get("/sorteos").then((r) => setSorteos(r.data)).catch(() => setMensaje({ tipo: "error", texto: "Error al cargar sorteos" }));

  useEffect(() => { cargar(); }, []);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const cerrarForm = () => {
    setEditando(null);
    setForm(VACIO);
    setMostrarForm(false);
  };

  const guardar = async (e) => {
    e.preventDefault();
    setMensaje({ tipo: "", texto: "" });
    try {
      if (editando) {
        await api.put(`/sorteos/${editando.id}`, form);
        setMensaje({ tipo: "ok", texto: "Sorteo actualizado" });
      } else {
        await api.post("/sorteos", form);
        setMensaje({ tipo: "ok", texto: "Sorteo creado. Sus números ya están listos." });
      }
      cerrarForm();
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "Error al guardar. Revisa los campos.") });
    }
  };

  const editar = (s) => {
    setEditando(s);
    setMostrarForm(true);
    setForm({
      titulo: s.titulo,
      descripcion: s.descripcion || "",
      totalNumeros: s.totalNumeros,
      precioPorNumero: s.precioPorNumero,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const eliminar = async (id) => {
    if (!confirm("¿Eliminar este sorteo? Solo se permite si no tiene números reservados o vendidos.")) return;
    try {
      await api.delete(`/sorteos/${id}`);
      setMensaje({ tipo: "ok", texto: "Sorteo eliminado" });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo eliminar") });
    }
  };

  const subirImagen = async (id, archivo) => {
    const datos = new FormData();
    datos.append("archivo", archivo);
    try {
      await api.post(`/sorteos/${id}/imagen`, datos);
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo subir la imagen") });
    }
  };

  const cancelar = async (id) => {
    if (!confirm("¿Cancelar este sorteo? Se liberan los números reservados y, si hay números pagados, se crean devoluciones pendientes en Finanzas.")) return;
    try {
      await api.post(`/sorteos/${id}/cancelar`);
      setMensaje({ tipo: "ok", texto: "Sorteo cancelado" });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "No se pudo cancelar") });
    }
  };

  const finalizar = async (id, numero) => {
    if (!confirm(`¿Finalizar el sorteo con el número ${numero}? Se notificará al ganador por correo.`)) return;
    try {
      await api.post(`/sorteos/${id}/finalizar`, { numeroGanador: Number(numero) });
      setMensaje({ tipo: "ok", texto: "Sorteo finalizado. ¡Felicidades al ganador!" });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: mensajeError(err, "Error al finalizar") });
    }
  };

  const accion = (
    <button className="btn btn-primary" onClick={() => (mostrarForm ? cerrarForm() : setMostrarForm(true))}>
      {mostrarForm ? <><X size={16} /> Cerrar</> : <><Plus size={16} /> Nuevo sorteo</>}
    </button>
  );

  return (
    <AdminLayout eyebrow="Gestión" title="Sorteos" acciones={accion}>
      {mensaje.texto && <div className={`msg ${mensaje.tipo === "ok" ? "msg-ok" : "msg-error"}`}>{mensaje.texto}</div>}

      {mostrarForm && (
        <Reveal className="card panel" style={{ marginBottom: 24 }}>
          <h3>{editando ? `Editando: ${editando.titulo}` : "Crear nuevo sorteo"}</h3>
          <p className="muted" style={{ marginBottom: 16 }}>
            {editando ? "Si subes la cantidad de números, se agregan los nuevos." : "Se generan automáticamente todos los números."}
          </p>
          <form onSubmit={guardar}>
            <div className="form-grid">
              <div className="field"><label>Título</label><input className="input" name="titulo" value={form.titulo} onChange={cambiar} required /></div>
              <div className="field"><label>Descripción</label><input className="input" name="descripcion" value={form.descripcion} onChange={cambiar} /></div>
              <div className="field"><label>Total de números</label><input className="input" type="number" min="1" name="totalNumeros" value={form.totalNumeros} onChange={cambiar} required /></div>
              <div className="field"><label>Precio por número (S/)</label><input className="input" type="number" step="0.01" min="0.01" name="precioPorNumero" value={form.precioPorNumero} onChange={cambiar} required /></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
              <button type="submit" className="btn btn-primary">{editando ? "Guardar cambios" : "Crear sorteo"}</button>
              <button type="button" className="btn" onClick={cerrarForm}>Cancelar</button>
            </div>
          </form>
        </Reveal>
      )}

      {sorteos.length === 0 && <div className="card empty">No hay sorteos todavía. Crea el primero.</div>}

      <div className="grid-cards">
        {sorteos.map((s, i) => {
          const imagen = archivoUrl(s.imagenUrl);
          return (
            <Reveal key={s.id} delay={Math.min(i, 6) * 60}>
              <div className="card sorteo-card">
                <div className="sorteo-media" style={imagen ? { backgroundImage: `url("${imagen}")` } : undefined}>
                  <Badge estado={s.estado} />
                </div>
                <div className="sorteo-body">
                  <h3>{s.titulo}</h3>
                  <div className="sorteo-meta" style={{ marginTop: 0 }}>
                    <span className="chip">{s.totalNumeros} números</span>
                    <span className="chip">{monto(s.precioPorNumero)}</span>
                    {s.ganadorNombre && <span className="chip"><Trophy size={14} /> {s.ganadorNombre}</span>}
                  </div>

                  <div className="row-actions" style={{ marginTop: 8 }}>
                    <button className="btn btn-sm" onClick={() => editar(s)} disabled={s.estado === "FINALIZADO"}>
                      <Pencil size={14} /> Editar
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => eliminar(s.id)}>
                      <Trash2 size={14} /> Eliminar
                    </button>
                    <label className="btn btn-sm" style={{ cursor: "pointer" }}>
                      <ImagePlus size={14} /> Imagen
                      <input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && subirImagen(s.id, e.target.files[0])} />
                    </label>
                  </div>

                  {s.estado === "ACTIVO" && (
                    <FinalizarForm onFinalizar={(n) => finalizar(s.id, n)} />
                  )}
                  {s.estado === "ACTIVO" && (
                    <button className="btn btn-sm btn-danger" style={{ marginTop: 8 }} onClick={() => cancelar(s.id)}>Cancelar sorteo</button>
                  )}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </AdminLayout>
  );
}

function FinalizarForm({ onFinalizar }) {
  const [numero, setNumero] = useState("");
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onFinalizar(numero); setNumero(""); }}
      style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}
    >
      <input className="input" type="number" min="0" placeholder="N° tómbola" value={numero} onChange={(e) => setNumero(e.target.value)} style={{ maxWidth: 140 }} required />
      <button type="submit" className="btn btn-success btn-sm"><Trophy size={14} /> Finalizar</button>
    </form>
  );
}

export default AdminSorteos;
