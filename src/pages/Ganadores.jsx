import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Trophy } from "lucide-react";
import api from "../api/axios";
import { Aviso, Esqueleto } from "../components/ui";
import { Chip } from "../components/Chip";
import { Pie } from "../components/Barra";
import { fecha, mensajeError } from "../lib/format";
import { ordinal } from "../lib/lluvia";

/**
 * Muro de ganadores: los últimos sorteos con resultado, cada uno con su botón «Comprobar».
 * Solo nombres abreviados («Ana M.») o alias: nunca correos ni teléfonos.
 */
export default function Ganadores() {
  const [lista, setLista] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/ganadores", { params: { limite: 24 } })
      .then((r) => setLista(r.data))
      .catch((e) => { setError(mensajeError(e, "No pudimos traer los ganadores")); setLista([]); });
  }, []);

  return (
    <>
      <main className="marco pagina pila-g">
        <div className="cabeza">
          <div>
            <span className="etq">Ganadores</span>
            <h1>Quién ganó, y compruébalo tú</h1>
            <p className="suave" style={{ marginTop: 6 }}>Cada resultado se puede repetir en tu propio celular con «Comprobar»: sale lo mismo, siempre.</p>
          </div>
        </div>

        {error && <Aviso tipo="error">{error}</Aviso>}
        {lista === null && (
          <div className="ganadores">{[0, 1, 2].map((i) => <Esqueleto key={i} alto={180} />)}</div>
        )}
        {lista?.length === 0 && !error && <p className="tenue">Todavía no hay sorteos con resultado.</p>}

        {lista?.length > 0 && (
          <ul className="ganadores">
            {lista.map((g) => (
              <li key={g.sorteoId} className="panel ganador-tarjeta">
                <div className="fila-sep" style={{ alignItems: "flex-start", gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <h2 className="ganador-titulo">{g.titulo}</h2>
                    <span className="tenue" style={{ fontSize: 12.5 }}>{fecha(g.fecha)}</span>
                  </div>
                  <Chip tipo="resultado">Resultado</Chip>
                </div>
                {g.premio && <p className="ganador-premio"><Trophy size={14} /> {g.premio}</p>}

                <ol className="ganador-lista">
                  {g.ganadores.map((r) => (
                    <li key={r.posicion}>
                      <span className="ganador-pos">{ordinal(r.posicion)}</span>
                      <span className="ganador-nombre">{r.nombre}</span>
                      {g.premiosPuestos?.[r.posicion - 1] && <span className="ganador-cosa">{g.premiosPuestos[r.posicion - 1]}</span>}
                    </li>
                  ))}
                  {g.yapa.map((r) => (
                    <li key={`y${r.posicion}`} className="yapa">
                      <span className="ganador-pos">Yapa</span>
                      <span className="ganador-nombre">{r.nombre}</span>
                      {g.premioYapa && <span className="ganador-cosa">{g.premioYapa}</span>}
                    </li>
                  ))}
                </ol>

                {g.verificable
                  ? <Link to={`/sorteos/${g.sorteoId}/verificar`} className="btn btn-chico ganador-comprobar"><ShieldCheck size={15} /> Comprobar</Link>
                  : <span className="tenue" style={{ fontSize: 12.5, marginTop: "auto" }}>Sorteo manual: no se puede comprobar en línea</span>}
              </li>
            ))}
          </ul>
        )}
      </main>
      <Pie />
    </>
  );
}
