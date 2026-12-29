import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../api/axios";
import Xeno from "../components/Xeno";
import { mensajeError } from "../lib/format";
import { useEnVivo } from "../lib/envivo";
import { temaVigente } from "../lib/temas";

/**
 * La puerta corta: /j/CODIGO (lo que abre el QR) lleva directo a la sala; /j a secas pide el código
 * que se dice en la transmisión. Si no hay código, propone la sala que está en antena.
 */
export default function Codigo() {
  const { codigo } = useParams();
  const navegar = useNavigate();
  const enVivo = useEnVivo(15000);
  const tema = temaVigente(enVivo);
  const [texto, setTexto] = useState(codigo || "");
  const [error, setError] = useState("");
  const [buscando, setBuscando] = useState(Boolean(codigo));

  const buscar = (limpio) =>
    api.get(`/codigo/${limpio}`)
      .then(({ data }) => navegar(data.acceso === "GRATIS" || data.modalidad === "LLUVIA" ? `/sorteos/${data.id}/en-vivo` : `/sorteos/${data.id}`, { replace: true }))
      .catch((e) => { setError(mensajeError(e, "No encontramos esa sala")); setBuscando(false); });
  const limpiar = (c) => (c || "").replace(/[^0-9a-z]/gi, "").toUpperCase();

  const ir = (c) => {
    const limpio = limpiar(c);
    if (limpio.length < 4) { setError("El código tiene de 4 a 8 letras o números"); return; }
    setBuscando(true);
    setError("");
    buscar(limpio);
  };

  // Desde el QR: el código ya viene en la dirección
  useEffect(() => { if (codigo) buscar(limpiar(codigo)); }, [codigo]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="marco pagina pila-g" style={{ maxWidth: 460, alignItems: "center", textAlign: "center" }}>
      <Xeno size={130} animo={buscando ? "flota" : "saluda"} atuendo={tema.atuendo} dice={buscando ? "Abriendo el portal…" : "¿Cuál es el código de la sala?"} lado="arriba" />
      {!buscando && (
        <form className="pila" style={{ width: "100%" }} onSubmit={(e) => { e.preventDefault(); ir(texto); }}>
          <input
            className="entrada entrada-codigo"
            value={texto}
            onChange={(e) => setTexto(e.target.value.toUpperCase())}
            placeholder="CÓDIGO"
            maxLength={8}
            autoCapitalize="characters"
            autoComplete="off"
            enterKeyHint="go"
            autoFocus
            aria-label="Código de la sala"
          />
          <button className="btn btn-senal btn-grande btn-bloque">Entrar <ArrowRight size={18} /></button>
          {error && <p role="alert" style={{ color: "var(--red)" }}>{error}</p>}
          {enVivo?.sorteoEnAntena && (
            <button type="button" className="btn btn-fantasma" onClick={() => navegar(`/sorteos/${enVivo.sorteoEnAntena}/en-vivo`)}>
              Ir a la sala que está en vivo ahora
            </button>
          )}
        </form>
      )}
    </main>
  );
}
