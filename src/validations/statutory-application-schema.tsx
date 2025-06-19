import { z } from "zod";

// Define enums for controlled values
const TitleEnum = z.enum([
  "Mr",
  "Mrs",
  "Miss",
  "Malam",
  "Hajiya",
  "Malama",
  "Alhaji",
  "Others",
]);
const GenderEnum = z.enum(["Male", "Female"]);
const MaritalStatusEnum = z.enum(["Single", "Married", "Divorced", "Widowed"]);
const YesNoEnum = z.enum(["Yes", "No"]);
const PlotTypeEnum = z.enum([
  "Residential",
  "Commercial",
  "Industrial",
  "Agriculture",
  "Mining",
  "Industrial/Commercial/Agriculture",
  "Religious/Place of Worship",
  "Institutional",
  "Recreational",
  "Petrol Filling Station",
  "Education",
  "Civil/Religious/Charitable Plot",
]);
const ResidentialBuildingTypeEnum = z.enum([
  "Single Family Dwellings",
  "Block of Flats",
  //   "Terraced",
  //   "Duplex",
  //   "Bungalow",
  //   "Apartment",
]);
const CompensationStatusEnum = z.enum([
  "Paid",
  "Pending",
  "Not Paid",
  "Part-payment",
]);

// File validation schema
const FileSchema = z
  .instanceof(File, { message: "Must be a valid file" })
  .refine(
    (file) => file.size <= 5 * 1024 * 1024,
    "File size must be less than 5MB",
  )
  .refine(
    (file) =>
      ["image/jpeg", "image/png", "image/jpg", "application/pdf"].includes(
        file.type,
      ),
    "File must be JPEG, PNG, or PDF format",
  );

export const LandApplicationFormSchema = z
  .object({
    // Basic application details
    dateOfApplication: z
      .union([z.string(), z.date()])
      .refine((date) => new Date(date).toString() !== "Invalid Date", {
        message: "A valid application date is required",
      })
      .transform((date) => new Date(date)),

    applicationNo: z
      .string()
      .min(1, "Application number is required")
      .max(50, "Application number must be less than 50 characters"),

    luacNo: z
      .string()
      .min(1, "LUAC number is required")
      .max(50, "LUAC number must be less than 50 characters"),

    // Personal information
    applicantTitle: TitleEnum,

    nameOfApplicant: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be less than 100 characters")
      .regex(
        /^[a-zA-Z\s'-]+$/,
        "Name can only contain letters, spaces, hyphens, and apostrophes",
      ),

    nationality: z
      .string()
      .min(2, "Nationality is required")
      .max(50, "Nationality must be less than 50 characters"),

    dateOfBirth: z
      .union([z.string(), z.date()])
      .refine((date) => new Date(date).toString() !== "Invalid Date", {
        message: "A valid application date is required",
      })
      .transform((date) => new Date(date)),

    placeOfBirth: z
      .string()
      .min(2, "Place of birth is required")
      .max(100, "Place of birth must be less than 100 characters"),

    stateOfOrigin: z
      .string()
      .min(2, "State of origin is required")
      .max(50, "State of origin must be less than 50 characters"),

    maritalStatus: MaritalStatusEnum,

    gender: GenderEnum,

    occupation: z
      .string()
      .min(2, "Occupation is required")
      .max(100, "Occupation must be less than 100 characters"),

    // Address information
    homeAddress: z
      .string()
      .min(10, "Home address must be at least 10 characters")
      .max(200, "Home address must be less than 200 characters"),

    townOrArea: z
      .string()
      .min(2, "Town or area is required")
      .max(100, "Town or area must be less than 100 characters"),

    lga: z
      .string()
      .min(2, "Local Government Area is required")
      .max(100, "LGA must be less than 100 characters"),

    // Contact information
    email: z
      .string()
      .email("Invalid email address")
      .max(100, "Email must be less than 100 characters"),

    telephoneNumber: z
      .string()
      .min(10, "Phone number must be at least 10 digits")
      .max(15, "Phone number must be less than 15 digits")
      .regex(
        /^[\d\s+()-]+$/,
        "Phone number can only contain digits, spaces, +, (), and -",
      ),

    // Land ownership details
    ownsStateLand: YesNoEnum,

    isAssignorOrAssignee: YesNoEnum,

    assigneeOrAssignorNameAndAddress: z
      .string()
      .max(200, "Name and address must be less than 200 characters")
      .optional()
      .or(z.literal("")),

    // Property details
    plotType: PlotTypeEnum,

    residentialBuildingType: ResidentialBuildingTypeEnum.optional().or(
      z.literal(""),
    ),

    isLandDeveloped: YesNoEnum,

    plotActivityDetail: z
      .string()
      .max(500, "Plot activity detail must be less than 500 characters")
      .optional()
      .or(z.literal("")),

    // Financial information
    applicationFeeCategory: z
      .string()
      .min(1, "Application fee category is required")
      .max(100, "Application fee category must be less than 100 characters"),

    proposedInvestment: z
      .string()
      .regex(/^\d+(\.\d{2})?$/, "Invalid amount format")
      .refine(
        (val) => parseFloat(val) >= 0,
        "Investment amount must be positive",
      )
      .optional()
      .or(z.literal("")),

    developmentFinanceSource: z
      .string()
      .max(200, "Finance source must be less than 200 characters")
      .optional()
      .or(z.literal("")),

    // Government acquisition details
    propertyPreviouslyAcquiredByGovernment: YesNoEnum,

    acquisitionDetails: z
      .string()
      .max(500, "Acquisition details must be less than 500 characters")
      .optional()
      .or(z.literal("")),

    location: z
      .string()
      .min(2, "Location is required")
      .max(200, "Location must be less than 200 characters"),

    dateOfAcquisition: z
      .union([z.string(), z.date()])
      .refine((date) => new Date(date).toString() !== "Invalid Date", {
        message: "A valid application date is required",
      })
      .transform((date) => new Date(date)),

    acquiringAuthority: z
      .string()
      .max(200, "Acquiring authority must be less than 200 characters")
      .optional()
      .or(z.literal("")),

    compensationStatus: CompensationStatusEnum.optional().or(z.literal("")),

    // Document uploads
    passportOfOwner: FileSchema.optional(),
    passportPhoto: FileSchema.optional(),
    taxClearance: FileSchema.optional(),
    feeReceipt: FileSchema.optional(),
    ageDeclaration: FileSchema.optional(),
    naturalizationDoc: FileSchema.optional(),
    oathDeclaration: FileSchema.optional(),
  })
  .refine(
    (data) => {
      // Conditional validation: if property was acquired by government, require acquisition details
      if (
        data.propertyPreviouslyAcquiredByGovernment === "Yes" &&
        !data.acquisitionDetails
      ) {
        return false;
      }
      return true;
    },
    {
      message:
        "Acquisition details are required when property was previously acquired by government",
      path: ["acquisitionDetails"],
    },
  )
  .refine(
    (data) => {
      // Conditional validation: if plot type is residential, building type should be specified
      if (data.plotType === "Residential" && !data.residentialBuildingType) {
        return false;
      }
      return true;
    },
    {
      message: "Residential building type is required for residential plots",
      path: ["residentialBuildingType"],
    },
  );

// Type inference
export type LandApplicationFormData = z.infer<typeof LandApplicationFormSchema>;
