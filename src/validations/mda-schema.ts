import { z } from "zod";
// import { emailSchema } from "./schema";

export const MDASchema = z.object({
  name: z.string().min(5, { message: "MDA Name is required" }),
  code: z.string().min(5, { message: "MDA code is required" }),
});

export type MDAInputs = z.infer<typeof MDASchema>;
