import { useFormContext } from "react-hook-form";
// import ShipmentItems from "./shipment-item";
import { nairaFormat } from "@/lib/helpers";

const DeliveryReviewInformation = ({ calculatedFee }: any) => {
  const { getValues } = useFormContext();
  // const shipmentItems = getValues()?.shipmentItems;

  return (
    <>
      <div className="pb-8">
        <h2 className="text-base font-semibold leading-7 text-gray-900 py-3">
          Delivery Fee Details
        </h2>
        <div className="flex md:flex-row flex-col justify-around gap-10 border p-3">
          <div className="">
            <h3 className="text-gray-500 text-base xl:text-base/5">
              Distance in KM
            </h3>
            <p className="text-base">{calculatedFee?.data?.distanceKM}</p>
          </div>
          <div className="">
            <h3 className="text-gray-500 text-base xl:text-base/5">
              Delivery Fee:
            </h3>
            <p className="text-base">
              {nairaFormat.format(calculatedFee?.data?.deliveryFee)}
            </p>
          </div>
          <div className="">
            <h3 className="text-gray-500 text-base xl:text-base/5">
              Insurance Amount
            </h3>
            <p className="text-base">
              {nairaFormat.format(calculatedFee?.data?.insuranceAmount)}
            </p>
          </div>
          <div className="">
            <h3 className="text-gray-500 text-base xl:text-base/5">
              VAT Amount:
            </h3>
            {nairaFormat.format(calculatedFee?.data?.vatAmount)}
          </div>
          <div className="">
            <h3 className="text-gray-500 text-base xl:text-base/5">
              Payment Gateway Charges:
            </h3>
            {nairaFormat.format(calculatedFee?.data?.paymentGatewayFee)}
          </div>
          <div className="">
            <h3 className="text-gray-500 text-base xl:text-base/5">
              Total Amount Payable
            </h3>
            {nairaFormat.format(calculatedFee?.data?.totalAmountPayable)}
          </div>
        </div>
      </div>

      <section className="grid lg:grid-cols-3 grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Sender Name
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.senderName}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Sender Phone
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.senderPhone}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Sender Email
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.senderEmail}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Sender Address
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.senderAddress}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Recipient Name
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.recipientName}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Recipient Phone
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.recipientPhone}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Recipiennt Email
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.recipientEmail}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Recipient Address
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.recipientAddress}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Description
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.itemDescription}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Item Name
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.itemName}
            </span>
          </div>
          {/* <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Weight
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.weight}
            </span>
          </div> */}
        </div>
      </section>
    </>
  );
};

export default DeliveryReviewInformation;
