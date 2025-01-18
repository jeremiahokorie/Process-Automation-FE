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

// {
//   "senderName": "Laith Rice",
//   "senderPhone": "+1 (624) 334-7567",
//   "senderEmail": "cety@mailinator.com",
//   "senderCity": {
//       "value": "ABA",
//       "label": "ABA"
//   },
//   "senderAddress": "xfghjkl",
//   "pickup": "my-address",
//   "recipientName": "Jame",
//   "recipientEmail": "jmes@gmail.com",
//   "recipientAddress": "hijk",
//   "recipientCity": {
//       "value": "AWK",
//       "label": "AWKA"
//   },
//   "recipientPhone": "09028929920",
//   "recipientTownID": "",
//   "pickup2": "my-address",
//   "description": "Aut aute tempore ne",
//   "weight": "443",
//   "paymentType": "Pay On Delivery",
//   "deliveryType": "Normal Delivery",
//   "orderNo": "3333",
//   "shiptmentItems": [
//       {
//           "itemName": "2345",
//           "itemUnitCost": "233",
//           "itemQuantity": "345",
//           "itemColour": "345",
//           "itemSize": "2345"
//       },
//       {
//           "itemName": "sdfsg",
//           "itemUnitCost": "234",
//           "itemQuantity": "2345",
//           "itemColour": "2345",
//           "itemSize": "3245"
//       }
//   ]
// }
