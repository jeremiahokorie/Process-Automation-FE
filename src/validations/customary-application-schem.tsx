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

const YesNoEnum = z.enum(["True", "False"]);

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

export const CustomaryAllocationFormSchema = z.object({
  // Basic application details
  dateOfApplication: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid application date is required",
    })
    .transform((date) => new Date(date)),

  applicantTitle: TitleEnum,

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

  dateOfBirth: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid application date is required",
    })
    .transform((date) => new Date(date)),

  // Personal information

  placeOfBirth: z
    .string()
    .min(2, "Place of birth is required")
    .max(100, "Place of birth must be less than 100 characters"),

  stateOfOrigin: z
    .string()
    .min(2, "State of origin is required")
    .max(50, "State of origin must be less than 50 characters"),

  gender: GenderEnum,

  maritalStatus: MaritalStatusEnum,

  occupation: z
    .string()
    .min(2, "Occupation is required")
    .max(100, "Occupation must be less than 100 characters"),

  communityLeaderTitle: TitleEnum,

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

  employerName: z
    .string()
    .min(2, "Employer Name must be at least 2 characters")
    .max(100, "Employer Name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes",
    ),

  officeAddress: z
    .string()
    .min(10, "Office address must be at least 10 characters")
    .max(200, "Office address must be less than 200 characters"),

  representativeName: z
    .string()
    .min(2, "Representative Name must be at least 2 characters")
    .max(100, "Representative Name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes",
    ),

  address: z
    .string()
    .min(10, "address must be at least 10 characters")
    .max(200, "address must be less than 200 characters"),

  phone: z
    .string()
    .min(10, "Phone must be at least 10 digits")
    .max(15, "Phone must be less than 15 digits")
    .regex(
      /^[\d\s+()-]+$/,
      "Phone number can only contain digits, spaces, +, (), and -",
    ),

  representativeEmail: z
    .string()
    .email("Invalid email address")
    .max(100, "Email must be less than 100 characters"),

  //   company information
  companyName: z
    .string()
    .min(2, "Company Name must be at least 2 characters")
    .max(100, "Company Name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes",
    ),

  companyType: z
    .string()
    .min(5, "Company Type must be at least 5 characters")
    .max(200, "Company Type must be less than 200 characters"),

  contactAddress: z
    .string()
    .min(10, "contactAddress must be at least 10 characters")
    .max(200, "contactAddress must be less than 200 characters"),

  companyPhone: z
    .string()
    .min(10, "Company Phone must be at least 10 digits")
    .max(15, "Company Phone must be less than 15 digits")
    .regex(
      /^[\d\s+()-]+$/,
      "Phone number can only contain digits, spaces, +, (), and -",
    ),

  cacRegistrationNo: z
    .string()
    .min(5, "CAC Registration No must be at least 5 characters")
    .max(200, "CAC Registration No must be less than 200 characters"),

  registrationDate: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid application date is required",
    })
    .transform((date) => new Date(date)),

  sourceOfCapital: z
    .string()
    .min(5, "Source Of Capital must be at least 5 characters")
    .max(200, "Source Of Capital must be less than 200 characters"),

  managerName: z
    .string()
    .min(2, "Manager Name must be at least 2 characters")
    .max(100, "Manager Name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes",
    ),

  ceoName: z
    .string()
    .min(2, "CEO Name must be at least 2 characters")
    .max(100, "CEO Name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes",
    ),

  contactPerson: z
    .string()
    .min(2, "Contact Person must be at least 2 characters")
    .max(100, "Contact Person must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes",
    ),

  plotLocation: z
    .string()
    .min(10, "Plot Location must be at least 10 characters")
    .max(200, "Plot Location must be less than 200 characters"),

  landAcquisitionMode: z
    .string()
    .min(3, "Plot Location must be at least 3 characters")
    .max(200, "Plot Location must be less than 200 characters"),

  landUsePurpose: z
    .string()
    .min(3, "land Use Purpose must be at least 3 characters")
    .max(200, "land Use Purpose must be less than 200 characters"),

  sheetNo: z
    .string()
    .min(3, "sheetNo must be at least 3 characters")
    .max(200, "sheetNo must be less than 200 characters"),

  areaOfficeNo: z
    .string()
    .min(3, "area Office No must be at least 3 characters")
    .max(200, "area Office No must be less than 200 characters"),

  areaSize: z
    .string()
    .min(3, "area Size must be at least 3 characters")
    .max(200, "area Size must be less than 200 characters"),

  isPayed: YesNoEnum,

  ownsCustomaryLand: YesNoEnum,

  communityConsent: YesNoEnum,

  signatureOrMark: YesNoEnum,

  communityLeaderName: z
    .string()
    .min(2, "Community Leader Name must be at least 2 characters")
    .max(100, "Community Leader Name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes",
    ),

  existingLandLocation: z
    .string()
    .min(10, "Existing Land Location must be at least 10 characters")
    .max(200, "Existing Land Location must be less than 200 characters"),

  landPurpose: z
    .string()
    .min(10, "Land Purpose must be at least 10 characters")
    .max(200, "Land Purpose must be less than 200 characters"),

  purposeDetail: z
    .string()
    .min(10, "Purpose Detail must be at least 10 characters")
    .max(200, "Purpose Detail must be less than 200 characters"),

  proposedBuildingType: z
    .string()
    .min(10, "Proposed Building Type must be at least 10 characters")
    .max(200, "Proposed Building Type must be less than 200 characters"),

  plotSize: z
    .string()
    .min(10, "Plot Size must be at least 10 characters")
    .max(200, "Plot Size must be less than 200 characters"),

  applicationFeeAmount: z
    .string()
    .min(2, "Plot Size must be at least 2 characters")
    .max(20, "Plot Size must be less than 20 characters"),

  proposedDevelopmentCost: z
    .string()
    .min(2, "proposed Development Cost must be at least 2 characters")
    .max(20, "proposed Development Cost must be less than 20 characters"),

  developmentFinancingPlan: z
    .string()
    .min(2, "Development Financing Plan must be at least 2 characters")
    .max(20, "Development Financing Plan must be less than 20 characters"),

  plotSizeOther: z.string().optional(),
  // Basic application details
  declarationDate: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid application date is required",
    })
    .transform((date) => new Date(date)),

  communityConsentDate: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid application date is required",
    })
    .transform((date) => new Date(date)),

  // Document uploads
  developmentSketch: FileSchema.optional(),
  passportPhoto: FileSchema.optional(),
  taxClearance: FileSchema.optional(),
  communityConsentLetter: FileSchema.optional(),
  affidavit: FileSchema.optional(),
});

// Type inference
export type CustomaryAllocationFormData = z.infer<
  typeof CustomaryAllocationFormSchema
>;
