import { z } from "zod";
import { declarationFields } from "@/validations/declaration-schema";

// Define permit types enum for type safety
export const PermitTypes = {
  MINING: "MINING",
  FORESTRY: "FORESTRY",
  SOLID_WASTE_DISPOSAL: "SOLID WASTE DISPOSAL",
  INDUSTRIAL_WASTE_DISPOSAL: "INDUSTRIAL WASTE DISPOSAL",
  HAZARDOUS_WASTE_PERMIT: "HAZARDOUS WASTE PERMIT",
} as const;

export const WasteSources = {
  HOUSEHOLD: "HOUSEHOLD",
  INDUSTORY: "INDUSTORY",
  HOSPITAL: "HOSPITAL",
} as const;

// Create the validation schema using Zod
export const ApplyPermitSchema = z.object({
  // Applicant Information
  applicantName: z
    .string()
    .min(3, { message: "Applicant name must be at least 3 characters" })
    .max(100, { message: "Applicant name cannot exceed 100 characters" }),

  contactPerson: z
    .string()
    .min(3, { message: "Contact person name must be at least 3 characters" })
    .max(100, { message: "Contact person name cannot exceed 100 characters" }),

  phone: z
    .string()
    .min(10, { message: "Phone number must be at least 10 digits" })
    .max(15, { message: "Phone number cannot exceed 15 digits" })
    .refine(
      (val) =>
        /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,4}[-\s.]?[0-9]{1,9}$/.test(val),
      { message: "Please enter a valid phone number" }
    ),

  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),

  address: z
    .string()
    .min(5, { message: "Address must be at least 5 characters" })
    .max(200, { message: "Address cannot exceed 200 characters" }),

  // Waste Information
  permitType: z.string().min(1, { message: "Permit Type is required" }),

  wasteDescription: z
    .string()
    .min(10, { message: "Waste description must be at least 10 characters" })
    .max(500, { message: "Waste description cannot exceed 500 characters" }),

  wasteSource: z.enum(
    [WasteSources.HOSPITAL, WasteSources.HOUSEHOLD, WasteSources.INDUSTORY],
    {
      required_error: "Waste Source is required",
      invalid_type_error: "Select a valid waste source",
    }
  ),
  // wasteSource: z
  //   .string()
  //   .min(5, { message: "Waste source must be at least 5 characters" })
  //   .max(200, { message: "Waste source cannot exceed 200 characters" }),

  wasteQuantity: z
    .string()
    .min(0.1, { message: "Waste quantity must be at least 0.1 tons" })
    .max(100000, { message: "Waste quantity cannot exceed 100,000 tons" }),

  disposalFrequency: z
    .string()
    .min(3, { message: "Disposal frequency must be at least 3 characters" })
    .max(50, { message: "Disposal frequency cannot exceed 50 characters" }),

  disposalMethod: z
    .string()
    .min(5, { message: "Disposal method must be at least 5 characters" })
    .max(100, { message: "Disposal method cannot exceed 100 characters" }),

  disposalLocation: z
    .string()
    .min(5, { message: "Disposal location must be at least 5 characters" })
    .max(200, { message: "Disposal location cannot exceed 200 characters" }),

  // Facility Information
  facilityName: z
    .string()
    .min(3, { message: "Facility name must be at least 3 characters" })
    .max(100, { message: "Facility name cannot exceed 100 characters" }),

  facilityAddress: z
    .string()
    .min(5, { message: "Facility address must be at least 5 characters" })
    .max(200, { message: "Facility address cannot exceed 200 characters" }),

  industryType: z
    .string()
    .min(3, { message: "Industry type must be at least 3 characters" })
    .max(50, { message: "Industry type cannot exceed 50 characters" }),

  operationalLicenseNumber: z
    .string()
    .min(5, { message: "License number must be at least 5 characters" })
    .max(50, { message: "License number cannot exceed 50 characters" })
    .refine((val) => /^[A-Za-z0-9-]+$/.test(val), {
      message:
        "License number can only contain alphanumeric characters and hyphens",
    }),

  // Additional Information
  hasEnvironmentalAudit: z.boolean({
    required_error: "Environmental audit status is required",
    invalid_type_error: "Environmental audit status must be a boolean",
  }),

  applicationDate: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid application date is required",
    })
    .transform((date) => new Date(date)),

  ...declarationFields,
});

// Create a type from the schema for type safety in your components
export type WastePermitInputs = z.infer<typeof ApplyPermitSchema>;

// Helper function to validate the entire form
export const validateWastePermitForm = (data: unknown) => {
  return ApplyPermitSchema.safeParse(data);
};

// Helper function to validate a single field
export const validateWastePermitField = <T extends keyof WastePermitInputs>(
  field: T,
  value: unknown
) => {
  return ApplyPermitSchema.shape[field].safeParse(value);
};
