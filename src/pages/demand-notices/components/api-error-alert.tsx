import { Link } from "react-router-dom";
import { findNoticeNumber } from "@/lib/demand-notices";

/** The API's message, with a link when it names another notice. */
export default function ApiErrorAlert({
  message,
  searchPath = "/demand-notices",
}: {
  message: string;
  searchPath?: string;
}) {
  if (!message) return null;
  const other = findNoticeNumber(message);
  return (
    <div
      role="alert"
      className="space-y-1 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      <p>{message}</p>
      {other && (
        <Link
          to={`${searchPath}?search=${encodeURIComponent(other)}`}
          className="font-semibold underline"
        >
          Find {other}
        </Link>
      )}
    </div>
  );
}
