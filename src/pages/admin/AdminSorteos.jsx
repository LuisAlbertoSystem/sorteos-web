import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, ImagePlus, Lock, Radio, Ban, Trash2, ShieldCheck, ExternalLink, CloudRain, Tv } from "lucide-react";
import api, { archivoUrl } from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Aviso, Estado, Hoja, Medidor, Esqueleto } from "../../components/ui";
import { useNotita } from "../../lib/notita";
import { MiniCumulo } from "../../components/Cumulo";
import { monto, mensajeError, camposError, restante, numeroTxt, fecha } from "../../lib/format";
import { useAhora, useSondeo } from "../../lib/hooks";

const VACIO = { titulo: "", premio: "", descripcion: "", bases: "", totalNumeros: 100, precioPorNumero: "", maxPorPersona: 10, fechaSorteo: "", modalidad: "CLASICO", cantidadGanadores: 3, suplentes: 2 };

function FormSorteo({ inicial, onListo, onCerrar }) {
  const [f, setF] = useState(inicial || VACIO);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);
  const editando = Boolean(inicial?.id);
  const conVentas = editando && (inicial.vendidos > 0 || inicial.reservados > 0);
  const cambiar = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    setCampos({});
    const cuerpo = {
      ...f,
      totalNumeros: Number(f.totalNumeros),
      precioPorNumero: Number(f.precioPorNumero),
      maxPorPersona: Number(f.maxPorPersona) || 10,
      fechaSorteo: f.fechaSorteo || null,
      modalidad: f.modalidad || "CLASICO",
      cantidadGanadores: f.modalidad === "LLUVIA" ? Number(f.cantidadGanadores) || 1 : 1,
      suplentes: f.modalidad === "LLUVIA" ? Number(f.suplentes) || 0 : 0,
    };
    try {
      if (editando) await api.put(`/sorteos/${inicial.id}`, cuerpo);
      else await api.post("/sorteos", cuerpo);
      onListo(editando ? "Sorteo actualizado" : "Sorteo creado: sus números ya están listos");
    } catch (err) {
      setError(mensajeError(err, "Revisa los campos"));
      setCampos(camposError(err));
    } finally {
      setGuardando(false);
    }
  };

  const error_ = (k) => campos[k] && <span className="ayuda" style={{ color: "var(--rojo)" }}>{campos[k]}</span>;

  return (
    <form className="formulario" onSubmit={guardar}>
      <div className="campo"><label htmlFor="t">Título</label><input id="t" name="titulo" className="entrada" value={f.titulo} onChange={cambiar} required autoFocus />{error_("titulo")}</div>
      <div className="campo">
        <span className="etq" style={{ marginBottom: 6 }}>¿Cómo se sortea?</span>
        <div className="vistas" role="radiogroup" aria-label="Modalidad" style={{ alignSelf: "flex-start" }}>
          <button type="button" role="radio" aria-checked={f.modalidad !== "LLUVIA"} className={f.modalidad !== "LLUVIA" ? "on" : ""} disabled={conVentas} onClick={() => setF({ ...f, modalidad: "CLASICO" })}>Un ganador</button>
          <button type="button" role="radio" aria-checked={f.modalidad === "LLUVIA"} className={f.modalidad === "LLUVIA" ? "on" : ""} disabled={conVentas} onClick={() => setF({ ...f, modalidad: "LLUVIA" })}><CloudRain size={14} /> Lluvia de nombres</button>
        </div>
        <span className="ayuda">
          {f.modalidad === "LLUVIA"
            ? "Varios premios y suplentes en un mismo sorteo verificable. Al cerrar, los nombres caen en una sala en vivo y se revelan del último premio al primero."
            : "El clásico: un número ganador."}
          {conVentas && " No se puede cambiar: ya hay números apartados o vendidos."}
        </span>
      </div>
      {f.modalidad === "LLUVIA" && (
        <div className="dos-campos">
          <div className="campo">
            <label htmlFor="g">Premios</label>
            <input id="g" name="cantidadGanadores" type="number" min={1} max={20} className="entrada mono" value={f.cantidadGanadores} onChange={cambiar} disabled={conVentas} />
            <span className="ayuda">De 1 a 20. Cada uno es una posición del sorteo.</span>
            {error_("cantidadGanadores")}
          </div>
          <div className="campo">
            <label htmlFor="su">Suplentes</label>
            <input id="su" name="suplentes" type="number" min={0} max={10} className="entrada mono" value={f.suplentes} onChange={cambiar} disabled={conVentas} />
            <span className="ayuda">Reciben un premio solo si otro no se entrega.</span>
            {error_("suplentes")}
          </div>
        </div>
      )}
      <div className="campo"><label htmlFor="p">Premio</label><input id="p" name="premio" className="entrada" placeholder="Ej.: iPhone 16 de 128 GB, nuevo y sellado" value={f.premio || ""} onChange={cambiar} /></div>
      <div className="dos-campos">
        <div className="campo">
          <label htmlFor="n">Cantidad de números</label>
          <input id="n" name="totalNumeros" type="number" min={1} max={100000} className="entrada mono" value={f.totalNumeros} onChange={cambiar} required />
          <span className="ayuda">Del {numeroTxt(0, f.totalNumeros)} al {numeroTxt(Math.max(0, f.totalNumeros - 1), f.totalNumeros)}</span>
          {error_("totalNumeros")}
        </div>
        <div className="campo">
          <label htmlFor="pr">Precio por número (S/)</label>
          <input id="pr" name="precioPorNumero" type="number" min="0.5" step="0.5" className="entrada mono" value={f.precioPorNumero} onChange={cambiar} required disabled={conVentas} />
          {conVentas && <span className="ayuda">No se puede cambiar: ya hay números apartados o vendidos.</span>}
          {error_("precioPorNumero")}
        </div>
        <div className="campo">
          <label htmlFor="m">Máximo por persona</label>
          <input id="m" name="maxPorPersona" type="number" min={1} max={100} className="entrada mono" value={f.maxPorPersona} onChange={cambiar} />
          <span className="ayuda">Evita que una sola persona aparte todo.</span>
        </div>
        <div className="campo">
          <label htmlFor="fs">Fecha anunciada del sorteo</label>
          <input id="fs" name="fechaSorteo" type="datetime-local" className="entrada" value={(f.fechaSorteo || "").slice(0, 16)} onChange={cambiar} />
        </div>
      </div>
      <div className="campo"><label htmlFor="d">Descripción</label><textarea id="d" name="descripcion" className="entrada" value={f.descripcion || ""} onChange={cambiar} /></div>
      <div className="campo"><label htmlFor="b">Bases de este sorteo</label><textarea id="b" name="bases" className="entrada" placeholder="Condiciones del premio, entrega, plazos…" value={f.bases || ""} onChange={cambiar} /></div>
      {f.totalNumeros && f.precioPorNumero && (
        <span className="tenue" style={{ fontSize: 13 }}>Si se venden todos: <span className="mono suave">{monto(Number(f.totalNumeros) * Number(f.precioPorNumero))}</span></span>
      )}
      {error && <Aviso tipo="error">{error}</Aviso>}
      <div className="fila">
        <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
        <button className="btn btn-senal" style={{ flex: 1 }} disabled={guardando}>{guardando ? "Guardando…" : editando ? "Guardar cambios" : "Crear sorteo"}</button>
      </div>
    </form>
  );
}

