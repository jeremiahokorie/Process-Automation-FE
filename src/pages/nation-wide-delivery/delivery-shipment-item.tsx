import { nairaFormat } from "@/lib/helpers";

const DeliveryShipmentItems = ({ shipmentItems }: any) => {
  return (
    <div className="md:p-6">
      <h2 className="text-2xl font-bold mb-6">Shipment Items</h2>
      <div className="overflow-x-auto w-full">
        <table className="min-w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-700">
                Item Name
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-700">
                Unit Cost
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-700">
                Quantity
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-700">
                Color
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-700">
                Size
              </th>
            </tr>
          </thead>
          <tbody>
            {shipmentItems.map((item: any, index: number) => (
              <tr
                key={index}
                className={`border-t border-gray-300 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
              >
                <td className="border border-gray-300 px-4 py-2 text-sm text-gray-600">
                  {item.itemName}
                </td>
                <td className="border border-gray-300 px-4 py-2 text-sm text-gray-600">
                  {nairaFormat.format(item.itemUnitCost)}
                </td>
                <td className="border border-gray-300 px-4 py-2 text-sm text-gray-600">
                  {item.itemQuantity}
                </td>
                <td className="border border-gray-300 px-4 py-2 text-sm text-gray-600">
                  {item.itemColour}
                </td>
                <td className="border border-gray-300 px-4 py-2 text-sm text-gray-600">
                  {item.itemSize}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DeliveryShipmentItems;
