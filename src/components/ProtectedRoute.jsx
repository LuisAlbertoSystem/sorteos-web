import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, rolRequerido }) {
  const token = localStorage.getItem("token");
  const rol = localStorage.getItem("rol");

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (rolRequerido && rol !== rolRequerido) {
    return <Navigate to="/sorteos" />;
  }

  return children;
}

export default ProtectedRoute;