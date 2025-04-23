import { TextField } from "@/components/ui/forms";
import MapTrack from "./Map";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Inputs, trackSchema } from "@/validations/track-shema";
import { CiLocationOn } from "react-icons/ci";
import { useState } from "react";
import { getTrackWaybillNumber } from "@/api/shipping/use-get-tracking";
import { toast } from "sonner";
import { format } from "date-fns";

// const deliveryStatus = [
//   {
//     status: "Payment confirmation",
//     date: "Dec 12, 2024",
//   },
//   {
//     status: "Order is being packed",
//     date: "Dec 12, 2024",
//   },
//   {
//     status: "Awaiting shipment",
//     date: "Dec 13, 2024",
//   },
//   {
//     status: "Order shipped",
//     date: "Dec 13, 2024",
//   },
//   {
//     status: "Courier company received order",
//     date: "Dec 14, 2024",
//   },
//   {
//     status: "Rider picked up order",
//     date: "Dec 15, 2024",
//   },
//   {
//     status: "Order arrived at customer location",
//     date: "Dec 15, 2024",
//   },
//   {
//     status: "Order delivered",
//     date: "Dec 15, 2024",
//   },
// ];

const TrackMap = () => {
  // const reversedStatus = [...deliveryStatus].reverse();
  const [allowedMap, setAllowedMap] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shipmentData, setShipmentData] = useState([]);
  const { control, watch, reset } = useForm<Inputs>({
    resolver: yupResolver(trackSchema),
    defaultValues: {
      waybillNumber: "",
    },
  });

  const watchWayBill = watch("waybillNumber");

  const processForm = async () => {
    try {
      setLoading(true);
      const response = await getTrackWaybillNumber({
        waybillNumber: watchWayBill,
      });
      if (response?.length > 0) {
        toast.success("Shipment Status", {
          description: response[0]?.statusDescription,
        });
        setShipmentData(response);
        setAllowedMap(true);
        reset();
      } else
        toast.error("Failed", {
          description: "Can't confirm status at the moment",
        });
      setLoading(false);
    } catch (error: any) {
      console.log({ error });
      toast.error("Failed", {
        description: "Can't confirm status at the moment",
      });
    } finally {
      setLoading(false);
    }
  };

  console.log({ shipmentData });

  return (
    <section className="flex flex-col sm:flex-row gap-4">
      <div className="max-w-md mx-auto p-4 bg-gray-100 rounded-lg shadow-md">
        <div className="flex gap-3 items-center py-4">
          <div>
            <TextField
              // label="From"
              name="waybillNumber"
              control={control}
              icon={<CiLocationOn size={24} />}
              iconPosition="left"
              placeholder="Waybill Number"
              className="rounded-md max-w-md"
            />
          </div>
          <Button
            className="px-6 py-1 rounded-md text-white hover:bg-flame font-medium tracking-tight md:w-32 w-auto"
            type="button"
            label="Track Delivery"
            onClick={processForm}
            isLoading={loading}
          />
        </div>
        {/* <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">
          Order Tracking Details
        </h2> */}
        {/* <div className="relative">
          {shipmentData.map((item: any, index) => (
            <div key={index} className="mb-6 last:mb-0 flex items-start">
              <div className="flex flex-col items-center">
                <div
                  className={`w-3 h-3 rounded-full mt-1 ${
                    index === deliveryStatus.length - 1
                      ? "bg-green-500"
                      : "bg-gray-300"
                  }`}
                />
                {index !== deliveryStatus.length - 1 && (
                  <div className="h-full w-px bg-blue-500" />
                )}
              </div>
              <div className="ml-4">
                <p
                  className={`font-medium ${
                    index === deliveryStatus.length - 1
                      ? "text-gray-700"
                      : "text-gray-400"
                  }`}
                >
                  {item.statusDescription}
                </p>
                <p
                  className={`text-sm ${
                    index === deliveryStatus.length - 1
                      ? "text-gray-500"
                      : "text-gray-400"
                  }`}
                >
                  {item.statusDate}
                </p>
              </div>
            </div>
          ))}
        </div> */}

        <div className="relative">
          {shipmentData.map((item: any, index) => (
            <div key={index} className="flex mb-8 relative">
              {/* Line connecting dots */}
              {index < shipmentData.length - 1 && (
                <div className="absolute left-2.5 top-4 w-px h-full bg-gray-200"></div>
              )}

              {/* Status dot */}
              <div className="relative z-10">
                <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center">
                  {index === 0 && (
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  )}
                </div>
              </div>

              {/* Status text */}
              <div className="ml-4">
                <h3 className="text-base font-medium text-gray-500">
                  {item?.statusDescription}
                </h3>
                <p className="text-sm text-gray-400">
                  {" "}
                  {format(item.statusDate, "yyyy-MM-dd: HH:mm")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {allowedMap && (
        <div className="lg:mx-auto overflow-hidden">
          <MapTrack allowedMap={allowedMap} />
        </div>
      )}
    </section>
  );
};

export default TrackMap;
