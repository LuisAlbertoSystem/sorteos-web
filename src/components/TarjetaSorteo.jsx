import { Link } from "react-router-dom";
import { Trophy, ShieldCheck } from "lucide-react";
import { archivoUrl } from "../api/axios";
import { Estado, Medidor } from "./ui";
import { MiniCumulo } from "./Cumulo";
import { monto, numeroTxt } from "../lib/format";

/** Siempre el mismo orden de datos: qué es, cuánto cuesta, cuánto queda. */
function TarjetaSorteo({ sorteo: s }) {
  const imagen = archivoUrl(s.imagenUrl);
  const finalizado = s.estado === "FINALIZADO";

  return (
    <Link to={`/sorteos/${s.id}`} className="tarjeta">
      <div className="tarjeta-img" style={imagen ? { backgroundImage: `url("${imagen}")` } : undefined}>
        {!imagen && <MiniCumulo semilla={s.id} total={s.totalNumeros} vendidos={s.vendidos} reservados={s.reservados} />}
        <Estado estado={s.estado} />
      </div>
      <div className="tarjeta-cuerpo">
        <div>
          <h3>{s.titulo}</h3>
          {s.premio && <p style={{ fontSize: 13, marginTop: 4 }}>{s.premio}</p>}
        </div>
        {finalizado ? (
          <div className="fila-sep" style={{ marginTop: "auto" }}>
            <span className="fila" style={{ gap: 8 }}>
              <Trophy size={16} />
              <span className="mono iris-txt" style={{ fontSize: 18 }}>{numeroTxt(s.numeroGanador ?? 0, s.totalNumeros)}</span>
              <span className="suave" style={{ fontSize: 13 }}>{s.ganadorNombre}</span>
            </span>
            {s.metodo === "VERIFICABLE" && <span className="fila tenue" style={{ gap: 5, fontSize: 12 }}><ShieldCheck size={14} /> Verificable</span>}
          </div>
        ) : (
          <div className="pila" style={{ gap: 10, marginTop: "auto" }}>
            <Medidor vendidos={s.vendidos} reservados={s.reservados} total={s.totalNumeros} />
            <div className="fila-sep">
              <span className="mono" style={{ fontSize: 16 }}>{monto(s.precioPorNumero)}</span>
              <span className="tenue" style={{ fontSize: 13 }}>quedan {s.disponibles ?? s.totalNumeros} de {s.totalNumeros}</span>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}

export default TarjetaSorteo;
