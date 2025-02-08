import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

// type RequestPayload = {
//   firstName: string;
//   lastName: string;
//   role?: string;
// };

const url = `/api/operations/BatchUploadShipmentsPickup`;

export default function useMutateBatchUploadShipmentsPickup() {
  return useMutation({
    mutationFn: async (formData: any) => {
      try {
        const res = await AuthHTTP.post(url, formData);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
