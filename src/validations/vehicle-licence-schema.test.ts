import { describe, expect, it } from "vitest";
import {
  VehicleLicenceRenewalSchema,
  VehicleLicenceSchema,
} from "./vehicle-licence-schema";

const pdf = (name = "a.pdf", size = 100) =>
  new File([new Uint8Array(size)], name, { type: "application/pdf" });

const documents = {
  vehicleRegistration: pdf(),
  proofOfOwnership: pdf(),
  insuranceCertificate: pdf(),
  roadworthinessCertificate: pdf(),
  ownerIdentification: pdf(),
  passportPhoto: pdf(),
};

const valid = {
  ownerName: "Chika Eze",
  ownerPhone: "08030000000",
  ownerEmail: "",
  ownerAddress: "1 Aba Road",
  localGovernmentId: "1",
  wardId: "2",
  vehicleCategory: "TAXI",
  plateNumber: "abc 123 xy",
  chassisNumber: "CH1",
  engineNumber: "EN1",
  make: "Toyota",
  model: "Corolla",
  yearOfManufacture: "2015",
  seatingCapacity: "",
  description: "A licence for my taxi on the Aba to Umuahia route",
  declarationAccepted: true,
  ...documents,
};

const messages = (result: {
  success: boolean;
  error?: { issues: { path: (string | number)[]; message: string }[] };
}) =>
  Object.fromEntries(
    (result.error?.issues ?? []).map((i) => [i.path.join("."), i.message]),
  );

describe("VehicleLicenceSchema", () => {
  it("accepts a complete application and turns numbers into numbers", () => {
    const result = VehicleLicenceSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.yearOfManufacture).toBe(2015);
    expect(result.data?.seatingCapacity).toBeUndefined();
  });

  it("uses the API's messages", () => {
    const next = new Date().getFullYear() + 1;
    const result = VehicleLicenceSchema.safeParse({
      ...valid,
      plateNumber: " ",
      vehicleCategory: "",
      yearOfManufacture: "1900",
      seatingCapacity: "101",
      insuranceCertificate: undefined,
      proofOfOwnership: new File(["x"], "a.docx", {
        type: "application/msword",
      }),
      passportPhoto: pdf("big.pdf", 1024 * 1024 + 1),
    });
    expect(messages(result)).toMatchObject({
      plateNumber: "Enter the plate number",
      vehicleCategory: "Choose the vehicle category",
      yearOfManufacture: `Enter the year of manufacture, between 1950 and ${next}`,
      seatingCapacity: "The seating capacity must be between 1 and 100",
      insuranceCertificate: "Upload the insurance certificate.",
      proofOfOwnership: "Proof of ownership must be a PDF, JPG or PNG file.",
      passportPhoto: "Owner's passport photograph must be 1 MB or smaller.",
    });
  });

  it("reports missing documents and the declaration even on an empty form", () => {
    const found = messages(VehicleLicenceSchema.safeParse({ declarationAccepted: false }));
    expect(found).toMatchObject({
      vehicleRegistration: "Upload the vehicle registration papers.",
      passportPhoto: "Upload the owner's passport photograph.",
      declarationAccepted: "Confirm the declaration and indemnity before you submit",
    });
    expect(found.unionMembership).toBeUndefined();
  });

  it("does not require union membership", () => {
    expect(VehicleLicenceSchema.safeParse(valid).success).toBe(true);
  });

  it("requires the declaration", () => {
    const result = VehicleLicenceSchema.safeParse({
      ...valid,
      declarationAccepted: false,
    });
    expect(messages(result).declarationAccepted).toBe(
      "Confirm the declaration and indemnity before you submit",
    );
  });
});

describe("VehicleLicenceRenewalSchema", () => {
  const renewal = {
    description: "Renewing the licence for my taxi for another year",
    declarationAccepted: true,
  };
  it("requires new insurance and roadworthiness certificates only", () => {
    expect(
      Object.keys(
        messages(VehicleLicenceRenewalSchema.safeParse(renewal)),
      ).sort(),
    ).toEqual(["insuranceCertificate", "roadworthinessCertificate"]);
    expect(
      VehicleLicenceRenewalSchema.safeParse({
        ...renewal,
        insuranceCertificate: pdf(),
        roadworthinessCertificate: pdf(),
      }).success,
    ).toBe(true);
  });
});
