import { Link } from "react-router-dom";
import { Ticket, Users, Trophy } from "lucide-react";
import { archivoUrl } from "../api/axios";
import { Badge } from "./ui";
import { useTilt } from "../lib/hooks";
import { monto } from "../lib/format";

function SorteoCard({ sorteo }) {
  const tilt = useTilt();
  const imagen = archivoUrl(sorteo.imagenUrl);
  const finalizado = sorteo.estado === "FINALIZADO";

  return (
    <Link to={`/sorteos/${sorteo.id}`} className="card sorteo-card tilt" {...tilt} style={{ textDecoration: "none" }}>
      <div
        className="sorteo-media"
        style={imagen ? { backgroundImage: `url("${imagen}")` } : undefined}
      >
        <Badge estado={sorteo.estado} />
      </div>
      <div className="sorteo-body">
        <h3>{sorteo.titulo}</h3>
        {sorteo.descripcion && (
          <p style={{ fontSize: 14, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {sorteo.descripcion}
          </p>
        )}
        <div className="sorteo-meta">
          <span className="price gradient-text">{monto(sorteo.precioPorNumero)}</span>
          <span className="chip"><Ticket size={14} /> {sorteo.totalNumeros} números</span>
          {finalizado && sorteo.ganadorNombre && (
            <span className="chip"><Trophy size={14} /> {sorteo.ganadorNombre}</span>
          )}
          {!finalizado && <span className="chip"><Users size={14} /> Participa</span>}
        </div>
      </div>
    </Link>
  );
}

export default SorteoCard;