function FilaSorteo({ s, ahora, onAccion, onEditar, onImagen }) {
  const imagen = archivoUrl(s.imagenUrl);
  const msRonda = s.rondaFaroFecha ? new Date(s.rondaFaroFecha).getTime() - ahora : null;
  return (
    <div className="panel panel-p" style={{ display: "grid", gridTemplateColumns: "88px 1fr", gap: 18 }}>
      <div style={{ position: "relative", width: 88, height: 88, borderRadius: 12, overflow: "hidden", background: imagen ? `center/cover url("${imagen}")` : "var(--capa-2)" }}>
        {!imagen && <MiniCumulo semilla={s.id} total={s.totalNumeros} vendidos={s.vendidos} reservados={s.reservados} puntos={160} />}
      </div>
      <div className="pila" style={{ gap: 10, minWidth: 0 }}>
        <div className="fila-sep">
          <div style={{ minWidth: 0 }}>
            <div className="fila" style={{ gap: 8, flexWrap: "wrap" }}><h3>{s.titulo}</h3><Estado estado={s.estado} />{s.modalidad === "LLUVIA" && <span className="lluvia-etq"><CloudRain size={13} /> Lluvia · {s.cantidadGanadores}+{s.suplentes}</span>}</div>
            <span className="tenue" style={{ fontSize: 13 }}>{s.totalNumeros} números · {monto(s.precioPorNumero)} · máx. {s.maxPorPersona}/persona{s.fechaSorteo && ` · ${fecha(s.fechaSorteo)}`}</span>
          </div>
          <Link to={`/sorteos/${s.id}`} className="btn btn-chico btn-fantasma" target="_blank"><ExternalLink size={14} /></Link>
        </div>
        <Medidor vendidos={s.vendidos} reservados={s.reservados} total={s.totalNumeros} barras={40} />
        <span className="mono tenue" style={{ fontSize: 12 }}>{s.vendidos} vendidos · {s.reservados} apartados · {s.disponibles} libres · {monto(Number(s.precioPorNumero) * s.vendidos)}</span>

        <div className="fila" style={{ flexWrap: "wrap", gap: 6 }}>
          {s.estado === "ACTIVO" && (
            <>
              <button className="btn btn-chico" onClick={() => onEditar(s)}><Pencil size={14} /> Editar</button>
              <label className="btn btn-chico"><ImagePlus size={14} /> Foto<input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onImagen(s, e.target.files[0])} /></label>
              <button className="btn btn-chico btn-senal" onClick={() => onAccion(s, "cerrar")}><Lock size={14} /> Cerrar ventas y sortear</button>
            </>
          )}
          {s.estado === "CERRADO" && (
            <>
              <span className="fila" style={{ gap: 8, fontSize: 13 }}><Radio size={15} color="var(--ambar)" />Ronda {s.rondaFaro} · {msRonda > 0 ? `llega en ${restante(msRonda)}` : "la señal ya llegó, se sortea sola en segundos"}</span>
              <button className="btn btn-chico" disabled={msRonda > 0} onClick={() => onAccion(s, "sortear")}>Sortear ahora</button>
              <Link to={`/sorteos/${s.id}/en-vivo`} className="btn btn-chico" target="_blank"><Tv size={14} /> Sala en vivo</Link>
            </>
          )}
          {s.estado === "FINALIZADO" && (
            <span className="fila" style={{ gap: 10, fontSize: 14 }}>
              {s.modalidad === "LLUVIA" ? "1.er premio" : "Ganó"} <span className="mono iris-txt" style={{ fontSize: 18 }}>{numeroTxt(s.numeroGanador ?? 0, s.totalNumeros)}</span> {s.ganadorNombre}
              {s.modalidad === "LLUVIA" && <Link to={`/sorteos/${s.id}/en-vivo`} className="btn btn-chico" target="_blank"><Tv size={14} /> Sala</Link>}
              {s.metodo === "VERIFICABLE" && <Link to={`/sorteos/${s.id}/verificar`} className="btn btn-chico"><ShieldCheck size={14} /> Verificación</Link>}
            </span>
          )}
          {(s.estado === "ACTIVO" || s.estado === "CERRADO") && (
            <button className="btn btn-chico btn-peligro" onClick={() => onAccion(s, "cancelar")}><Ban size={14} /> Cancelar</button>
          )}
          {s.estado === "ACTIVO" && s.vendidos + s.reservados === 0 && (
            <button className="btn btn-chico btn-fantasma" onClick={() => onAccion(s, "eliminar")} aria-label="Eliminar"><Trash2 size={14} /></button>
          )}
        </div>
      </div>
    </div>
  );
}

