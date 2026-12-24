import { describe, it, expect } from "vitest";
import { derivarGanador, rondaEnOLuegoDe, fechaDeRonda, textoParticipantes, sha256Hex } from "../verificacion";

// Vector fijo compartido con el backend (VerificacionTest en sorteos-api).
const VECTOR = {
  sorteoId: 7,
  numeros: [0, 3, 5, 8, 13, 21, 34, 55, 89, 144],
  aleatoriedad: "9e8c1d6b4a2f0e3c5b7a9d1f2e4c6b8a0d2f4e6c8b1a3d5f7e9c0b2a4d6f8e1c",
  rondaFaro: 12345678,
};

describe("lecherazos-v1", () => {
  it("arma el texto de participantes sin salto final", () => {
    expect(textoParticipantes(7, [1, 2])).toBe("lecherazos-v1|participantes|7\n1\n2");
  });

  it("deriva siempre el mismo ganador para el vector fijo", async () => {
    const r = await derivarGanador(VECTOR);
    expect(r.hashParticipantes).toBe(await sha256Hex(textoParticipantes(7, VECTOR.numeros)));
    expect(r).toEqual({
      hashParticipantes: "914b37ec43e52cfdfcb569c31452f51175197609bd2e5e9e8faacaba958c7f1d",
      intentos: 1,
      indice: 5,
      numeroGanador: 21,
    });
  });

  it("ronda y fecha son inversas", () => {
    const r = rondaEnOLuegoDe(new Date("2026-12-24T20:00:00Z"));
    expect(rondaEnOLuegoDe(fechaDeRonda(r))).toBe(r);
  });

  it("reparte de forma pareja (sin sesgo visible)", async () => {
    const numeros = [1, 2, 3];
    const cuenta = { 1: 0, 2: 0, 3: 0 };
    for (let i = 0; i < 300; i++) {
      const aleatoriedad = await sha256Hex(`semilla-${i}`);
      const { numeroGanador } = await derivarGanador({ sorteoId: 1, numeros, aleatoriedad, rondaFaro: i });
      cuenta[numeroGanador]++;
    }
    Object.values(cuenta).forEach((c) => expect(c).toBeGreaterThan(70));
  });
});
