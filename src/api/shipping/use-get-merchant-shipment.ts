import AuthHTTP from "@/lib/http-client";

interface IParameters {
  [key: string]: any;
}

export const getMerchantShipment = async ({ requestParams }: IParameters) => {
  try {
    const res = await AuthHTTP.get(`/api/operations/MerchantShipmentStatus`, {
      params: {
        ...requestParams,
      },
    });
    return res?.data;
  } catch (error) {
    return Promise.reject(error);
  }
};
