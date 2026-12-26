import { AlertTriangle, Clock } from "lucide-react";
import type { VehicleLicence } from "@/api/transport/types";
import { expiryState } from "@/lib/vehicle-licence";

/** "Expired" or "Expires soon" for an approved licence; nothing otherwise. */
export default function ExpiryBadge({
  licence,
}: {
  licence: Pick<VehicleLicence, "expired" | "expiresAt" | "status">;
}) {
  const state = expiryState(licence);
  if (state === "expired") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">
        <AlertTriangle size={12} />
        Expired
      </span>
    );
  }
  if (state === "soon") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
        <Clock size={12} />
        Expires soon
      </span>
    );
  }
  return null;
}
