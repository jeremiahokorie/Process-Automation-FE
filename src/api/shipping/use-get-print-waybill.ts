import  { HTTPWAYBILL } from "@/lib/http-client";

interface IParameters {
  [key: string]: any;
}

export const printWaybillByWayBillNumber = async ({ waybillNumber }: IParameters) => {
  try {
    const res = await HTTPWAYBILL.get(
      `/GuestReports/PrintSingleWaybill.aspx?WaybillNumber=${waybillNumber}`
    );
    return res?.data;
  } catch (error) {
    return Promise.reject(error);
  }
};