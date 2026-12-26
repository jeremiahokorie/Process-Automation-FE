import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { VEHICLE_LICENCE_URL } from "./urls";

interface IProps {
  formData: FormData;
  /** Renew this licence; leave out to apply. */
  renewId?: number;
}

/**
 * Applies for, or renews, a licence: a JSON `data` part plus one part per
 * document. Resolves with the response body, whose `data.payment` leads to
 * the payment step.
 */
export default function useSubmitVehicleLicence() {
  return useMutation({
    mutationFn: async ({ formData, renewId }: IProps) => {
      const url = renewId
        ? `${VEHICLE_LICENCE_URL}/${renewId}/renew`
        : `${VEHICLE_LICENCE_URL}/apply`;
      const res = await AuthHTTP.post(url, formData);
      return res.data;
    },
  });
}
