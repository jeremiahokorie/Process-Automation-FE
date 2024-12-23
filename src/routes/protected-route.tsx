// import  { useEffect } from "react";
import {
  Navigate,
  useLocation,
  //   useNavigate,
} from "react-router-dom";
// import useAuthStore from "@/stores/user-store";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  //   const navigate = useNavigate();
  const location = useLocation();
  // const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  //   useEffect(() => {
  //     if (!isAuthenticated) {
  //       navigate("/", { replace: true });
  //     }
  //   }, [navigate, isAuthenticated]);

  // if (!isAuthenticated) {
  //   return <Navigate to="/login" state={{ from: location }} replace />;
  // }
  // if (!isAuthenticated) {
  <Navigate to="/login" state={{ from: location }} replace />;
  // }

  return children;
}

export default ProtectedRoute;
