import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import useAuthStore from "@/stores/user-store";
import PasswordForm from "./password-form";

/**
 * The only page for someone still using the default password from their email.
 * ProtectedRoute sends them here, so it must not load any data.
 */
export default function NewPasswordPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const mustChangePassword = useAuthStore((state) => state.mustChangePassword);
  const setMustChangePassword = useAuthStore(
    (state) => state.setMustChangePassword,
  );
  const logout = useAuthStore((state) => state.reset);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  // Also the way out after a successful change; the token stays valid.
  if (!mustChangePassword) return <Navigate to="/dashboard" replace />;

  return (
    <div className="relative">
      <Button
        type="button"
        variant="link"
        label="Sign out"
        onClick={logout}
        className="absolute right-4 top-4 z-10"
      />
      <PasswordForm
        title="Create your new password"
        description="You signed in with a default password. Create your own to continue."
        currentLabel="Default password"
        onSuccess={() => setMustChangePassword(false)}
      />
    </div>
  );
}
