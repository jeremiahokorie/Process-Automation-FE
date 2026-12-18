import { z } from "zod";

export const BusinessCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Enter the category name" })
    .max(100, { message: "The name can be at most 100 characters" }),
  description: z
    .string()
    .trim()
    .max(255, { message: "The description can be at most 255 characters" }),
  active: z.boolean(),
});

export type BusinessCategoryInputs = z.infer<typeof BusinessCategorySchema>;
