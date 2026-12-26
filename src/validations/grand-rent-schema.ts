import { z } from "zod";
import { declarationFields } from "@/validations/declaration-schema";
// import { emailSchema } from "./schema";

export const GrandRentSchema = z.object({
  baNo: z.string().min(1, { message: "BatchNo is required" }),
  landNo: z.string().min(1, { message: "Land No is required" }),
  record: z.string().min(2, { message: "Record is required" }),
  rent: z.string().min(1, { message: "Rent is required" }),
  ...declarationFields,
});

export type GrandRentSchemaInputs = z.infer<typeof GrandRentSchema>;
