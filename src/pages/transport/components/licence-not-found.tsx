import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import { getErrorMessage } from "@/lib/api-error";

/**
 * 404 "Vehicle licence not found" or 403 "You can only view your own
 * licences", with the API's message and a way back.
 */
export default function LicenceNotFound({ error }: { error: unknown }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <SearchX className="mb-4 h-12 w-12 text-slate-400" />
      <h1 className="text-xl font-bold text-slate-900">Licence not found</h1>
      <p className="mt-2 text-slate-600">
        {getErrorMessage(error, "Vehicle licence not found")}
      </p>
      <Link
        to="/vehicle-licence"
        className="mt-6 font-semibold text-blue-600 underline"
      >
        Back to my licences
      </Link>
    </div>
  );
}
