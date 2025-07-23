import { z } from "zod";

// File validation schema
const FileSchema = z
  .instanceof(File, { message: "Must be a valid file" })
  .refine(
    (file) => file.size <= 5 * 1024 * 1024,
    "File size must be less than 5MB"
  )
  .refine(
    (file) =>
      ["image/jpeg", "image/png", "image/jpg", "application/pdf"].includes(
        file.type
      ),
    "File must be JPEG, PNG, or PDF format"
  );

export const StatutoryFileSchema = z.object({
  // Document uploads
  // passportOfOwner: FileSchema.optional(),
  passportPhoto: FileSchema.optional(),
  taxClearance: FileSchema.optional(),
  feeReceipt: FileSchema.optional(),
  ageDeclaration: FileSchema.optional(),
  naturalizationDoc: FileSchema.optional(),
  oathDeclaration: FileSchema.optional(),
});

export type StatutoryFileInputs = z.infer<typeof StatutoryFileSchema>;
