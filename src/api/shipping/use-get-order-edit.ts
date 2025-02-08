import AuthHTTP from "@/lib/http-client";

interface IParameters {
  [key: string]: any;
}

export const getOrderByWayBillNumber = async ({ waybillNumber }: IParameters) => {
  try {
    const res = await AuthHTTP.get(
      `/api/operations/GetWaybillForEdit?waybillNumber=${waybillNumber}`
    );
    return res?.data;
  } catch (error) {
    return Promise.reject(error);
  }
};
