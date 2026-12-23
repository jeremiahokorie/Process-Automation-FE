import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { PayerOption } from "./types";

export const MIN_PAYER_SEARCH = 3;

/** Searches for whom to bill: name, email, ABSIN, phone or NIN. Up to 20 results. */
export async function searchPayers(search: string): Promise<PayerOption[]> {
  const res = await AuthHTTP.get("/api/demand-notices/payers", {
    params: { search },
  });
  return res.data.data ?? [];
}

export default function useGetDemandNoticePayers(search: string) {
  const term = search.trim();
  return useQuery<PayerOption[]>({
    queryKey: [QueryKeys.GET_DEMAND_NOTICE_PAYERS, term],
    queryFn: () => searchPayers(term),
    enabled: term.length >= MIN_PAYER_SEARCH,
    staleTime: 30 * 1000,
  });
}
