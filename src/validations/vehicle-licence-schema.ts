import { z } from "zod";
import { declarationFields } from "@/validations/declaration-schema";
import { requiredLocation } from "@/lib/location";
import {
  checkDocument,
  DOCUMENT_FIELDS,
  documentMessages,
  MIN_YEAR,
  maxYear,
  normalisePlate,
  PLATE_MAX,
  SEATS_MAX,
  SEATS_MIN,
} from "@/lib/vehicle-licence";
import type { DeclarationValues } from "@/lib/declaration";
import type { DocumentId } from "@/lib/vehicle-licence";
import type { VehicleCategory } from "@/api/transport/types";

/** "Enter the owner's name": the API's wording. */
const required = (what: string) =>
  z
    .string({ required_error: `Enter ${what}` })
    .trim()
    .min(1, `Enter ${what}`);

const optionalText = z.string().trim().optional();

/** A number input gives text; an empty one is no value. */
const optionalNumber = z.preprocess(
  (value) => (value === "" || value == null ? undefined : Number(value)),
  z.number().optional(),
);

/**
 * Each document is checked on its own field, so its message shows even while
 * other fields are wrong: a chosen file must be a PDF, JPG or PNG of 1 MB or
 * less, and a required one must be chosen.
 */
const documentFields = (
  isRequired: (field: (typeof DOCUMENT_FIELDS)[number]) => boolean,
) =>
  Object.fromEntries(
    DOCUMENT_FIELDS.map((field) => [
      field.id,
      z.any().superRefine((file, ctx) => {
        if (file instanceof File) {
          const problem = checkDocument(file, field.label);
          if (problem) ctx.addIssue({ code: "custom", message: problem });
        } else if (isRequired(field)) {
          ctx.addIssue({
            code: "custom",
            message: documentMessages(field.label).missing,
          });
        }
      }),
    ]),
  ) as Record<DocumentId, z.ZodEffects<z.ZodAny>>;

const operationFields = {
  route: optionalText,
  motorPark: optionalText,
  unionName: optionalText,
};

export const VehicleLicenceSchema = z.object({
  ownerName: required("the owner's name"),
  ownerPhone: required("the owner's phone number"),
  ownerEmail: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  ownerAddress: required("the owner's address"),
  ...requiredLocation("the owner"),
  vehicleCategory: z
    .string({ required_error: "Choose the vehicle category" })
    .min(1, "Choose the vehicle category"),
  plateNumber: required("the plate number").refine(
    (plate) => normalisePlate(plate).length <= PLATE_MAX,
    `The plate number must be ${PLATE_MAX} characters or fewer`,
  ),
  chassisNumber: required("the chassis number"),
  engineNumber: required("the engine number"),
  make: required("the vehicle make"),
  model: required("the vehicle model"),
  yearOfManufacture: z.preprocess(
    (value) => (value === "" || value == null ? undefined : Number(value)),
    z
      .number({
        required_error: `Enter the year of manufacture, between ${MIN_YEAR} and ${maxYear()}`,
        invalid_type_error: `Enter the year of manufacture, between ${MIN_YEAR} and ${maxYear()}`,
      })
      .int(
        `Enter the year of manufacture, between ${MIN_YEAR} and ${maxYear()}`,
      )
      .min(
        MIN_YEAR,
        `Enter the year of manufacture, between ${MIN_YEAR} and ${maxYear()}`,
      )
      .max(
        maxYear(),
        `Enter the year of manufacture, between ${MIN_YEAR} and ${maxYear()}`,
      ),
  ),
  colour: optionalText,
  seatingCapacity: optionalNumber.refine(
    (seats) =>
      seats === undefined ||
      (Number.isInteger(seats) && seats >= SEATS_MIN && seats <= SEATS_MAX),
    `The seating capacity must be between ${SEATS_MIN} and ${SEATS_MAX}`,
  ),
  ...operationFields,
  ...documentFields((field) => field.requiredToApply),
  ...declarationFields,
});

export const VehicleLicenceRenewalSchema = z.object({
  ...operationFields,
  ...documentFields((field) => field.requiredToRenew),
  ...declarationFields,
});

type Documents = Partial<Record<DocumentId, File>>;

/** The form's values; number inputs hold text until submitted. */
export type VehicleLicenceInputs = {
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
  ownerAddress: string;
  localGovernmentId: string;
  wardId: string;
  vehicleCategory: VehicleCategory | "";
  plateNumber: string;
  chassisNumber: string;
  engineNumber: string;
  make: string;
  model: string;
  yearOfManufacture: number | string;
  colour?: string;
  seatingCapacity?: number | string;
  route?: string;
  motorPark?: string;
  unionName?: string;
} & Documents &
  DeclarationValues;

export type VehicleLicenceRenewalInputs = {
  route?: string;
  motorPark?: string;
  unionName?: string;
} & Documents &
  DeclarationValues;
