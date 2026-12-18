import { BusinessLocation } from "@/api/business/types";
import { SearchField } from "@/lib/client-filter";
import {
  formatLocation as formatSharedLocation,
  toSortedOptions,
} from "@/lib/location";

/** Shown for businesses registered before location and category were asked for. */
export const NOT_RECORDED = "Not recorded";

type Located = Partial<BusinessLocation> | null | undefined;

/** "Ward, LGA", or as much of it as was recorded. */
export const formatLocation = (business: Located) =>
  formatSharedLocation(business, NOT_RECORDED);

export const formatCategory = (business: Located) =>
  business?.businessTypeName || NOT_RECORDED;

export { toSortedOptions };

/** What the business lists' search box looks in. */
export const BUSINESS_SEARCH_FIELDS: SearchField<any>[] = [
  (row) => row.businessName,
  (row) => row.ownerName,
  (row) => row.email,
  (row) => row.phone,
  (row) => row.address,
  (row) => row.businessNumber,
  (row) => row.businessTypeName,
  (row) => row.wardName,
  (row) => row.localGovernmentName,
  (row) => row.status,
  (row) => row.payment?.trackingReference,
];

/** The category and LGA dropdown filters, by the business field each compares. */
export const BUSINESS_FILTER_BY = {
  category: (row: any) => row.businessTypeId,
  lga: (row: any) => row.localGovernmentId,
};
