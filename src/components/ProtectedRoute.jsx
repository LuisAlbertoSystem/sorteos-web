import { Navigate, useLocation } from "react-router-dom";
import { useSesion } from "../lib/hooks";

function ProtectedRoute({ children, rolRequerido }) {
  const location = useLocation();
  const { logueado, admin } = useSesion();

  if (!logueado) return <Navigate to={`/entrar?volver=${encodeURIComponent(location.pathname)}`} replace />;
  if (rolRequerido === "ADMIN" && !admin) return <Navigate to="/" replace />;
  return children;
}

export default ProtectedRoute;
