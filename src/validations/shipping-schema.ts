import * as yup from "yup";

export const shipping = yup.object({
  description: yup.string().required("Description is required"),
  weight: yup.string().required("Weight is required"),
  promoCode: yup.string().required("Promo Code is required"),
  declaredValue: yup.string().required("declared Value is required"),
  insure: yup.string(),
  recipientName: yup.string().required("recipientName is required"),
  recipientPhoneNumber: yup.string().required("recipientPhoneNumber is required"),
  deliveryAddress: yup.string().required("deliveryAddress is required"),
  recipientEmail: yup
    .string()
    .required("Recipient email is required")
    .email("Must be a valid email address"),
  name: yup.string().required("Name is required"),
  phoneNumber: yup.string().required("phoneNumber is required"),
  email: yup
    .string()
    .required("email is required")
    .email("Must be a valid email address"),
  pickup: yup.string(),
});


export type Inputs = yup.InferType<typeof shipping>;