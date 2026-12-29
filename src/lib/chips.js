/** Estado de cara al público: en vivo, por empezar o resultado. */
export function chipEstado(estado, enFuncion = false) {
  if (estado === "FINALIZADO" && !enFuncion) return { tipo: "resultado", texto: "Resultado" };
  if (estado === "ACTIVO" || estado === "CERRADO" || enFuncion) return { tipo: "vivo", texto: "En vivo" };
  if (estado === "CANCELADO") return null;
  return { tipo: "pronto", texto: "Por empezar" };
}
