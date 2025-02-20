const steps = [
  {
    step: 1,
    title: "Sender Information",
    fields: ["senderName", "senderPhone", "senderEmail", "senderAddress"],
    show: true,
  },
  {
    step: 2,
    title: "Recipient Information",
    fields: [
      "recipientName",
      "recipientPhone",
      "recipientEmail",
      "recipientAddress",
    ],
    show: true,
  },
  {
    step: 3,
    title: "Package Information",
    fields: ["itemDescription", "weight", "itemName", "declaredValue"],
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