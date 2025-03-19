import * as yup from "yup";

export const merchantShipmentSchema = yup.object().shape({
  dateTimeFrom: yup.string().required("Start date is required"),
  dateTimeTo: yup.string().required("End date is required"),
});

export type shipmentInputs = yup.InferType<typeof merchantShipmentSchema>;
