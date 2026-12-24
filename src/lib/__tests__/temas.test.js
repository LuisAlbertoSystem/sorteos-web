import { describe, expect, it } from "vitest";
import { domingo, fechaLima, pascua, temaDeFecha, temaVigente } from "../temas";

const f = (anio, mes, dia) => ({ anio, mes, dia });

describe("motor de temas por temporada", () => {
  it("hoy, 24 de diciembre, es Navidad; el 27 empieza Año Nuevo y el 3 de enero vuelve la identidad normal", () => {
    expect(temaDeFecha(f(2026, 12, 24))).toBe("NAVIDAD");
    expect(temaDeFecha(f(2026, 12, 27))).toBe("ANIO_NUEVO");
    expect(temaDeFecha(f(2027, 1, 2))).toBe("ANIO_NUEVO");
    expect(temaDeFecha(f(2027, 1, 3))).toBe("NINGUNO");
  });

  it("calcula Pascua, el Día de la Madre y el del Padre", () => {
    expect(pascua(2026)).toEqual({ mes: 4, dia: 5 });
    expect(pascua(2027)).toEqual({ mes: 3, dia: 28 });
    expect(domingo(2027, 5, 2)).toBe(9);
    expect(domingo(2027, 6, 3)).toBe(20);
    expect(temaDeFecha(f(2027, 3, 25))).toBe("SEMANA_SANTA");
    expect(temaDeFecha(f(2027, 5, 9))).toBe("DIA_MADRE");
    expect(temaDeFecha(f(2027, 6, 20))).toBe("DIA_PADRE");
    expect(temaDeFecha(f(2027, 7, 28))).toBe("FIESTAS_PATRIAS");
    expect(temaDeFecha(f(2027, 10, 31))).toBe("HALLOWEEN");
    expect(temaDeFecha(f(2027, 2, 14))).toBe("SAN_VALENTIN");
  });

  it("usa la hora de Lima aunque el reloj del celular esté en otra zona", () => {
    // 25 de diciembre 03:00 UTC = 24 de diciembre 22:00 en Lima
    expect(fechaLima(Date.UTC(2026, 11, 25, 3, 0))).toEqual(f(2026, 12, 24));
  });

  it("el anfitrión puede forzar un tema y personalizar la frase; AUTO vuelve al calendario", () => {
    const ms = Date.UTC(2026, 11, 24, 15);
    expect(temaVigente({ tema: "AUTO" }, ms).id).toBe("NAVIDAD");
    expect(temaVigente({ tema: "DEPORTES" }, ms).id).toBe("DEPORTES");
    expect(temaVigente({ tema: "NINGUNO" }, ms).id).toBe("NINGUNO");
    expect(temaVigente({ tema: "AUTO", temaTexto: "Navidad con XENO" }, ms).frase).toBe("Navidad con XENO");
    expect(temaVigente(null, ms).id).toBe("NAVIDAD");
  });
});
