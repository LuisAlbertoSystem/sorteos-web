import { describe, it, expect } from "vitest";
import { TIEMPOS, duracionFuncion, estadoFuncion, gotasDe, ordenRevelacion, ordinal, porcentaje, probabilidad } from "../lluvia";
import { derivarPosiciones, sha256Hex, textoParticipantesV2 } from "../verificacion";

const VECTOR = {
  sorteoId: 7,
  numeros: [0, 3, 5, 8, 13, 21, 34, 55, 89, 144],
  aleatoriedad: "9e8c1d6b4a2f0e3c5b7a9d1f2e4c6b8a0d2f4e6c8b1a3d5f7e9c0b2a4d6f8e1c",
  rondaFaro: 12345678,
};

describe("lecherazos-v2", () => {
  it("coincide con el vector fijo del backend", async () => {
    const r = await derivarPosiciones({ ...VECTOR, posiciones: 5 });
    expect(r.hashParticipantes).toBe("edefeb1cfb295265eac3001c98c617f591c11485c973f91a49d538f602998fe4");
    expect(r.hashParticipantes).toBe(await sha256Hex(textoParticipantesV2(7, VECTOR.numeros)));
    expect(r.posiciones).toEqual([
      { posicion: 1, indice: 5, numero: 21, intentos: 1 },
      { posicion: 2, indice: 8, numero: 144, intentos: 1 },
      { posicion: 3, indice: 5, numero: 34, intentos: 1 },
      { posicion: 4, indice: 0, numero: 0, intentos: 1 },
      { posicion: 5, indice: 4, numero: 55, intentos: 1 },
    ]);
  });

  it("no repite números y los suplentes no cambian los premios", async () => {
    const todos = await derivarPosiciones({ ...VECTOR, posiciones: 10 });
    expect(new Set(todos.posiciones.map((p) => p.numero)).size).toBe(10);
    const dos = await derivarPosiciones({ ...VECTOR, posiciones: 2 });
    expect(dos.posiciones).toEqual(todos.posiciones.slice(0, 2));
    await expect(derivarPosiciones({ ...VECTOR, posiciones: 11 })).rejects.toThrow();
  });
});

describe("guion de la lluvia", () => {
  it("revela del último premio al primero y luego los suplentes", () => {
    expect(ordenRevelacion(3)).toEqual([3, 2, 1]);
    expect(estadoFuncion(-1, 3, 2).etapa).toBe("espera");
    expect(estadoFuncion(0, 3, 2).etapa).toBe("lluvia");
    const primero = estadoFuncion(TIEMPOS.introMs + 10, 3, 2);
    expect(primero.etapa).toBe("revela");
    expect(primero.foco.posicion).toBe(3);
    const ultimo = estadoFuncion(TIEMPOS.introMs + 2 * TIEMPOS.porPremioMs + 1, 3, 2);
    expect(ultimo.foco.posicion).toBe(1);
    expect(ultimo.reveladas).toEqual([3, 2]);
    const antesSuplentes = estadoFuncion(TIEMPOS.introMs + 3 * TIEMPOS.porPremioMs + 1, 3, 2);
    expect(antesSuplentes).toMatchObject({ etapa: "revela", foco: null, suplentesVisibles: false, reveladas: [3, 2, 1] });
    expect(estadoFuncion(duracionFuncion(3, 2), 3, 2)).toMatchObject({ etapa: "fin", suplentesVisibles: true });
    expect(estadoFuncion(duracionFuncion(1, 0), 1, 0).etapa).toBe("fin");
  });

  it("es una función del tiempo: el mismo instante da lo mismo", () => {
    for (let ms = -2000; ms < duracionFuncion(4, 1) + 2000; ms += 777) {
      expect(estadoFuncion(ms, 4, 1)).toEqual(estadoFuncion(ms, 4, 1));
    }
  });

  it("calcula la probabilidad real sin redondeos engañosos", () => {
    expect(probabilidad(1, 10, 1)).toBeCloseTo(0.1);
    expect(probabilidad(1, 10, 3)).toBeCloseTo(0.3);
    expect(probabilidad(2, 10, 3)).toBeCloseTo(1 - (8 / 10) * (7 / 9) * (6 / 8));
    expect(probabilidad(9, 10, 3)).toBe(1);
    expect(porcentaje(0.0004)).toBe("menos de 0,1 %");
    expect(porcentaje(0.123)).toBe("12 %");
    expect(porcentaje(0.05)).toBe("5,0 %");
    expect(ordinal(1)).toBe("1.er");
    expect(ordinal(2)).toBe("2.º");
  });

  it("cada número es una gota, con muestra si son muchos", () => {
    expect(gotasDe([{ nombre: "Ana M.", numeros: 3 }, { nombre: "Beto R.", numeros: 1 }]).gotas).toHaveLength(4);
    const muchas = gotasDe([{ nombre: "Ana M.", numeros: 500 }]);
    expect(muchas.total).toBe(500);
    expect(muchas.gotas.length).toBe(48);
    expect(gotasDe([{ nombre: "Ana M.", numeros: 2 }])).toEqual(gotasDe([{ nombre: "Ana M.", numeros: 2 }]));
  });
});
