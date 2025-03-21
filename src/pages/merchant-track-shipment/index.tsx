import { getTrackWaybillNumber } from "@/api/shipping/use-get-tracking";
import { DisplayIcon } from "@/components";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import { trackSchema, Inputs } from "@/validations/track-shema";
import { yupResolver } from "@hookform/resolvers/yup";
import { MessagesSquare } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { CiLocationOn } from "react-icons/ci";
import { toast } from "sonner";
import MapTrack from "../landingPage/Map";
import { format } from "date-fns";

const MerchantTrackShipment = () => {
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

  return (
    <section className="p-4">
      <div className="flex items-center gap-5 py-5">
        <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
        <div>
          <p className="text-lg font-medium">Track Shipment</p>
          <p className="text-sm text-gray-500">
            This is to track shipment status
          </p>
        </div>
      </div>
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
              label="Check"
              onClick={processForm}
              isLoading={loading}
            />
          </div>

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
    </section>
  );
};

export default MerchantTrackShipment;
