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

const CountryEnum = z.enum(["Nigeria", "Ghana", "South Africa"]);
const OccupationEnum = z.enum(["Farmer", "Teacher", "Engineer"]);

const GenderEnum = z.enum(["Male", "Female"]);
const FeeTypeEnum = z.enum(["percentage", "fixed", "scale"]);
const ApplicationFeeCategoryEnum = z.enum([
  "processing",
  "late-penalty",
  "renewal",
]);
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

export const LandApplicationFormSchema = z
  .object({
    // Basic application details
    applicationDate: z
      .union([z.string(), z.date()])
      .refine((date) => new Date(date).toString() !== "Invalid Date", {
        message: "A valid application date is required",
      })
      .transform((date) => new Date(date)),
    assignedDate: z.union([z.string(), z.date()]).optional(),
    // .refine((date) => new Date(date).toString() !== "Invalid Date", {
    //   message: "A valid application date is required",
    // })
    // .transform((date) => new Date(date)),

    applicationNo: z
      .string()
      .min(1, "Application number is required")
      .max(50, "Application number must be less than 50 characters"),

    assigneeNameAndAddress: z.string().optional(),

    luacNo: z
      .string()
      .min(1, "LUAC number is required")
      .max(50, "LUAC number must be less than 50 characters"),

    // Personal information
    title: TitleEnum,
    nationality: CountryEnum,
    occupation: OccupationEnum,

    titleOther: z.string().optional(),

    firstName: z
      .string()
      .min(2, "First Name must be at least 2 characters")
      .max(100, "First must be less than 100 characters")
      .regex(
        /^[a-zA-Z\s'-]+$/,
        "Name can only contain letters, spaces, hyphens, and apostrophes",
      ),

    lastName: z
      .string()
      .min(2, "Last Name must be at least 2 characters")
      .max(100, "Last must be less than 100 characters")
      .regex(
        /^[a-zA-Z\s'-]+$/,
        "Name can only contain letters, spaces, hyphens, and apostrophes",
      ),

    nationalityOther: z.string().optional(),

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
    applicationFeeType: FeeTypeEnum,
    applicationFeeCategory: ApplicationFeeCategoryEnum,

    applicationFeeAmount: z.string().optional(),
    otherFeesBreakdown: z.string().optional(),

    occupationOther: z.string().optional(),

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

    existingTitleNo: z.string().optional(),

    existingLandLocation: z.string().optional(),
    assignedTitleNo: z.string().optional(),
    assignedLandLocation: z.string().optional(),

    // Contact information
    email: z
      .string()
      .min(1, "Email address is required")
      .email("Invalid email address")
      .max(100, "Email must be less than 100 characters"),

    phoneNumber: z
      .string()
      .min(10, "Phone number must be at least 10 digits")
      .max(15, "Phone number must be less than 15 digits")
      .regex(
        /^[\d\s+()-]+$/,
        "Phone number can only contain digits, spaces, +, (), and -",
      ),

    // Land ownership details
    ownsStateLand: YesNoEnum,
    isPayed: YesNoEnum,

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
    assignedLandDeveloped: YesNoEnum,

    plotActivityDetail: z
      .string()
      .max(500, "Plot activity detail must be less than 500 characters")
      .optional()
      .or(z.literal("")),

    plotTypeDetail: z
      .string()
      .max(500, "Plot Type detail must be less than 500 characters")
      .optional()
      .or(z.literal("")),

    // Financial information
    plotSize: z
      .string()
      .min(1, "Plot Size is required")
      .max(100, "Plot Size must be less than 100 characters")
      .optional()
      .or(z.literal("")),

    investmentFinancing: z
      .string()
      .min(1, "Investment Financing is required")
      .max(100, "Investment Financing must be less than 100 characters")
      .optional()
      .or(z.literal("")),

    plotSizeOther: z.string().optional(),

    proposedInvestment: z
      .string()
      .regex(/^\d+(\.\d{2})?$/, "Invalid amount format")
      .refine(
        (val) => parseFloat(val) >= 0,
        "Investment amount must be positive",
      )
      .optional()
      .or(z.literal("")),

    compensationPartPayment: z
      .string()
      .regex(/^\d+(\.\d{2})?$/, "Invalid amount format")
      .refine(
        (val) => parseFloat(val) >= 0,
        "Compensation Part Payment amount must be positive",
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
      .max(200, "Location must be less than 200 characters")
      .optional()
      .or(z.literal("")),

    swornDeclaration: z
      .string()
      .min(2, "Sworn Declaration is required")
      .max(200, "Sworn Declaration must be less than 200 characters")
      .optional()
      .or(z.literal("")),

    dateOfAcquisition: z
      .union([z.string(), z.date()])
      .refine((date) => new Date(date).toString() !== "Invalid Date", {
        message: "A valid application date is required",
      })
      .transform((date) => new Date(date)),

    declarationDate: z
      .union([z.string(), z.date()])
      .refine((date) => new Date(date).toString() !== "Invalid Date", {
        message: "A valid declaration date is required",
      })
      .transform((date) => new Date(date)),

    acquiringAuthority: z
      .string()
      .max(200, "Acquiring authority must be less than 200 characters")
      .optional()
      .or(z.literal("")),

    latitude: z.string().optional(),

    longitude: z.string().optional(),

    altitude: z.string().optional(),
    gpsAccuracy: z.string().optional(),

    compensationStatus: CompensationStatusEnum.optional().or(z.literal("")),
    // applicantSignature: FileSchema.optional(),
    // illiterateJuratAttached: FileSchema.optional(),
    // passportOfOwner: FileSchema.optional(),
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
