import { useState, useSyncExternalStore } from "react";
import { Check, Sparkles } from "lucide-react";
import Xeno from "../Xeno";
import { aliasGuardado, participacion, suscribirParticipacion, unirse } from "../../lib/invitado";
import { getNombre } from "../../lib/sesion";
import { mensajeError, numeroTxt } from "../../lib/format";
import { useSesion } from "../../lib/hooks";

/**
 * Entrar a una sala gratuita: un campo y un botón. Si la persona ya entró desde este navegador,
 * se muestra su número (también después de cerrar la pestaña sin querer).
 */
export default function EntrarGratis({ sala, tema, abierta }) {
  const id = sala.sorteoId;
  const yo = useSyncExternalStore(suscribirParticipacion, () => participacion(id));
  const { logueado } = useSesion();
  const [alias, setAlias] = useState(aliasGuardado);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [recien, setRecien] = useState(false);

  if (yo) {
    return (
      <div className={`panel entrar-gratis dentro ${recien ? "recien" : ""}`}>
        <Xeno size={74} animo={recien ? "celebra" : "flota"} atuendo={tema?.atuendo} />
        <div className="pila" style={{ gap: 4, minWidth: 0 }}>
          <span className="etq" style={{ color: "var(--green)" }}><Check size={13} style={{ verticalAlign: -2 }} /> Estás dentro</span>
          <p className="entrar-nombre">{yo.alias}</p>
          <p style={{ fontSize: 14 }}>
            Tu número es el <strong className="mono" style={{ color: "var(--ink)" }}>{numeroTxt(yo.numero, sala.totalNumeros)}</strong>.
            {abierta ? " No cierres esta página: aquí verás caer tu nombre." : ""}
          </p>
        </div>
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
    <form className="panel entrar-gratis" onSubmit={entrar}>
      <Xeno size={74} animo="saluda" atuendo={tema?.atuendo} />
      <div className="pila" style={{ gap: 10, minWidth: 0, flex: 1 }}>
        <p className="entrar-titulo">{tema?.saludo || "¡Hola, terrícola!"} Entra gratis al sorteo</p>
        {logueado ? (
          <p style={{ fontSize: 14 }}>Entrarás como <strong style={{ color: "var(--ink)" }}>{getNombre() || "tu cuenta"}</strong>.</p>
        ) : (
          <label className="pila" style={{ gap: 4 }}>
            <span className="sr-only">Tu nombre o apodo</span>
            <input
              className="entrada entrar-input"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="Tu nombre o apodo"
              maxLength={18}
              autoComplete="nickname"
              enterKeyHint="go"
              autoFocus={!alias}
              required
              minLength={2}
            />
          </label>
        )}
        <button className="btn btn-senal btn-grande btn-bloque" disabled={enviando}>
          <Sparkles size={18} /> {enviando ? "Entrando…" : "Entrar gratis"}
        </button>
        {error && <p role="alert" style={{ color: "var(--red)", fontSize: 14 }}>{error}</p>}
        <p className="tenue" style={{ fontSize: 12.5 }}>Sin cuenta y sin pagar. Un número por persona, al azar.</p>
      </div>
    </form>
  );
}
