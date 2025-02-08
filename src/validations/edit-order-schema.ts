import * as yup from "yup";

export const editshipping = yup.object({
  senderName: yup.string().required("Sender Name is required"),
  senderPhone: yup.string().required("Sender Phone is required"),
  senderEmail: yup
    .string()
    .required("email is required")
    .email("Must be a valid email address"),
  senderCity: yup.string().required("Sender City is required"),
  senderAddress: yup.string().required("Sender Address is required"),
  senderTownID: yup.string().required("Sender Town is required"),
  // pickup: yup.string(),

  recipientName: yup.string().required("Recipient Name is required"),
  recipientEmail: yup
    .string()
    .required("Recipient email is required")
    .email("Must be a valid email address"),
  recipientAddress: yup.string().required("Recipient Address is required"),
  recipientCity: yup.string().required("Recipient City is required"),
  recipientPhone: yup.string().required("Recipient Phone is required"),
  recipientTownID: yup.string().required("Recipient Town is required"),
  // pickup2: yup.string(),

  description: yup.string().required("Description is required"),
  weight: yup.number().required("Weight is required"),
  paymentType: yup.string().required("Payment Type is required"),
  deliveryType: yup.string().required("Delivery Type is required"),
  orderNo: yup.string().required("Order No is required"),
  pickupType: yup.string().required("Pickup Type Town is required"),

  // promoCode: yup.string().required("Promo Code is required"),
  // declaredValue: yup.string().required("declared Value is required"),
  // insure: yup.string(),

  shipmentItems: yup.array().of(
    yup.object({
      itemName: yup.string().required("Item Name is required"),
      itemUnitCost: yup.number().required("Item Unit Cost is required"),
      itemQuantity: yup.number().required("Item Quantity is required"),
      itemColour: yup.string().required("Item Color is required"),
      itemSize: yup.string().required("Item Size is required"),
    })
  ),
});

export type Inputs = yup.InferType<typeof editshipping>;
