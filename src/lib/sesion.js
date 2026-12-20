export const getToken = () => localStorage.getItem("token");
export const getRol = () => localStorage.getItem("rol");
export const getCorreo = () => localStorage.getItem("correo");
export const estaLogueado = () => Boolean(getToken());
export const esAdmin = () => getRol() === "ADMIN";

export function guardarSesion({ token, rol, correo }) {
  localStorage.setItem("token", token);
  localStorage.setItem("rol", rol);
  localStorage.setItem("correo", correo);
}

export function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("rol");
  localStorage.removeItem("correo");
}
