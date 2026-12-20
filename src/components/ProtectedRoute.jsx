import { Navigate, useLocation } from "react-router-dom";
import { estaLogueado, getRol } from "../lib/sesion";

function ProtectedRoute({ children, rolRequerido }) {
  const location = useLocation();

  if (!estaLogueado()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (rolRequerido && getRol() !== rolRequerido) {
    return <Navigate to="/sorteos" replace />;
  }
  return children;
}

export default ProtectedRoute;
