const steps = [
  {
    step: 1,
    title: "Sender Information",
    fields: [
      "senderName",
      "senderPhone",
      "senderEmail",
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
      "itemDescription",
      "weight",
      "insure",
      "declaredValue",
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
