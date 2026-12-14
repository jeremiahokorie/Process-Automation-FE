// // import  { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "@/stores/user-store";
import useUserRoles from "@/hooks/use-user-roles";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const { canManageFees } = useUserRoles();

  const isAdminPath =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/users") ||
    location.pathname.startsWith("/mda") ||
    location.pathname.startsWith("/all-business") ||
    location.pathname.startsWith("/asepa-table") ||
    location.pathname.startsWith("/ministries") ||
    location.pathname.startsWith("/inspection") ||
    location.pathname.startsWith("/roles") ||
    location.pathname.startsWith("/lga-wards") ||
    location.pathname.startsWith("/reporting");


  const isWardLeaderOnlyPath = location.pathname.startsWith("/wards/submit");
  const isRepresentativeOnlyPath =
    location.pathname.startsWith("/wards/dashboard");

  const isWardActivityPath = isWardLeaderOnlyPath || isRepresentativeOnlyPath;
  const canAccessWardActivity = ["WARD_LEADER", "ADMIN", "SUPERADMIN"].includes(role);


  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role === "USER" && isAdminPath) {
    return <Navigate to="/dashboard" replace />;
  }
  
  if (location.pathname.startsWith("/revenue") && !canManageFees) {
    return <Navigate to="/dashboard" replace />;
  }

  if (isWardActivityPath && !canAccessWardActivity) {
    return <Navigate to="/dashboard" replace />;
  }
  // if (!isAuthenticated) {
  // <Navigate to="/login" state={{ from: location }} replace />;
  // }

  return children;
}

export default ProtectedRoute;
