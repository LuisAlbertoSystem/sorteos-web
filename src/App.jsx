import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Sorteos from "./pages/Sorteos";
import MisBoletos from "./pages/MisBoletos";
import AdminSorteos from "./pages/admin/AdminSorteos";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import Registro from "./pages/Registro";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/sorteos" element={<Sorteos />} />
        <Route
          path="/mis-boletos"
          element={
            <ProtectedRoute>
              <MisBoletos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute rolRequerido="ADMIN">
              <AdminSorteos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/usuarios"
          element={
            <ProtectedRoute rolRequerido="ADMIN">
              <AdminUsuarios />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;