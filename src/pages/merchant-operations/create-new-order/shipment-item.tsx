const ShipmentItems = ({ shipmentItems }: any) => {
  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Shipment Items</h2>
      <div className="space-y-6 grid lg:grid-cols-3 grid-cols-1 gap-4">
        {shipmentItems.map((item: any, index: any) => (
          <div
            key={index}
            className="p-6 border border-gray-300 rounded-lg shadow-md hover:bg-gray-100 transition duration-200"
          >
            {/* <h3 className="text-xl font-semibold mb-4">{item.itemName}</h3> */}
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Item Name</span>
              <span className="text-gray-600">${item.itemName}</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Unit Cost:</span>
                <span className="text-gray-600">${item.itemUnitCost}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Quantity:</span>
                <span className="text-gray-600">{item.itemQuantity}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Color:</span>
                <span className="text-gray-600">{item.itemColour}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Size:</span>
                <span className="text-gray-600">{item.itemSize}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShipmentItems;
