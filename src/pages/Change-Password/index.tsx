import { useNavigate } from "react-router-dom";
import PasswordForm from "./password-form";

function ChangePassword() {
  const navigate = useNavigate();
  return (
    <PasswordForm
      onSuccess={() => navigate("/dashboard")}
      onCancel={() => navigate(-1)}
    />
  );
}

export default ChangePassword;
