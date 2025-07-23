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

export const CustomaryFileSchema = z.object({
  // Document uploads
  // passportOfOwner: FileSchema.optional(),
  passportPhoto: FileSchema.optional(),
  taxClearance: FileSchema.optional(),
  communityConsentLetter: FileSchema.optional(),
  developmentSketch: FileSchema.optional(),
  affidavit: FileSchema.optional(),
});

export type CustomaryFileInputs = z.infer<typeof CustomaryFileSchema>;
