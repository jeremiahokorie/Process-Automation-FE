import { useMemo } from "react";
import useGetMDA from "@/api/mda/use-get-mda";

/** Every MDA from `GET /auth/mda`, as select options keyed by id. */
export default function useMdaOptions() {
  const { data, isLoading } = useGetMDA();
  const options = useMemo(
    () =>
      ((Array.isArray(data) ? data : data?.content) ?? []).map(
        (mda: { id: number; name: string }) => ({
          value: String(mda.id),
          label: mda.name,
        }),
      ) as { value: string; label: string }[],
    [data],
  );
  return { options, isLoading };
}
