import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { RequestMethod } from "@/types/enum";
import { DemandNotice, NoticeRequest } from "./types";

interface IProps {
  requestPayload: NoticeRequest;
  requestMethod: RequestMethod;
  id?: number;
}

/** Creates a draft notice, or saves changes to one that may still be edited. */
export default function useMutateDemandNotice() {
  return useMutation({
    mutationFn: async ({
      requestPayload,
      requestMethod,
      id,
    }: IProps): Promise<DemandNotice> => {
      const res =
        requestMethod === RequestMethod.PUT
          ? await AuthHTTP.put(`/api/demand-notices/${id}`, requestPayload)
          : await AuthHTTP.post("/api/demand-notices", requestPayload);
      return res.data.data;
    },
  });
}
