import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Recuperar from "./pages/Recuperar";
import Cuenta from "./pages/Cuenta";
import AdminFinanzas from "./pages/admin/Finanzas";
import Sorteos from "./pages/Sorteos";
import SorteoDetalle from "./pages/SorteoDetalle";
import MisBoletos from "./pages/MisBoletos";
import Dashboard from "./pages/admin/Dashboard";
import AdminSorteos from "./pages/admin/AdminSorteos";
import AdminPagos from "./pages/admin/AdminPagos";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import AdminConfiguracion from "./pages/admin/AdminConfiguracion";

function App() {
  const { pathname } = useLocation();
  const esAdminArea = pathname.startsWith("/admin");

  return (
    <>
      <div className="orbs" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      {!esAdminArea && <Navbar />}

      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route path="/sorteos" element={<Sorteos />} />
        <Route path="/sorteos/:id" element={<SorteoDetalle />} />
        <Route
          path="/mis-boletos"
          element={
            <ProtectedRoute>
              <MisBoletos />
            </ProtectedRoute>
          }
        />

        <Route path="/admin" element={<ProtectedRoute rolRequerido="ADMIN"><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/sorteos" element={<ProtectedRoute rolRequerido="ADMIN"><AdminSorteos /></ProtectedRoute>} />
        <Route path="/admin/pagos" element={<ProtectedRoute rolRequerido="ADMIN"><AdminPagos /></ProtectedRoute>} />
        <Route path="/admin/finanzas" element={<ProtectedRoute rolRequerido="ADMIN"><AdminFinanzas /></ProtectedRoute>} />
        <Route path="/cuenta" element={<ProtectedRoute><Cuenta /></ProtectedRoute>} />
        <Route path="/admin/usuarios" element={<ProtectedRoute rolRequerido="ADMIN"><AdminUsuarios /></ProtectedRoute>} />
        <Route path="/admin/configuracion" element={<ProtectedRoute rolRequerido="ADMIN"><AdminConfiguracion /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
