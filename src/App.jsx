import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Barra from "./components/Barra";
import ProtectedRoute from "./components/ProtectedRoute";
import Inicio from "./pages/Inicio";
import SorteoDetalle from "./pages/SorteoDetalle";
import Verificar from "./pages/Verificar";
import Sala from "./pages/Sala";
import MisNumeros from "./pages/MisNumeros";
import Entrar from "./pages/Entrar";
import Registro from "./pages/Registro";
import Recuperar from "./pages/Recuperar";
import Cuenta from "./pages/Cuenta";
import { Bases, Privacidad, ComoFunciona } from "./pages/Textos";
import Pulso from "./pages/admin/Pulso";
import AdminSorteos from "./pages/admin/AdminSorteos";
import AdminPagos from "./pages/admin/AdminPagos";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import AdminFinanzas from "./pages/admin/Finanzas";
import AdminConfiguracion from "./pages/admin/AdminConfiguracion";
import AdminEnVivo from "./pages/admin/AdminEnVivo";
import Codigo from "./pages/Codigo";
import Tv from "./pages/Tv";
import Ambiente from "./components/Ambiente";

const admin = (el) => <ProtectedRoute rolRequerido="ADMIN">{el}</ProtectedRoute>;
const conSesion = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      {!pathname.startsWith("/tv") && <Ambiente decoracion={!pathname.startsWith("/admin")} />}
      {!pathname.startsWith("/admin") && !pathname.startsWith("/tv") && <Barra />}
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/sorteos" element={<Navigate to="/" replace />} />
        <Route path="/sorteos/:id" element={<SorteoDetalle />} />
        <Route path="/sorteos/:id/verificar" element={<Verificar />} />
        <Route path="/sorteos/:id/en-vivo" element={<Sala />} />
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
    </>
  );
}

export default App;
