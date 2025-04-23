import * as yup from "yup";

export const rateSchema = yup.object({
  from: yup.string().required("From is required"),
  to: yup.string().required("To is required"),
  weight: yup.string().required("Weight is required"),
  // volume: yup.string().required("Volume is required"),
  // width: yup.string().required("Width is required"),
  // height: yup.string().required("height is required"),
});

export type Inputs = yup.InferType<typeof rateSchema>;
