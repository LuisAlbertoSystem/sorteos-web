/**
 * XENO, el anfitrión alienígena de Lecherazos. Personaje original: cabeza de cristal translúcido,
 * dos antenas con luz y un núcleo holográfico en el pecho. Cambia de atuendo con la temporada.
 * Solo es presentación: no decide ni anuncia nada que no venga del estado público del sorteo.
 *
 * animo: "flota" | "saluda" | "celebra" | "habla"
 */
export default function Xeno({ size = 120, animo = "flota", atuendo = null, dice = null, lado = "derecha", className = "" }) {
  return (
    <div className={`xeno xeno-${animo} ${className}`} style={{ "--xs": `${size}px` }}>
      {dice && (
        <p className={`xeno-globo xeno-globo-${lado}`} role="status" aria-live="polite">
          {dice}
        </p>
      )}
      <svg viewBox="0 0 200 220" width={size} height={size * 1.1} aria-hidden="true" className="xeno-svg">
        <defs>
          <radialGradient id="xeno-piel" cx="40%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#b9fff2" />
            <stop offset="45%" stopColor="#3ee6c8" />
            <stop offset="100%" stopColor="#5b3fd1" />
          </radialGradient>
          <linearGradient id="xeno-cuerpo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3ee6c8" />
            <stop offset="100%" stopColor="#7c5cf0" />
          </linearGradient>
          <radialGradient id="xeno-nucleo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="40%" stopColor="#ffb020" />
            <stop offset="100%" stopColor="#ff4d9d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="xeno-luz" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="60%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sombra flotante */}
        <ellipse className="xeno-sombra" cx="100" cy="212" rx="46" ry="6" fill="#22d3ee" opacity="0.25" />

        {/* Antenas */}
        <g className="xeno-antenas">
          <path d="M78 46 Q66 22 56 14" stroke="#3ee6c8" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M122 46 Q134 22 144 14" stroke="#3ee6c8" strokeWidth="5" fill="none" strokeLinecap="round" />
          {atuendo === "corazones" ? (
            <>
              <path d="M56 20 l-9 -9 a6 6 0 0 1 9 -7 a6 6 0 0 1 9 7 z" fill="#ff4d9d" />
              <path d="M144 20 l-9 -9 a6 6 0 0 1 9 -7 a6 6 0 0 1 9 7 z" fill="#ff4d9d" />
            </>
          ) : (
            <>
              <circle cx="56" cy="13" r="11" fill="url(#xeno-luz)" className="xeno-chispa" />
              <circle cx="144" cy="13" r="11" fill="url(#xeno-luz)" className="xeno-chispa b" />
            </>
          )}
        </g>

        {/* Cuerpo */}
        <g className="xeno-cuerpo">
          <path d="M66 150 Q62 196 100 200 Q138 196 134 150 Z" fill="url(#xeno-cuerpo)" opacity="0.92" />
          <circle cx="100" cy="172" r="14" fill="url(#xeno-nucleo)" className="xeno-nucleo" />
          <path className="xeno-brazo izq" d="M68 158 Q46 166 40 184" stroke="#3ee6c8" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path className="xeno-brazo der" d="M132 158 Q156 150 164 132" stroke="#3ee6c8" strokeWidth="9" fill="none" strokeLinecap="round" />
          {atuendo === "corbata" && <path d="M100 150 l-7 6 l4 26 l3 6 l3 -6 l4 -26 z" fill="#8b5cf6" />}
          {atuendo === "pelota" && (
            <g transform="translate(40 186)">
              <circle r="12" fill="#fff" />
              <path d="M0 -5 l5 3 l-2 6 h-6 l-2 -6 z" fill="#070816" />
            </g>
          )}
        </g>

        {/* Cabeza de cristal */}
        <g className="xeno-cabeza">
          <path d="M100 38 C150 38 172 76 166 110 C160 142 132 158 100 158 C68 158 40 142 34 110 C28 76 50 38 100 38 Z" fill="url(#xeno-piel)" />
          <path d="M62 66 Q80 50 104 50" stroke="rgba(255,255,255,0.7)" strokeWidth="6" fill="none" strokeLinecap="round" />
          {/* Ojos */}
          <g className="xeno-ojos">
            <ellipse cx="76" cy="104" rx="17" ry="21" fill="#070816" />
            <ellipse cx="124" cy="104" rx="17" ry="21" fill="#070816" />
            <circle cx="82" cy="96" r="6" fill="#fff" />
            <circle cx="130" cy="96" r="6" fill="#fff" />
            <circle cx="72" cy="112" r="2.6" fill="#22d3ee" />
            <circle cx="120" cy="112" r="2.6" fill="#22d3ee" />
          </g>
          <ellipse cx="56" cy="128" rx="8" ry="5" fill="#ff4d9d" opacity="0.45" />
          <ellipse cx="144" cy="128" rx="8" ry="5" fill="#ff4d9d" opacity="0.45" />
          <path className="xeno-boca" d="M88 134 Q100 144 112 134" stroke="#070816" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>

        <Atuendo tipo={atuendo} />
      </svg>
    </div>
  );
}

