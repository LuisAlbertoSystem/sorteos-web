import axios from "axios";
import { cerrarSesion } from "../lib/sesion";

// Origen del backend (sin /api). Se puede cambiar con VITE_API_ORIGIN.
export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "http://localhost:8080";

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el token venció o es inválido, cerramos sesión limpiamente
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("token")) {
      cerrarSesion();
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

/** Convierte una ruta del backend (/uploads/...) en URL completa. */
export const archivoUrl = (ruta) => (ruta ? `${API_ORIGIN}${ruta}` : null);

export default api;
