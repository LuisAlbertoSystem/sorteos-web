import { describe, expect, it } from "vitest";
import { chipEstado } from "../chips";

describe("chip de estado", () => {
  it("abierta o cerrando es «En vivo»", () => {
    expect(chipEstado("ACTIVO").tipo).toBe("vivo");
    expect(chipEstado("CERRADO").tipo).toBe("vivo");
  });
  it("con resultado es «Resultado», salvo mientras corre la función", () => {
    expect(chipEstado("FINALIZADO").tipo).toBe("resultado");
    expect(chipEstado("FINALIZADO", true).tipo).toBe("vivo");
  });
  it("cancelada no muestra chip de estado", () => {
    expect(chipEstado("CANCELADO")).toBeNull();
  });
});
