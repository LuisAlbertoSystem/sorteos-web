import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/sora";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import "./index.css";
import App from "./App.jsx";
import { ProveedorNotitas } from "./components/ui";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorNotitas>
        <App />
      </ProveedorNotitas>
    </BrowserRouter>
  </StrictMode>
);
