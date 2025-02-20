import * as yup from "yup";

export const sameDaySchema = yup.object({
  senderName: yup.string().required("Sender Name is required"),
  senderPhone: yup.string().required("Sender Phone is required"),
  senderEmail: yup.string(),
  senderAddress: yup.string().required("Sender Address is required"),

  recipientName: yup.string().required("Recipient Name is required"),
  recipientEmail: yup.string(),
  recipientAddress: yup.string().required("Recipient Address is required"),
  recipientPhone: yup.string().required("Recipient Phone is required"),

  itemDescription: yup.string().required("Description is required"),
  itemName: yup.string().required("Item Name is required"),
  weight: yup.number().required("Weight is required"),
  declaredValue: yup.number(),
  insureShipment: yup.string().required("Insure Shipment is required"),
});

export type Inputs = yup.InferType<typeof sameDaySchema>;