const PREGUNTA = {
  cerrar: "¿Cerrar las ventas? Se sella la lista de números pagados, se liberan los apartados sin pagar y el ganador saldrá solo con la señal del faro en ~1 minuto. No se puede deshacer.",
  cancelar: "¿Cancelar el sorteo? Los apartados se liberan y los pagados quedan como devoluciones pendientes. Se avisa a todos por correo.",
  eliminar: "¿Eliminar el sorteo? Solo se puede si nadie apartó ni compró.",
  sortear: "¿Sortear ahora con la señal del faro?",
};

function AdminSorteos() {
  const notita = useNotita();
  const ahora = useAhora();
  const [sorteos, setSorteos] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  const cargar = useCallback(() => api.get("/sorteos").then((r) => setSorteos(r.data.sort((a, b) => b.id - a.id))).catch(() => setError("No se pudieron cargar los sorteos")), []);
  useEffect(() => { cargar(); }, [cargar]);
  useSondeo(cargar, (sorteos || []).some((s) => s.estado === "CERRADO") ? 5000 : 30000);

  const accion = async (s, que) => {
    if (!confirm(PREGUNTA[que])) return;
    setError("");
    try {
      if (que === "eliminar") await api.delete(`/sorteos/${s.id}`);
      else await api.post(`/sorteos/${s.id}/${que}`);
      notita({ cerrar: "Ventas cerradas. El ganador sale en unos segundos…", cancelar: "Sorteo cancelado", eliminar: "Sorteo eliminado", sortear: "¡Sorteado!" }[que]);
      cargar();
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  const imagen = async (s, archivo) => {
    const datos = new FormData();
    datos.append("archivo", archivo);
    try { await api.post(`/sorteos/${s.id}/imagen`, datos); notita("Foto actualizada"); cargar(); } catch (err) { setError(mensajeError(err, "No se pudo subir la foto")); }
  };

  const editar = (s) => setForm({
    id: s.id, titulo: s.titulo, premio: s.premio || "", descripcion: s.descripcion || "", bases: s.bases || "",
    totalNumeros: s.totalNumeros, precioPorNumero: s.precioPorNumero, maxPorPersona: s.maxPorPersona || 10,
    fechaSorteo: s.fechaSorteo || "", vendidos: s.vendidos, reservados: s.reservados,
    modalidad: s.modalidad || "CLASICO", cantidadGanadores: s.modalidad === "LLUVIA" ? s.cantidadGanadores : 3, suplentes: s.modalidad === "LLUVIA" ? s.suplentes : 2,
  });

  return (
    <AdminLayout etq="Catálogo" titulo="Sorteos" acciones={<button className="btn btn-senal" onClick={() => setForm(VACIO)}><Plus size={16} /> Nuevo sorteo</button>}>
      <div className="pila">
        {error && <Aviso tipo="error">{error}</Aviso>}
        {!sorteos && <Esqueleto alto={140} />}
        {sorteos?.length === 0 && <div className="panel vacio"><p>Aún no hay sorteos. Crea el primero.</p></div>}
        {sorteos?.map((s) => <FilaSorteo key={s.id} s={s} ahora={ahora} onAccion={accion} onEditar={editar} onImagen={imagen} />)}
      </div>

      <Hoja abierta={Boolean(form)} onCerrar={() => setForm(null)} titulo={form?.id ? "Editar sorteo" : "Nuevo sorteo"} ancha>
        {form && <FormSorteo inicial={form} onCerrar={() => setForm(null)} onListo={(m) => { notita(m); setForm(null); cargar(); }} />}
      </Hoja>
    </AdminLayout>
  );
}

export default AdminSorteos;
