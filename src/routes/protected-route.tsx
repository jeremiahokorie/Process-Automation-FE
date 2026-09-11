// // import  { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "@/stores/user-store";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);

  const isAdminPath =
    location.pathname.startsWith("/users") ||
    location.pathname.startsWith("/mda") ||
    location.pathname.startsWith("/all-business") ||
    location.pathname.startsWith("/asepa-table") ||
    location.pathname.startsWith("/ministries") ||
    location.pathname.startsWith("/reporting") ||
    location.pathname.startsWith("/inspection") ||
    location.pathname.startsWith("/roles") ||
    location.pathname.startsWith("/lga-wards");

  const isWardLeaderOnlyPath = location.pathname.startsWith("/wards/submit");
  const isRepresentativeOnlyPath =
    location.pathname.startsWith("/wards/dashboard");

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role === "USER" && isAdminPath) {
    return <Navigate to="/dashboard" replace />;
  }

  if (isWardLeaderOnlyPath && role !== "USER") {
    return <Navigate to="/dashboard" replace />;
  }

  if (isRepresentativeOnlyPath && role !== "SUPERADMIN") {
    return <Navigate to="/dashboard" replace />;
  }
  // if (!isAuthenticated) {
  // <Navigate to="/login" state={{ from: location }} replace />;
  // }

  return children;
}

export default ProtectedRoute;
