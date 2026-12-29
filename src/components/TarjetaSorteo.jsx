import { Link } from "react-router-dom";
import { Trophy, ShieldCheck } from "lucide-react";
import { archivoUrl } from "../api/axios";
import Armadillo from "./Armadillo";
import { Medidor } from "./ui";
import { Chip, ChipsSala } from "./Chip";
import { chipEstado } from "../lib/chips";
import { monto, numeroTxt } from "../lib/format";

/** Imagen del sorteo; si no tiene foto, el degradado de siempre con el armadillo. */
export function ImagenSorteo({ sorteo: s, tamArmadillo = 96 }) {
  const imagen = archivoUrl(s.imagenUrl);
  const estado = chipEstado(s.estado);
  return (
    <div className="tarjeta-img" style={imagen ? { backgroundImage: `url("${imagen}")` } : undefined}>
      {!imagen && <Armadillo size={tamArmadillo} />}
      {estado ? <Chip tipo={estado.tipo}>{estado.texto}</Chip> : <span className="chip chip-precio"><span>Cancelado</span></span>}
      {s.estado !== "FINALIZADO" && <span className="precio-flotante">{s.acceso === "GRATIS" ? "Gratis" : monto(s.precioPorNumero)}</span>}
    </div>
  );
}

/** Siempre el mismo orden de datos: qué es, cuánto cuesta, cuánto queda. */
function TarjetaSorteo({ sorteo: s }) {
  const finalizado = s.estado === "FINALIZADO";
  return (
    <Link to={s.acceso === "GRATIS" ? `/sorteos/${s.id}/en-vivo` : `/sorteos/${s.id}`} className="panel tarjeta">
      <ImagenSorteo sorteo={s} />
      <div className="tarjeta-cuerpo">
        <div>
          <h3>{s.titulo}</h3>
          {s.premio && <p style={{ fontSize: 14, marginTop: 4 }}>{s.premio}</p>}
          <div style={{ marginTop: 10 }}><ChipsSala s={s} sinPrecio /></div>
        </div>
        {finalizado ? (
          <div className="fila-sep" style={{ marginTop: "auto" }}>
            <span className="fila" style={{ gap: 8 }}>
              <Trophy size={16} color="var(--amber)" />
              <span className="cifra iris-txt" style={{ fontSize: 22 }}>{numeroTxt(s.numeroGanador ?? 0, s.totalNumeros)}</span>
              <span className="suave" style={{ fontSize: 13 }}>{s.ganadorNombre}{s.modalidad === "LLUVIA" && s.cantidadGanadores > 1 ? " · 1.er premio" : ""}</span>
            </span>
            {s.metodo === "VERIFICABLE" && <span className="fila tenue" style={{ gap: 5, fontSize: 12 }}><ShieldCheck size={14} /> Verificable</span>}
          </div>
        ) : (
          <div className="pila" style={{ gap: 10, marginTop: "auto" }}>
            <Medidor vendidos={s.vendidos} reservados={s.reservados} total={s.totalNumeros} />
            <div className="fila-sep" style={{ fontSize: 13 }}>
              <span className="suave"><b style={{ color: "var(--ink)" }}>{s.disponibles ?? s.totalNumeros}</b> libres de {s.totalNumeros}</span>
              <span className="tenue">{Math.round(((s.vendidos + s.reservados) / (s.totalNumeros || 1)) * 100)}% tomado</span>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}

export default TarjetaSorteo;
