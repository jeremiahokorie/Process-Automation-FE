export const VEHICLE_LICENCE_URL = "/api/transport/vehicle-licence";

export const vehicleLicenceDocumentUrl = (id: number, documentId: string) =>
  `${VEHICLE_LICENCE_URL}/${id}/documents/${encodeURIComponent(documentId)}`;

/** The licence PDF: the newest approved licence or renewal. */
export const vehicleLicencePdfUrl = (id: number) =>
  `${VEHICLE_LICENCE_URL}/${id}/licence`;
