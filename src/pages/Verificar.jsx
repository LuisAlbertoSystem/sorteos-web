import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShieldCheck, ExternalLink, RotateCcw } from "lucide-react";
import api from "../api/axios";
import { Aviso, Esqueleto } from "../components/ui";
import { FARO, derivarGanador, derivarPosiciones, pedirRonda, sha256Hex, textoSegun, verificarFirma } from "../lib/verificacion";
import { ordinal } from "../lib/lluvia";
import { mensajeError, numeroTxt, restante } from "../lib/format";
import { useAhora } from "../lib/hooks";

const PASOS = [
  { clave: "lista", titulo: "La lista sellada es la que dice el servidor" },
  { clave: "faro", titulo: "La señal del faro es auténtica" },
  { clave: "ganador", titulo: "La fórmula da el mismo resultado" },
];

function Paso({ n, titulo, estado, children }) {
  return (
    <div className={`paso-v ${estado || ""}`}>
      <div className="marca-v">{estado === "ok" ? "✓" : estado === "mal" ? "✕" : estado === "corre" ? "" : n}</div>
      <div style={{ minWidth: 0 }}>
        <h3 style={{ fontFamily: "var(--f-texto)", fontWeight: 600, fontSize: 15, letterSpacing: 0 }}>{titulo}</h3>
        <div className="pila" style={{ gap: 4, marginTop: 6, fontSize: 14 }}>{children}</div>
      </div>
    </div>
  );
}

/**
 * Esta página no confía en nuestro servidor: pide la señal directamente al faro público,
 * comprueba su firma criptográfica y repite la cuenta del ganador en tu navegador.
 */
