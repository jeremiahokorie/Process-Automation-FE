import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { VEHICLE_LICENCE_URL } from "./urls";
import { VehicleLicenceDecision } from "./types";

/** Marks a licence as reviewed, rejects it or gives final approval. */
export default function useDecideVehicleLicence() {
  return useMutation({
    mutationFn: async ({
      id,
      decision,
      comment,
    }: {
      id: number;
      decision: VehicleLicenceDecision;
      comment: string;
    }) => {
      const res = await AuthHTTP.put(
        `${VEHICLE_LICENCE_URL}/${id}/${decision}`,
        {
          comment,
        },
      );
      return res.data;
    },
  });
}
