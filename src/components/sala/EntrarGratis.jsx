import { useState, useSyncExternalStore } from "react";
import { ArrowUp, Check } from "lucide-react";
import { aliasGuardado, participacion, suscribirParticipacion, unirse } from "../../lib/invitado";
import { getNombre } from "../../lib/sesion";
import { mensajeError, numeroTxt } from "../../lib/format";
import { useSesion } from "../../lib/hooks";

/**
 * Entrar a una sala gratuita, como escribir un comentario en un en vivo: un campo y un botón
 * redondo. Si ya entró desde este navegador, muestra su número (también tras cerrar sin querer).
 */
export default function EntrarGratis({ sala, abierta }) {
  const id = sala.sorteoId;
  const yo = useSyncExternalStore(suscribirParticipacion, () => participacion(id));
  const { logueado } = useSesion();
  const [alias, setAlias] = useState(aliasGuardado);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [recien, setRecien] = useState(false);

  if (yo) {
    return (
      <div className={`vivo-dentro ${recien ? "recien" : ""}`} role="status">
        {recien && (
          <span className="vivo-confeti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--a": `${i * (360 / 14)}deg`, "--c": ["#ff4d9d", "#22d3ee", "#ffb020", "#34d399", "#8b5cf6"][i % 5] }} />)}
          </span>
        )}
        <span className="vivo-dentro-check" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>
        <span className="vivo-dentro-nombre">{yo.alias}</span>
        <span className="vivo-dentro-num mono">n.º {numeroTxt(yo.numero, sala.totalNumeros)}</span>
      </div>
    );
  }
  if (!abierta) return null;

  const entrar = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await unirse(id, logueado ? null : alias);
      setRecien(true);
      navigator.vibrate?.(60);
    } catch (err) {
      setError(mensajeError(err, "No pudimos hacerte entrar. Inténtalo otra vez."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="vivo-entrar" onSubmit={entrar}>
      {error && <p className="vivo-error" role="alert">{error}</p>}
      <div className="vivo-entrar-fila">
        {logueado ? (
          <span className="vivo-entrar-input como">Entrar como {getNombre() || "tu cuenta"}</span>
        ) : (
          <input
            className="vivo-entrar-input"
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            placeholder="Tu nombre o apodo"
            aria-label="Tu nombre o apodo"
            maxLength={18}
            autoComplete="nickname"
            enterKeyHint="go"
            required
            minLength={2}
          />
        )}
        <button className="vivo-entrar-btn" disabled={enviando} aria-label="Entrar gratis">
          {enviando ? <span className="vivo-girando" aria-hidden="true" /> : <><span>Entrar</span><ArrowUp size={18} strokeWidth={2.6} /></>}
        </button>
      </div>
    </form>
  );
}
