import { TextField } from "@/components/ui/forms";
import MapTrack from "./Map";
import { Button } from "@/components/ui/button";
import { SubmitHandler, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Inputs, trackSchema } from "@/validations/track-shema";
import { CiLocationOn } from "react-icons/ci";

const deliveryStatus = [
  {
    status: "Payment confirmation",
    date: "Dec 12, 2024",
  },
  {
    status: "Order is being packed",
    date: "Dec 12, 2024",
  },
  {
    status: "Awaiting shipment",
    date: "Dec 13, 2024",
  },
  {
    status: "Order shipped",
    date: "Dec 13, 2024",
  },
  {
    status: "Courier company received order",
    date: "Dec 14, 2024",
  },
  {
    status: "Rider picked up order",
    date: "Dec 15, 2024",
  },
  {
    status: "Order arrived at customer location",
    date: "Dec 15, 2024",
  },
  {
    status: "Order delivered",
    date: "Dec 15, 2024",
  },
];

const TrackMap = () => {
  const allowedMap = true;
  const { control, handleSubmit } = useForm<Inputs>({
    resolver: yupResolver(trackSchema),
    defaultValues: {
      trackingNumber: "",
    },
  });

  const processForm: SubmitHandler<Inputs> = async (data) => {
    // loginUser(data);
    console.log({ data });
  };
  return (
    <section className="flex flex-col sm:flex-row gap-4">
      <div className="max-w-md mx-auto p-4 bg-gray-100 rounded-lg shadow-md">
        <div className="flex gap-3 items-center py-4">
          <div>
            <TextField
              // label="From"
              name="trackingNumber"
              control={control}
              icon={<CiLocationOn size={24} />}
              iconPosition="left"
              placeholder="Tracking Number"
              className="rounded-md max-w-md"
            />
          </div>
          <Button
            onClick={handleSubmit(processForm)}
            className=" px-6 py-1 rounded-full text-white hover:bg-flame font-medium tracking-tight md:w-32 w-auto"
          >
            Check
          </Button>
        </div>
        {/* <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">
          Order Tracking Details
        </h2> */}
        <div className="relative">
          {deliveryStatus.map((item, index) => (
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
                  {item.status}
                </p>
                <p
                  className={`text-sm ${
                    index === deliveryStatus.length - 1
                      ? "text-gray-500"
                      : "text-gray-400"
                  }`}
                >
                  {item.date}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="lg:mx-auto overflow-hidden">
        <MapTrack allowedMap={allowedMap} />
      </div>
    </section>
  );
};

export default TrackMap;
