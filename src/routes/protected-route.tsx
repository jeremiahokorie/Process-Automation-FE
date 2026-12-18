// // import  { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "@/stores/user-store";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const mustChangePassword = useAuthStore((state) => state.mustChangePassword);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Before any page loads: the API would refuse all of its requests.
  if (mustChangePassword) {
    return <Navigate to="/new-password" replace />;
  }

  // if (!isAuthenticated) {
  // <Navigate to="/login" state={{ from: location }} replace />;
  // }

  return children;
}

export default ProtectedRoute;
