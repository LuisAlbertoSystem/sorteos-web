import axios from "axios";
import { cerrarSesion } from "../lib/sesion";

// Por defecto, el mismo origen: nginx (producción) y Vite (desarrollo) pasan /api y /uploads al backend.
export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "";

const api = axios.create({ baseURL: `${API_ORIGIN}/api`, timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si la sesión venció (o se cambió la contraseña en otro equipo), la cerramos con calma.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("token")) {
      cerrarSesion();
      if (!window.location.pathname.startsWith("/entrar")) {
        const volver = encodeURIComponent(window.location.pathname);
        window.location.href = `/entrar?volver=${volver}&vencida=1`;
      }
    }
    return Promise.reject(err);
  }
);

/** Convierte una ruta del backend (/uploads/...) en URL completa. */
export const archivoUrl = (ruta) => (ruta ? `${API_ORIGIN}${ruta}` : null);

export default api;
