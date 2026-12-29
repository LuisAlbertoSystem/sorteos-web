import { Suspense, lazy, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Barra from "./components/Barra";
import ProtectedRoute from "./components/ProtectedRoute";
import Inicio from "./pages/Inicio";
const SorteoDetalle = lazy(() => import("./pages/SorteoDetalle"));
const Verificar = lazy(() => import("./pages/Verificar"));
const Ganadores = lazy(() => import("./pages/Ganadores"));
import Sala from "./pages/Sala";
const MisNumeros = lazy(() => import("./pages/MisNumeros"));
const Entrar = lazy(() => import("./pages/Entrar"));
const Registro = lazy(() => import("./pages/Registro"));
const Recuperar = lazy(() => import("./pages/Recuperar"));
const Cuenta = lazy(() => import("./pages/Cuenta"));
const Bases = lazy(() => import("./pages/Textos").then((m) => ({ default: m.Bases })));
const Privacidad = lazy(() => import("./pages/Textos").then((m) => ({ default: m.Privacidad })));
const ComoFunciona = lazy(() => import("./pages/Textos").then((m) => ({ default: m.ComoFunciona })));
const Pulso = lazy(() => import("./pages/admin/Pulso"));
const AdminSorteos = lazy(() => import("./pages/admin/AdminSorteos"));
const AdminPagos = lazy(() => import("./pages/admin/AdminPagos"));
const AdminUsuarios = lazy(() => import("./pages/admin/AdminUsuarios"));
const AdminFinanzas = lazy(() => import("./pages/admin/Finanzas"));
const AdminConfiguracion = lazy(() => import("./pages/admin/AdminConfiguracion"));
const AdminEnVivo = lazy(() => import("./pages/admin/AdminEnVivo"));
import Codigo from "./pages/Codigo";
const Tv = lazy(() => import("./pages/Tv"));
import Ambiente from "./components/Ambiente";

// Lo que abre quien llega desde el QR (inicio, código y sala) va en el primer archivo; lo demás se
// descarga solo cuando se visita, para que la primera carga en un celular modesto sea rápida.
const admin = (el) => <ProtectedRoute rolRequerido="ADMIN">{el}</ProtectedRoute>;
const conSesion = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      {!pathname.startsWith("/tv") && <Ambiente decoracion={!pathname.startsWith("/admin")} />}
      {/* La sala en vivo y la transmisión van a pantalla completa, sin barras */}
      {!pathname.startsWith("/admin") && !pathname.startsWith("/tv") && !pathname.endsWith("/en-vivo") && <Barra />}
      <Suspense fallback={<div className="cargando-pagina" aria-busy="true" />}>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/sorteos" element={<Navigate to="/" replace />} />
        <Route path="/sorteos/:id" element={<SorteoDetalle />} />
        <Route path="/sorteos/:id/verificar" element={<Verificar />} />
        <Route path="/sorteos/:id/en-vivo" element={<Sala />} />
        <Route path="/ganadores" element={<Ganadores />} />
        <Route path="/j" element={<Codigo />} />
        <Route path="/j/:codigo" element={<Codigo />} />
        <Route path="/tv" element={<Tv />} />
        <Route path="/tv/:id" element={<Tv />} />
        <Route path="/mis-numeros" element={conSesion(<MisNumeros />)} />
        <Route path="/mis-boletos" element={<Navigate to="/mis-numeros" replace />} />
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/login" element={<Navigate to="/entrar" replace />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route path="/cuenta" element={conSesion(<Cuenta />)} />
        <Route path="/bases" element={<Bases />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/como-funciona" element={<ComoFunciona />} />

        <Route path="/admin" element={admin(<Pulso />)} />
        <Route path="/admin/en-vivo" element={admin(<AdminEnVivo />)} />
        <Route path="/admin/sorteos" element={admin(<AdminSorteos />)} />
        <Route path="/admin/pagos" element={admin(<AdminPagos />)} />
        <Route path="/admin/usuarios" element={admin(<AdminUsuarios />)} />
        <Route path="/admin/finanzas" element={admin(<AdminFinanzas />)} />
        <Route path="/admin/configuracion" element={admin(<AdminConfiguracion />)} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </>
  );
}

export default App;
