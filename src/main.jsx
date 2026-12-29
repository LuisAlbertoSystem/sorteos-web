import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/sora";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import "./index.css";
import App from "./App.jsx";
import { ProveedorNotitas } from "./components/ui";

// Tras publicar una versión nueva, una pestaña abierta con la anterior pide archivos que ya no
// existen. Se recarga una sola vez (a lo más cada 30 s) para traer la versión vigente.
window.addEventListener("vite:preloadError", (e) => {
  try {
    const ultima = Number(sessionStorage.getItem("lz-recarga") || 0);
    if (Date.now() - ultima < 30000) return;
    sessionStorage.setItem("lz-recarga", String(Date.now()));
  } catch { /* sin almacenamiento: igual se recarga */ }
  e.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorNotitas>
        <App />
      </ProveedorNotitas>
    </BrowserRouter>
  </StrictMode>
);
