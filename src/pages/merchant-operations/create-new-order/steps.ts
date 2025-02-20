const steps = [
  {
    step: 1,
    title: "Sender Information",
    fields: [
      "senderName",
      "senderPhone",
      "senderEmail",
      "pickup",
      "senderCity",
      "senderAddress",
      "senderTownID",
    ],
    show: true,
  },
  {
    step: 2,
    title: "Recipient Information",
    fields: [
      "recipientName",
      "recipientPhone",
      "recipientEmail",
      "pickup2",
      "recipientCity",
      "recipientAddress",
      "recipientTownID",
    ],
    show: true,
  },
  {
    step: 3,
    title: "Package Information",
    fields: [
      "description",
      "weight",
      "paymentType",
      "deliveryType",
      "orderNo",
      "pickupType",
      "shiptmentItems",
    ],
    show: true,
  },
  {
    step: 5,
    title: "Review Information",
    fields: [],
    show: true,
  },
  {
    step: 6,
    title: "Completed",
    fields: [],
    show: false,
  },
];

export default steps;
