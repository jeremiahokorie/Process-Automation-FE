import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { CreateRevenueHeadRequest } from "./types";

interface IProps {
  requestPayload: CreateRevenueHeadRequest;
  /** Set to edit an existing revenue head; leave out to create one. */
  id?: number;
}

export default function useMutateRevenueHead() {
  return useMutation({
    mutationFn: async ({ requestPayload, id }: IProps) =>
      id === undefined
        ? AuthHTTP.post("/revenue/create", requestPayload)
        : AuthHTTP.put(`/revenue/${id}`, requestPayload),
  });
}
