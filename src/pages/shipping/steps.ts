const steps = [
  {
    step: 1,
    title: "Sender Information",
    fields: ["name", "phoneNumber", "email", "pickup"],
    show: true,
  },
  {
    step: 2,
    title: "Recipient Information",
    fields: [
      "recipientName",
      "recipientPhoneNumber",
      "recipientEmail",
      "deliveryAddress",
    ],
    show: true,
  },
  {
    step: 3,
    title: "Package Information",
    fields: ["description", "weight", "promoCode", "declaredValue", "insure"],
    show: true,
  },
  {
    step: 5,
    title: "Review Information",
    fields: [],
    show: false,
  },
  {
    step: 6,
    title: "Completed",
    fields: [],
    show: false,
  },
];

export default steps;
