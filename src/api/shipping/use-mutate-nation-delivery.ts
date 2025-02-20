import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

interface CityTown {
  value: string | number;
  label: string | number;
}

interface IProps {
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  senderAddress: string;
  senderTownID: CityTown;

  recipientName: string;
  recipientEmail: string;
  recipientAddress: string;
  recipientPhone: string;
  recipientTownID: CityTown;

  itemDescription: string;
  weight: string;
  declaredValue: number;
  insure: string;
}

const url = `/api/operations/PickupRequestPublic`;

export default function useMutateNextDayDelivery() {
  return useMutation({
    mutationFn: async (requestPayload: IProps) => {
      try {
        const res = await AuthHTTP.post(url, requestPayload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
