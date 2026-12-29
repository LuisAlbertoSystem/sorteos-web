import { BookOpen, CheckCircle2, CloudRain, Gift, Radio, Sparkles, Tag, Timer, Trophy } from "lucide-react";
import { monto } from "../lib/format";

/**
 * Chips con significado fijo: cada tipo tiene SIEMPRE el mismo ícono y el mismo color, en la
 * tarjeta, en la sala, en la transmisión y en el panel. Así se reconocen sin leer.
 *  - estado: rojo = en vivo, ámbar = por empezar, verde = resultado
 *  - juego: celeste = lluvia de nombres
 *  - premios: rosado = cofre (varios premios distintos)
 *  - yapa: dorado = premio extra al final
 *  - precio: verde suave = gratis, blanco = con precio
 *  - reglas: contorno, se toca y abre las reglas de la sala
 */
const TIPOS = {
  vivo: { Icono: Radio, clase: "chip-vivo" },
  pronto: { Icono: Timer, clase: "chip-pronto" },
  resultado: { Icono: CheckCircle2, clase: "chip-resultado" },
  lluvia: { Icono: CloudRain, clase: "chip-lluvia" },
  cofre: { Icono: Gift, clase: "chip-cofre" },
  yapa: { Icono: Sparkles, clase: "chip-yapa" },
  gratis: { Icono: Tag, clase: "chip-gratis" },
  precio: { Icono: Tag, clase: "chip-precio" },
  ganador: { Icono: Trophy, clase: "chip-resultado" },
  reglas: { Icono: BookOpen, clase: "chip-reglas" },
};

export function Chip({ tipo, children, grande = false, ...resto }) {
  const { Icono, clase } = TIPOS[tipo] || TIPOS.precio;
  const Etq = resto.onClick ? "button" : "span";
  return (
    <Etq className={`chip ${clase} ${grande ? "chip-grande" : ""}`} {...(Etq === "button" ? { type: "button" } : {})} {...resto}>
      <Icono aria-hidden="true" />
      <span>{children}</span>
    </Etq>
  );
}

/**
 * Los chips de una sala, en el orden de siempre: juego, premios, yapa, precio.
 * @param s sorteo o sala (acepta los dos: misma forma en lo que importa)
 */
export function ChipsSala({ s, sinPrecio = false, grande = false }) {
  if (!s) return null;
  const premios = s.cantidadGanadores || 1;
  const cofre = (s.premiosPuestos || []).filter(Boolean).length > 1;
  return (
    <div className="chips" role="list">
      {s.modalidad === "LLUVIA" && <Chip tipo="lluvia" grande={grande} role="listitem">Lluvia de nombres</Chip>}
      {cofre
        ? <Chip tipo="cofre" grande={grande} role="listitem">Cofre · {premios} premios</Chip>
        : premios > 1 && <Chip tipo="cofre" grande={grande} role="listitem">{premios} ganadores</Chip>}
      {s.yapas > 0 && <Chip tipo="yapa" grande={grande} role="listitem">Con Yapa</Chip>}
      {!sinPrecio && (s.acceso === "GRATIS"
        ? <Chip tipo="gratis" grande={grande} role="listitem">Gratis</Chip>
        : s.precioPorNumero != null && <Chip tipo="precio" grande={grande} role="listitem">{monto(s.precioPorNumero)}</Chip>)}
    </div>
  );
}

export default Chip;
