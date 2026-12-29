import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Undo2, MessageCircle, Inbox, Search, ImageOff } from "lucide-react";
import api from "../../api/axios";
import AdminLayout from "../../layouts/AdminLayout";
import { Aviso, Hoja } from "../../components/ui";
import { useNotita } from "../../lib/notita";
import { monto, fecha, mensajeError, linkWhatsapp, plural } from "../../lib/format";
import { useSondeo } from "../../lib/hooks";

/** La foto del voucher llega protegida: la pedimos con el token y la mostramos como blob. */
function Voucher({ boletoId, onAbrir }) {
  const [url, setUrl] = useState(null);
  const [falla, setFalla] = useState(false);
  useEffect(() => {
    let vivo = true;
    let creada;
    api.get(`/admin/boletos/${boletoId}/comprobante`, { responseType: "blob" })
      .then((r) => { creada = URL.createObjectURL(r.data); if (vivo) setUrl(creada); })
      .catch(() => vivo && setFalla(true));
    return () => { vivo = false; if (creada) URL.revokeObjectURL(creada); };
  }, [boletoId]);
  if (falla) return <span className="foto" style={{ display: "grid", placeItems: "center" }}><ImageOff size={18} /></span>;
  if (!url) return <span className="foto esqueleto" />;
  return <img src={url} alt="Voucher" className="foto" onClick={() => onAbrir(url)} />;
}

/**
 * Bandeja de pagos. Un grupo = una persona + un código de operación (puede cubrir varios números).
 * Atajos: J/K o flechas para moverse, Enter confirma, L libera.
 */
function AdminPagos() {
  const notita = useNotita();
  const [pendientes, setPendientes] = useState(null);
  const [foco, setFoco] = useState(0);
  const [filtro, setFiltro] = useState("");
  const [error, setError] = useState("");
  const [foto, setFoto] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const cargar = useCallback(() => {
    api.get("/boletos/pendientes-confirmar").then((r) => setPendientes(r.data)).catch(() => setError("No se pudieron cargar los pagos"));
  }, []);
  useEffect(() => { cargar(); }, [cargar]);
  useSondeo(cargar, 15000);

  const grupos = useMemo(() => {
    const m = new Map();
    (pendientes || []).forEach((b) => {
      const k = `${b.usuarioId}|${b.codigoPago}`;
      if (!m.has(k)) m.set(k, { clave: k, boletos: [], ...b });
      m.get(k).boletos.push(b);
    });
    const q = filtro.trim().toLowerCase();
    return [...m.values()]
      .filter((g) => !q || [g.codigoPago, g.usuarioNombre, g.usuarioCorreo, g.sorteoTitulo].some((x) => (x || "").toLowerCase().includes(q)))
      .sort((a, b) => String(a.fechaReporte || a.fechaCompra).localeCompare(String(b.fechaReporte || b.fechaCompra)));
  }, [pendientes, filtro]);

  const focoReal = Math.max(0, Math.min(foco, grupos.length - 1));

  const actuar = useCallback(async (g, accion) => {
    if (!g || ocupado) return;
    if (accion === "liberar" && !confirm(`¿Liberar ${plural(g.boletos.length, "número", "números")} de ${g.usuarioNombre}? Volverán a estar libres.`)) return;
    setOcupado(true);
    try {
      await api.post(`/admin/pagos/${accion}`, { boletoIds: g.boletos.map((b) => b.id) });
      notita(accion === "confirmar" ? `Confirmado: ${g.usuarioNombre}` : "Liberado");
      cargar();
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setOcupado(false);
    }
  }, [ocupado, cargar, notita]);

  useEffect(() => {
    const alTeclear = (e) => {
      if (e.target.closest("input, textarea") || foto) return;
      if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); setFoco((f) => Math.min(grupos.length - 1, f + 1)); }
      if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); setFoco((f) => Math.max(0, f - 1)); }
      if (e.key === "Enter") actuar(grupos[focoReal], "confirmar");
      if (e.key === "l") actuar(grupos[focoReal], "liberar");
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [grupos, focoReal, actuar, foto]);


  return (
    <AdminLayout
      etq="Verificación"
      titulo="Pagos por confirmar"
      acciones={<span className="tenue fila" style={{ fontSize: 12, gap: 6 }}><span className="tecla">J</span><span className="tecla">K</span> moverse <span className="tecla">↵</span> confirmar <span className="tecla">L</span> liberar</span>}
    >
      <div className="pila-g">
        <div className="fila" style={{ maxWidth: 420 }}>
          <Search size={16} className="tenue" />
          <input className="entrada" placeholder="Buscar por código, nombre o sorteo" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
        </div>
        {error && <Aviso tipo="error">{error}</Aviso>}
        <Aviso>Compara el código y el monto con tu app de Yape o Plin antes de confirmar. Si el pago no llegó, libera los números.</Aviso>

        {pendientes && grupos.length === 0 && (
          <div className="panel vacio"><Inbox size={30} /><p>Bandeja vacía. No hay pagos esperando.</p></div>
        )}

        <div className="pila" style={{ gap: 10 }}>
          {grupos.map((g, i) => {
            const total = Number(g.precioPorNumero || 0) * g.boletos.length;
            const conFoto = g.boletos.find((b) => b.tieneComprobante);
            const wsp = linkWhatsapp(g.usuarioTelefono, `Hola ${g.usuarioNombre}, sobre tu pago con código ${g.codigoPago} del sorteo «${g.sorteoTitulo}»:`);
            return (
              <div key={g.clave} className={`bandeja-item ${i === focoReal ? "foco" : ""}`} onClick={() => setFoco(i)}>
                {conFoto ? <Voucher boletoId={conFoto.id} onAbrir={setFoto} /> : <span className="foto" style={{ display: "grid", placeItems: "center" }} title="Sin foto"><ImageOff size={18} className="tenue" /></span>}
                <div className="pila" style={{ gap: 4, minWidth: 0 }}>
                  <div className="fila" style={{ gap: 14, flexWrap: "wrap" }}>
                    <span className="codigo">{g.codigoPago}</span>
                    <span className="cifra" style={{ fontSize: 20 }}>{monto(total)}</span>
                  </div>
                  <span style={{ fontSize: 14 }}>{g.usuarioNombre} <span className="tenue">· {g.usuarioCorreo}</span></span>
                  <span className="tenue" style={{ fontSize: 13 }}>
                    {g.sorteoTitulo} · {plural(g.boletos.length, "número", "números")}: <span className="mono suave">{g.boletos.map((b) => b.numero).join(", ")}</span> · {fecha(g.fechaReporte || g.fechaCompra)}
                  </span>
                </div>
                <div className="fila" style={{ gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                  {wsp && <a href={wsp} target="_blank" rel="noreferrer" className="btn btn-chico btn-icono" title="Escribir por WhatsApp"><MessageCircle size={15} /></a>}
                  <button className="btn btn-chico btn-peligro" disabled={ocupado} onClick={() => actuar(g, "liberar")}><Undo2 size={14} /> Liberar</button>
                  <button className="btn btn-chico btn-senal" disabled={ocupado} onClick={() => actuar(g, "confirmar")}><Check size={14} /> Confirmar</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Hoja abierta={Boolean(foto)} onCerrar={() => setFoto(null)} titulo="Voucher" ancha>
        {foto && <img src={foto} alt="Voucher del pago" style={{ width: "100%", borderRadius: 12 }} />}
      </Hoja>
    </AdminLayout>
  );
}

export default AdminPagos;
