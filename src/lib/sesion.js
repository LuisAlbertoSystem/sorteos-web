// La sesión vive en localStorage. Avisamos con un evento para que la barra se actualice sola.
const CLAVES = ["token", "rol", "correo", "nombre"];

export const getToken = () => localStorage.getItem("token");
export const getRol = () => localStorage.getItem("rol");
export const getCorreo = () => localStorage.getItem("correo");
export const getNombre = () => localStorage.getItem("nombre");
export const estaLogueado = () => Boolean(getToken());
export const esAdmin = () => getRol() === "ADMIN";

const avisar = () => window.dispatchEvent(new Event("sesion"));

export function guardarSesion({ token, rol, correo, nombre }) {
  localStorage.setItem("token", token);
  localStorage.setItem("rol", rol);
  localStorage.setItem("correo", correo);
  if (nombre) localStorage.setItem("nombre", nombre);
  avisar();
}

export function cerrarSesion() {
  CLAVES.forEach((c) => localStorage.removeItem(c));
  avisar();
}
