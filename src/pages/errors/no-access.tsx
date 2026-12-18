import { ShieldX } from "lucide-react";
import { Link } from "react-router-dom";

export default function NoAccessPage() {
  return (
    <div className="flex flex-col items-center space-y-4 px-4 py-24 text-center">
      <ShieldX size={56} className="text-red-600" />
      <h1 className="text-2xl font-bold text-slate-900">
        You do not have access to this page
      </h1>
      <p className="max-w-md text-slate-500">
        If you need it for your work, ask a super admin to give you access.
      </p>
      <Link to="/dashboard" className="text-blue-600 underline">
        Go to the dashboard
      </Link>
    </div>
  );
}
