import { useMutation } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";
import { BusinessCategoryPayload } from "./types";

interface IProps {
  requestPayload: BusinessCategoryPayload;
  id?: number;
  requestMethod: RequestMethod;
}

const url = "/business/categories";

/** Creates a category, or changes only the fields sent (`{ active: false }` deactivates it). */
export default function useMutateBusinessCategory() {
  return useMutation({
    mutationFn: ({ requestPayload, id, requestMethod }: IProps) =>
      requestMethod === RequestMethod.PUT
        ? AuthHTTP.put(`${url}/${id}`, requestPayload)
        : AuthHTTP.post(url, requestPayload),
  });
}
