import { useMemo } from "react";
import useGetBusinessCategories from "@/api/business/use-get-business-categories";
import useGetLocalGovernments from "@/api/lga/use-get-local-governments";
import StatusFilter from "@/components/ui/table/status-filter";
import useAccess from "@/hooks/use-access";
import { REVIEW_STATUSES } from "@/lib/client-filter";
import { toSortedOptions } from "./business-location";

interface IProps {
  filter: (name: string) => string;
  setFilter: (name: string, value: string) => void;
  status: string;
  setStatus: (value: string) => void;
}

/** Status, category and LGA filters for a business list. */
export default function BusinessFilters({
  filter,
  setFilter,
  status,
  setStatus,
}: IProps) {
  // Only those who configure the portal may list inactive categories, which
  // businesses registered earlier can still be in.
  const canConfigure = useAccess().can("SYS_CFG");
  const { data: categories } = useGetBusinessCategories(canConfigure);
  const { data: lgas } = useGetLocalGovernments();
  const categoryOptions = useMemo(
    () => toSortedOptions(categories),
    [categories],
  );
  const lgaOptions = useMemo(() => toSortedOptions(lgas), [lgas]);

  return (
    <>
      <StatusFilter
        value={status}
        onChange={setStatus}
        options={REVIEW_STATUSES}
      />
      <StatusFilter
        value={filter("category")}
        onChange={(value) => setFilter("category", value)}
        options={categoryOptions}
        label="Filter by category"
        allLabel="All categories"
      />
      <StatusFilter
        value={filter("lga")}
        onChange={(value) => setFilter("lga", value)}
        options={lgaOptions}
        label="Filter by LGA"
        allLabel="All LGAs"
      />
    </>
  );
}
