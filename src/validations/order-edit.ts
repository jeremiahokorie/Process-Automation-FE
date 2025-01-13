import { z } from "zod";

export const EditOrderSchema = z
  .object({
    waybillNumber: z.string().min(3, { message: "Waybill Number is required" }),
  })

export type EditOrderInputs = z.infer<typeof EditOrderSchema>;