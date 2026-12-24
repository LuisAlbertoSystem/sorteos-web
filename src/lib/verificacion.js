/**
 * Sorteo verificable «lecherazos-v1», recalculado en el navegador.
 *
 * La idea, en simple: al cerrar las ventas se congela la lista de números vendidos y se anuncia
 * una ronda futura del faro público drand. Nadie (ni nosotros) sabe qué valor va a salir en esa
 * ronda. Cuando sale, el ganador se calcula con una fórmula pública a partir de ese valor y de la
 * lista congelada. Cualquiera puede repetir la cuenta: eso hace esta página.
 *
 * Tiene que coincidir byte a byte con el backend (docs/CONTRATO-V2.md del repo sorteos-api).
 */

export const FARO = {
  cadena: "52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971",
  genesis: 1692803367, // segundos UNIX
  periodo: 3,
  dst: "BLS_SIG_BLS12381G1_XMD:SHA-256_SSWU_RO_NUL_",
  clavePublica:
    "83cf0f2896adee7eb8b5f01fcad3912212c437e0073e911fb90022d3e760183c8c4b450b6a0a6c3ac6a5776a2d1064510d1fec758c921cc22b0e17e63aaf4bcb5ed66304de9cf809bd274ca73bab4af5a6e9c76a4bc09e76eae8991ef5ece45a",
  puntos: ["https://api.drand.sh", "https://api2.drand.sh", "https://drand.cloudflare.com"],
};

const codificador = new TextEncoder();

export function hexABytes(hex) {
  const limpio = (hex || "").trim().toLowerCase();
  if (limpio.length % 2 !== 0 || /[^0-9a-f]/.test(limpio)) throw new Error("Hexadecimal inválido");
  const bytes = new Uint8Array(limpio.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(limpio.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

export function bytesAHex(bytes) {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(entrada) {
  const datos = typeof entrada === "string" ? codificador.encode(entrada) : entrada;
  return bytesAHex(await crypto.subtle.digest("SHA-256", datos));
}

/** Primera ronda del faro emitida en el instante t o después. */
export function rondaEnOLuegoDe(fecha) {
  const segundos = Math.ceil(new Date(fecha).getTime() / 1000);
  if (segundos <= FARO.genesis) return 1;
  return Math.ceil((segundos - FARO.genesis) / FARO.periodo) + 1;
}

/** Instante en que se emite una ronda. */
export function fechaDeRonda(ronda) {
  return new Date((FARO.genesis + (ronda - 1) * FARO.periodo) * 1000);
}

export function textoParticipantes(sorteoId, numeros) {
  return `lecherazos-v1|participantes|${sorteoId}\n${numeros.join("\n")}`;
}

/**
 * Deriva el índice ganador. Usamos «rechazo de módulo» para que todos los números tengan
 * exactamente la misma probabilidad: si el valor cae en la franja final que haría trampa, se
 * prueba el siguiente intento.
 */
export async function derivarGanador({ sorteoId, numeros, aleatoriedad, rondaFaro }) {
  if (!numeros.length) throw new Error("No hay participantes");
  const hashParticipantes = await sha256Hex(textoParticipantes(sorteoId, numeros));
  const clave = await crypto.subtle.importKey(
    "raw",
    hexABytes(aleatoriedad),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const n = BigInt(numeros.length);
  const dos256 = 1n << 256n;
  const limite = dos256 - (dos256 % n);
  for (let intento = 0; intento < 1000; intento++) {
    const mensaje = `lecherazos-v1|${sorteoId}|${hashParticipantes}|${rondaFaro}|${intento}`;
    const firma = await crypto.subtle.sign("HMAC", clave, codificador.encode(mensaje));
    const x = BigInt("0x" + bytesAHex(firma));
    if (x < limite) {
      const indice = Number(x % n);
      return { hashParticipantes, intentos: intento + 1, indice, numeroGanador: numeros[indice] };
    }
  }
  throw new Error("No se pudo derivar el ganador");
}

/** Pide una ronda directamente al faro, sin pasar por nuestro servidor. */
export async function pedirRonda(ronda) {
  let ultimoError;
  for (const punto of FARO.puntos) {
    try {
      const res = await fetch(`${punto}/${FARO.cadena}/public/${ronda}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const cuerpo = await res.json();
      if (cuerpo.round !== ronda) throw new Error("El faro respondió otra ronda");
      return { ronda: cuerpo.round, aleatoriedad: cuerpo.randomness, firma: cuerpo.signature, punto };
    } catch (e) {
      ultimoError = e;
    }
  }
  throw new Error(`El faro no respondió: ${ultimoError?.message || "sin conexión"}`);
}

/** Verifica la firma BLS del faro con su clave pública. Carga la librería solo cuando hace falta. */
export async function verificarFirma({ ronda, firma }) {
  const { bls12_381 } = await import("@noble/curves/bls12-381.js");
  const buf = new Uint8Array(8);
  new DataView(buf.buffer).setBigUint64(0, BigInt(ronda), false);
  const mensaje = hexABytes(await sha256Hex(buf));
  try {
    const corta = bls12_381.shortSignatures;
    const punto = corta.hash(mensaje, FARO.dst);
    return corta.verify(hexABytes(firma), punto, hexABytes(FARO.clavePublica));
  } catch {
    return false;
  }
}