function Verificar() {
  const { id } = useParams();
  const ahora = useAhora();
  const [v, setV] = useState(null);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState({});
  const [detalle, setDetalle] = useState({});
  const [corriendo, setCorriendo] = useState(false);

  const verificar = useCallback(async (v) => {
    if (!v) return;
    setCorriendo(true);
    setResultado({});
    setDetalle({});
    let actual = "lista";
    const poner = (k, estado, info) => {
      if (estado === "corre") actual = k;
      setResultado((r) => ({ ...r, [k]: estado }));
      if (info) setDetalle((d) => ({ ...d, [k]: info }));
    };
    try {
      poner("lista", "corre");
      const hash = await sha256Hex(textoSegun(v.algoritmo, v.sorteoId, v.numeros));
      poner("lista", hash === v.hashParticipantes ? "ok" : "mal", { hash });

      if (!v.aleatoriedad) { setCorriendo(false); return; }

      poner("faro", "corre");
      const directo = await pedirRonda(v.rondaFaro);
      const firmaOk = await verificarFirma({ ronda: v.rondaFaro, firma: directo.firma });
      const aleatOk = (await sha256Hex(new Uint8Array(directo.firma.match(/../g).map((h) => parseInt(h, 16))))) === directo.aleatoriedad;
      const coincide = directo.aleatoriedad === v.aleatoriedad && directo.firma === v.firma;
      poner("faro", firmaOk && aleatOk && coincide ? "ok" : "mal", { firmaOk, aleatOk, coincide, punto: directo.punto });

      poner("ganador", "corre");
      if (v.algoritmo === "lecherazos-v2") {
        const r = await derivarPosiciones({ sorteoId: v.sorteoId, numeros: v.numeros, aleatoriedad: directo.aleatoriedad, rondaFaro: v.rondaFaro, posiciones: v.posiciones.length });
        const iguales = r.posiciones.length === v.posiciones.length && r.posiciones.every((p, i) =>
          p.numero === v.posiciones[i].numero && p.indice === v.posiciones[i].indice && p.posicion === v.posiciones[i].posicion);
        poner("ganador", iguales ? "ok" : "mal", { posiciones: r.posiciones });
        return;
      }
      const g = await derivarGanador({ sorteoId: v.sorteoId, numeros: v.numeros, aleatoriedad: directo.aleatoriedad, rondaFaro: v.rondaFaro });
      poner("ganador", g.numeroGanador === v.numeroGanador && g.indice === v.indiceGanador ? "ok" : "mal", g);
    } catch (e) {
      poner(actual, "mal", { error: e.message });
    } finally {
      setCorriendo(false);
    }
  }, []);

  // Verificamos solos al entrar: la persona no tiene que entender nada para ver el ✓
  useEffect(() => {
    api.get(`/sorteos/${id}/verificacion`)
      .then((r) => { setV(r.data); verificar(r.data); })
      .catch((e) => setError(mensajeError(e, "No hay datos de verificación")));
  }, [id, verificar]);

  if (error) return <div className="marco pagina"><Aviso tipo="error">{error}</Aviso></div>;
  if (!v) return <div className="marco pagina pila-g"><Esqueleto alto={40} ancho="50%" /><Esqueleto alto={300} /></div>;

  const todoOk = PASOS.every((p) => resultado[p.clave] === "ok");
  const algoMal = PASOS.some((p) => resultado[p.clave] === "mal");
  const t = Math.max(...v.numeros, 0) + 1;
  const msRonda = v.rondaFaroFecha ? new Date(v.rondaFaroFecha).getTime() - ahora : null;
  const urlFaro = `${FARO.puntos[0]}/${FARO.cadena}/public/${v.rondaFaro}`;
  const v2 = v.algoritmo === "lecherazos-v2";
  const posiciones = detalle.ganador?.posiciones || v.posiciones || [];
  // Después de premios y suplentes vienen las Yapas: mismas cuentas, mismo sorteo
  const conSuplentes = v.cantidadGanadores + (v.suplentes ?? Infinity);
  const etiquetaPos = (p) => (p <= v.cantidadGanadores ? `${ordinal(p)} premio`
    : p <= conSuplentes ? `Suplente ${p - v.cantidadGanadores}` : `Yapa ${p - conSuplentes}`);

  return (
    <main className="marco pagina" style={{ maxWidth: 820 }}>
      <Link to={`/sorteos/${id}`} className="btn btn-chico btn-fantasma" style={{ marginBottom: 16 }}><ArrowLeft size={15} /> Volver al sorteo</Link>

      <div className="cabeza">
        <div>
          <span className="etq">Verificación · {v.algoritmo}</span>
          <h1 style={{ fontSize: "clamp(26px,3.4vw,40px)" }}>
            {v.aleatoriedad ? (todoOk ? "Resultado comprobado" : algoMal ? "Algo no coincide" : "Comprobando…") : "Lista sellada"}
          </h1>
        </div>
        {v.aleatoriedad && (
          <button className="btn" onClick={() => verificar(v)} disabled={corriendo}><RotateCcw size={15} /> Repetir</button>
        )}
      </div>

      {todoOk && v2 && (
        <div className="panel panel-p pila" style={{ marginBottom: 18 }}>
          <p>
            <ShieldCheck size={16} color="var(--senal)" style={{ verticalAlign: -3, marginRight: 6 }} />
            Tu navegador repitió la cuenta sin usar nada nuestro salvo la lista sellada, y llegó a las mismas {posiciones.length} posiciones.
          </p>
          <ol className="lista-premios">
            {posiciones.map((p) => (
              <li key={p.posicion}><span className="tenue">{etiquetaPos(p.posicion)}</span><span className="fuerte mono iris-txt">{numeroTxt(p.numero, t)}</span></li>
            ))}
          </ol>
        </div>
      )}

      {todoOk && !v2 && (
        <div className="panel panel-p fila" style={{ gap: 20, marginBottom: 18, flexWrap: "wrap" }}>
          <div className="ganador-grande iris-txt" style={{ fontSize: 88 }}>{numeroTxt(v.numeroGanador, t)}</div>
          <p style={{ flex: 1, minWidth: 220 }}>
            <ShieldCheck size={16} color="var(--senal)" style={{ verticalAlign: -3, marginRight: 6 }} />
            Tu navegador repitió la cuenta sin usar nada nuestro salvo la lista sellada, y llegó al mismo número ganador.
          </p>
        </div>
      )}

      <div className="panel panel-p protocolo">
        <Paso n={1} titulo={PASOS[0].titulo} estado={resultado.lista}>
          <span>{v.numeros.length} números vendidos quedaron sellados al cerrar las ventas.</span>
          <span className="tenue">Huella de la lista (SHA-256):</span>
          <span className="hex">{v.hashParticipantes}</span>
          {resultado.lista === "mal" && <Aviso tipo="error">La huella calculada aquí es otra: {detalle.lista?.hash}</Aviso>}
          <details>
            <summary className="tenue" style={{ cursor: "pointer", fontSize: 13 }}>Ver los {v.numeros.length} números</summary>
            <div className="hex" style={{ maxHeight: 160, overflow: "auto" }}>{v.numeros.map((n) => numeroTxt(n, t)).join(" ")}</div>
          </details>
        </Paso>

        <Paso n={2} titulo={PASOS[1].titulo} estado={resultado.faro}>
          <span>Faro público drand (League of Entropy), ronda <span className="mono">{v.rondaFaro}</span>.</span>
          {!v.aleatoriedad ? (
            <span className="cifra" style={{ fontSize: 36, margin: "8px 0" }}>{msRonda > 0 ? `Llega en ${restante(msRonda)}` : "Llegando…"}</span>
          ) : (
            <>
              <span className="tenue">Aleatoriedad de esa ronda:</span>
              <span className="hex">{v.aleatoriedad}</span>
              {detalle.faro && !detalle.faro.error && (
                <span className="tenue" style={{ fontSize: 13 }}>
                  Firma BLS {detalle.faro.firmaOk ? "válida" : "INVÁLIDA"} · coincide con el servidor: {detalle.faro.coincide ? "sí" : "NO"} · consultado en {detalle.faro.punto?.replace("https://", "")}
                </span>
              )}
              {detalle.faro?.error && <Aviso tipo="error">{detalle.faro.error}</Aviso>}
              <a href={urlFaro} target="_blank" rel="noreferrer" className="tenue" style={{ fontSize: 13 }}>
                Ver la ronda en el faro <ExternalLink size={12} style={{ verticalAlign: -1 }} />
              </a>
            </>
          )}
        </Paso>

        <Paso n={3} titulo={PASOS[2].titulo} estado={resultado.ganador}>
          {v.aleatoriedad && v2 ? (
            <>
              <span>
                HMAC-SHA256 con la señal como clave, una vez por posición. Cada número que sale se retira de la lista antes de sacar el siguiente,
                así nadie gana dos veces.
              </span>
              <ol className="lista-premios" style={{ marginTop: 4 }}>
                {posiciones.map((p) => (
                  <li key={p.posicion}>
                    <span className="tenue">{etiquetaPos(p.posicion)} · lugar {p.indice}{p.intentos > 1 ? ` (${p.intentos} intentos)` : ""}</span>
                    <span className="mono senal-txt">{numeroTxt(p.numero, t)}</span>
                  </li>
                ))}
              </ol>
              {detalle.ganador?.error && <Aviso tipo="error">{detalle.ganador.error}</Aviso>}
            </>
          ) : v.aleatoriedad ? (
            <>
              <span>
                HMAC-SHA256 con la señal como clave → posición <span className="mono">{detalle.ganador?.indice ?? v.indiceGanador}</span> de {v.numeros.length}
                {(detalle.ganador?.intentos ?? v.intentos) > 1 && ` (${detalle.ganador?.intentos ?? v.intentos} intentos para evitar sesgo)`}
                {" "}→ número <span className="mono senal-txt">{numeroTxt(detalle.ganador?.numeroGanador ?? v.numeroGanador, t)}</span>.
              </span>
              {detalle.ganador?.error && <Aviso tipo="error">{detalle.ganador.error}</Aviso>}
            </>
          ) : (
            <span className="tenue">Se calcula en cuanto llegue la señal.</span>
          )}
        </Paso>
      </div>

      <p className="tenue" style={{ fontSize: 13, marginTop: 18 }}>
        ¿Cómo funciona? <Link to="/como-funciona">Explicado en simple</Link>.
      </p>
    </main>
  );
}

export default Verificar;
