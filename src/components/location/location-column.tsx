import { ColumnDef } from "@tanstack/react-table";
import { formatLocation, RecordedLocation } from "@/lib/location";
import { SearchField } from "@/lib/client-filter";

/** "Ward, LGA", or a dash for applications made before the location was asked for. */
export const locationColumn: ColumnDef<any> = {
  id: "location",
  header: "Location",
  accessorFn: (row: RecordedLocation) => formatLocation(row),
};

/** Lets a list's search box find an application by its ward or LGA. */
export const LOCATION_SEARCH_FIELDS: SearchField<any>[] = [
  (row) => row.wardName,
  (row) => row.localGovernmentName,
];
