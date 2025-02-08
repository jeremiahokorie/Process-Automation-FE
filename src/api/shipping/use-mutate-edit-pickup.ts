import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

// type RequestPayload = {
//   firstName: string;
//   lastName: string;
//   role?: string;
// };

interface CityTown {
  value: string | number;
  label: string | number;
}

interface ShipmentItem {
  itemName: string;
  itemUnitCost: number;
  itemQuantity: number;
  itemColour: string;
  itemSize: string;
}

interface IProps {
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  senderCity: CityTown;
  senderAddress: string;
  senderTownID: CityTown;
  //   pickup?: string;

  recipientName: string;
  recipientEmail: string;
  recipientAddress: string;
  recipientCity: CityTown;
  recipientPhone: string;
  recipientTownID: CityTown;
  waybillNumber: string;
  //   pickup2?: string;

  description: string;
  weight: string;
  paymentType: string;
  deliveryType: string;
  orderNo: string;
  pickupType: string;

  shipmentItems: ShipmentItem[];
}

const url = `/api/operations/UpdatePickupRequest`;

export default function useMutateEditPickup() {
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
