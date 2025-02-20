import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

// type RequestPayload = {
//   firstName: string;
//   lastName: string;
//   role?: string;
// };

interface IProps {
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  senderAddress: string;

  recipientName: string;
  recipientEmail: string;
  recipientAddress: string;
  recipientPhone: string;

  itemDescription: string;
  weight: string;
  itemName: string;
  declaredValue: string;
  insureShipment: string;
}

const url = `/api/operations/PickupRequestPublicSameday`;

export default function useMutateSameDayDelivery() {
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
