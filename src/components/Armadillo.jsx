/** Mascota y logo de Lecherazos: un armadillo de la suerte. */
function Armadillo({ size = 36, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`armadillo ${className}`}
      role="img"
      aria-label="Armadillo de la suerte, logo de Lecherazos"
    >
      <defs>
        <linearGradient id="arm-shell" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff4d9d" />
          <stop offset="55%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="arm-legs" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c5cf0" />
          <stop offset="100%" stopColor="#3b2a8a" />
        </linearGradient>
      </defs>

      {/* Estrella de la suerte */}
      <path d="M160 18 L165 30 L178 32 L168 40 L171 53 L160 46 L149 53 L152 40 L142 32 L155 30 Z" fill="#ffb020" />

      {/* Cola */}
      <path d="M168 122 L196 112 L172 134 Z" fill="#5b3fd1" />

      {/* Patas */}
      <rect x="56" y="124" width="16" height="30" rx="8" fill="url(#arm-legs)" />
      <rect x="84" y="126" width="16" height="30" rx="8" fill="url(#arm-legs)" />
      <rect x="120" y="126" width="16" height="30" rx="8" fill="url(#arm-legs)" />
      <rect x="146" y="124" width="16" height="30" rx="8" fill="url(#arm-legs)" />

      {/* Caparazón con bandas */}
      <path d="M42 124 Q40 52 110 50 Q178 52 170 124 Z" fill="url(#arm-shell)" />
      <path d="M50 96 Q106 74 162 96" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="4" strokeLinecap="round" />
      <path d="M50 110 Q106 90 164 110" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="4" strokeLinecap="round" />
      <path d="M72 70 Q94 62 110 60" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="4" strokeLinecap="round" />
      <path d="M106 60 L106 124" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />

      {/* Panza */}
      <path d="M46 122 Q106 136 168 122 Q160 134 106 140 Q52 138 46 122 Z" fill="#ffe9d6" />

      {/* Cabeza */}
      <circle cx="40" cy="98" r="28" fill="#5b3fd1" />
      <path d="M24 84 Q34 66 52 76 Q44 84 30 88 Z" fill="#22d3ee" />
      <ellipse cx="22" cy="106" rx="14" ry="10" fill="#ffe9d6" />
      <circle cx="18" cy="106" r="3" fill="#3b2a8a" />
      <circle cx="30" cy="106" r="3" fill="#3b2a8a" />
      <circle cx="46" cy="92" r="7" fill="#fff" />
      <circle cx="48" cy="92" r="3.6" fill="#120c33" />
      <circle cx="49.5" cy="90.5" r="1.2" fill="#fff" />
      <circle cx="42" cy="104" r="3" fill="#ff4d9d" opacity="0.7" />
    </svg>
  );
}

export default Armadillo;
