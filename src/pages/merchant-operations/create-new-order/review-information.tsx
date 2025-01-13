import { useFormContext } from "react-hook-form";
import ShipmentItems from "./shipment-item";

const ReviewInformation = () => {
  const { getValues } = useFormContext();
  console.log(getValues());
  const shipmentItems = getValues().shiptmentItems;

  return (
    <>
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
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Sender City
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.senderCity?.label}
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
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Recipient City
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.recipientCity?.label}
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
              {getValues()?.description}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Weight
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.weight}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Payment Type
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.paymentType}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Delivery Type
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.deliveryType}
            </span>
          </div>
          <div className="flex flex-col gap-1 flex-wrap">
            <div className="flex gap-1">
              <span className="text-gray-500 text-sm xl:text-base/5">
                Order No
              </span>
            </div>
            <span className="text-sm xl:text-base font-normal break-all">
              {getValues()?.orderNo}
            </span>
          </div>
        </div>
      </section>
      <section>
        <div>
          <ShipmentItems shipmentItems={shipmentItems} />
        </div>
      </section>
    </>
  );
};

export default ReviewInformation;
