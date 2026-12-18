import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-error";
import { isLocationError } from "@/lib/location";

/**
 * Shows why a submission failed. A message about the chosen LGA or ward also
 * stays beside the Location section. The form keeps what was entered.
 */
export default function useSubmitError() {
  const [locationError, setLocationError] = useState("");

  return {
    locationError,
    clear: () => setLocationError(""),
    show: (error: unknown) => {
      const message = getErrorMessage(
        error,
        "Submission failed. Please check your inputs.",
      );
      if (isLocationError(message)) setLocationError(message);
      toast.error(message);
    },
  };
}
