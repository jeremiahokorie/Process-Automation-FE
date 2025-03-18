import { z } from "zod";

export const PrintWaybillSchema = z.object({
  wayBillNumber: z.string().min(3, { message: "WayBill Number is required" }),
});

export type PrintWayBillInputs = z.infer<typeof PrintWaybillSchema>;
