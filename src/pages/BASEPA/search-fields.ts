import { SearchField } from "@/lib/client-filter";

/** What the ASEPA tables' search box looks in. */
export const ASEPA_SEARCH_FIELDS: SearchField<any>[] = [
  (row) => row.applicantName,
  (row) => row.contactPerson,
  (row) => row.phone,
  (row) => row.email,
  (row) => row.permitType,
  (row) => row.facilityName,
  (row) => row.operationalLicenseNumber,
  (row) => row.status,
  (row) => row.payment?.trackingReference,
];