function Atuendo({ tipo }) {
  switch (tipo) {
    case "gorro":
      return (
        <g className="xeno-atuendo">
          <path d="M52 66 Q70 14 128 22 Q156 28 172 58 L160 64 Q134 44 108 50 Q76 52 60 74 Z" fill="#ef4444" />
          <path d="M46 70 Q100 40 160 60" stroke="#fff" strokeWidth="13" fill="none" strokeLinecap="round" />
          <circle cx="174" cy="60" r="10" fill="#fff" />
          <circle cx="98" cy="30" r="2.5" fill="#fff" opacity="0.8" />
          <circle cx="126" cy="36" r="2" fill="#fff" opacity="0.7" />
        </g>
      );
    case "lentes":
      return (
        <g className="xeno-atuendo">
          <rect x="54" y="88" width="42" height="30" rx="10" fill="rgba(255,176,32,0.35)" stroke="#ffb020" strokeWidth="4" />
          <rect x="104" y="88" width="42" height="30" rx="10" fill="rgba(255,176,32,0.35)" stroke="#ffb020" strokeWidth="4" />
          <path d="M96 100 h8" stroke="#ffb020" strokeWidth="4" />
          <text x="100" y="34" textAnchor="middle" fontSize="22" fontWeight="800" fill="#ffb020" fontFamily="Sora Variable, sans-serif">2027</text>
        </g>
      );
    case "chullo":
      return (
        <g className="xeno-atuendo">
          <path d="M48 76 Q54 30 100 28 Q146 30 152 76 Z" fill="#dc2626" />
          <path d="M52 62 H148" stroke="#fff" strokeWidth="8" strokeDasharray="10 6" />
          <path d="M50 76 L40 112 M150 76 L160 112" stroke="#dc2626" strokeWidth="8" strokeLinecap="round" />
          <circle cx="40" cy="116" r="6" fill="#fff" />
          <circle cx="160" cy="116" r="6" fill="#fff" />
          <circle cx="100" cy="24" r="9" fill="#fff" />
        </g>
      );
    case "calabaza":
      return (
        <g className="xeno-atuendo">
          <ellipse cx="100" cy="42" rx="34" ry="20" fill="#f97316" />
          <path d="M100 22 q4 -12 12 -14" stroke="#16a34a" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M88 40 l5 -6 l5 6 z M104 40 l5 -6 l5 6 z M86 50 q14 8 28 0" fill="#070816" stroke="#070816" strokeWidth="2" />
        </g>
      );
    case "flor":
      return (
        <g className="xeno-atuendo" transform="translate(146 62)">
          {[0, 72, 144, 216, 288].map((g) => (
            <ellipse key={g} cx="0" cy="-11" rx="7" ry="11" fill="#ff4d9d" transform={`rotate(${g})`} />
          ))}
          <circle r="6" fill="#ffb020" />
        </g>
      );
    default:
      return null;
  }
}
