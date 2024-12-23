import { z } from "zod";
import * as yup from "yup";

export const emailSchema = z
  .string()
  .min(1, { message: "Email address is required" })
  .email({ message: "Please enter a valid email" });

export const phoneNumberSchema = yup
  .string()
  .required("Phone number is required")
  .min(13, "Phone number must be 13 digits")
  .matches(/^234(?!0)\d{10}$/, {
    message:
      "Phone number should be 13 digits and not contain a '0' after '234'",
    excludeEmptyString: true,
  });
