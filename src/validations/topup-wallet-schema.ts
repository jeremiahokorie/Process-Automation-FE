import { z } from "zod";

export const TopUpWalletSchema = z.object({
  amountPayable: z.string().min(1, { message: "Amount Payable is required" }),
});

export type AmountPayableInputs = z.infer<typeof TopUpWalletSchema>;
