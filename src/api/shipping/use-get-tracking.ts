import AuthHTTP from "@/lib/http-client";

interface IParameters {
  [key: string]: any;
}

export const getTrackWaybillNumber = async ({ waybillNumber }: IParameters) => {
  try {
    const res = await AuthHTTP.get(
      `/api/operations/TrackShipment?waybillNumber=${waybillNumber}`
    );
    return res?.data;
  } catch (error) {
    return Promise.reject(error);
  }
};
