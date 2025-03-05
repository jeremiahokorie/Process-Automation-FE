export default function FeeDetailsSkeletonLoader() {
  // Create an array to render multiple similar skeleton items
  const skeletonItems = [
    "Distance in KM",
    "Delivery Fee:",
    "Insurance Amount",
    "VAT Amount:",
    "Payment Gateway Charges:",
    "Total Amount Payable",
  ];

  return (
    <div className="flex md:flex-row flex-col justify-around gap-10 border p-3 animate-pulse">
      {skeletonItems.map((label, index) => (
        <div key={index} className="">
          <h3 className="text-gray-500 text-base xl:text-base/5">{label}</h3>
          <div className="h-6 w-20 bg-gray-200 rounded mt-1"></div>
        </div>
      ))}
    </div>
  );
}
