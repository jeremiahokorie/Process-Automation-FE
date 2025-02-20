import * as yup from "yup";

export const trackSchema = yup.object({
  waybillNumber: yup.string().required("Tracking Number is required"),
});


export type Inputs = yup.InferType<typeof trackSchema>;