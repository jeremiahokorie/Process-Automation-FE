import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import { Inputs, rateSchema } from "@/validations/rate-schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { SubmitHandler, useForm } from "react-hook-form";
import { LuWeight } from "react-icons/lu";
import { useJsApiLoader, StandaloneSearchBox } from "@react-google-maps/api";
import { useRef, useState } from "react";
import config from "@/@config";
import AuthHTTP from "@/lib/http-client";
import { toast } from "sonner";
import { nairaFormat } from "@/lib/helpers";
import FeeDetailsSkeletonLoader from "@/components/FeeDetailsSkeletonLoader";

const RateForm = () => {
  const inputRef = useRef<any>(null);
  const [loading, setLoading] = useState(false);
  const [feeDetails, setFeeDetails] = useState<any>({});

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: config.googleApiKey,
    libraries: ["places"],
  });

  const handleOnplacesChanged = () => {
    const address = inputRef.current.getPlaces();
    console.log({ address });
  };
  const { control, handleSubmit, register, reset } = useForm<Inputs>({
    resolver: yupResolver(rateSchema),
    defaultValues: {
      from: "",
      to: "",
      weight: 0.5,
    },
  });

  const processForm: SubmitHandler<Inputs> = async (data) => {
    // loginUser(data);
    console.log({ data });
    const formattedData = {
      origin: data?.from,
      destination: data?.to,
      weight: 0.5,
    };

    setLoading(true);
    try {
      const response = await AuthHTTP.post(
        "api/operations/GetSamedayTariff",
        formattedData,
      );
      console.log("Delivery fee response:", response);
      if (response?.data?.totalAmountPayable > 0) {
        setFeeDetails(response);
        reset();
      } else {
        toast.error("Failed", {
          description: response?.data?.responseMessage,
        });
      }
    } catch (error) {
      console.error("Error fetching delivery fee:", error);
      toast.error("Error calculating delivery fee");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div>
      <div className="pb-3 text-center">
        <span className="bg-flame text-white px-2 py-1 rounded-md font-jarkartaMedium md:text-base text-xs">
          Note: Estimated same day delivery must be BIKE SIZE SHIPMENT
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="">
          <label
            htmlFor="senderAddress"
            className="font-extrabold font-jarkartaBold"
          >
            From
          </label>
          {isLoaded && (
            <StandaloneSearchBox
              onLoad={(ref) => (inputRef.current = ref)}
              onPlacesChanged={handleOnplacesChanged}
            >
              <input
                {...register("from")}
                type="text"
                name="from"
                placeholder="start typing your address"
                className="py-3 rounded-full"
              />
            </StandaloneSearchBox>
          )}
        </div>

        <div className="">
          <label
            htmlFor="senderAddress"
            className="font-extrabold font-jarkartaBold"
          >
            To
          </label>
          {isLoaded && (
            <StandaloneSearchBox
              onLoad={(ref) => (inputRef.current = ref)}
              onPlacesChanged={handleOnplacesChanged}
            >
              <input
                {...register("to")}
                type="text"
                name="to"
                placeholder="start typing your address"
                className="py-3 rounded-full"
              />
            </StandaloneSearchBox>
          )}
        </div>
      </div>
      <div className="md:flex items-center justify-center gap-5 md:mt-10 mt-5">
        <div>
          <TextField
            disabled
            label="Weight"
            name="weight"
            type="number"
            control={control}
            icon={<LuWeight size={18} />}
            iconPosition="left"
            placeholder="weight"
            className="rounded-full"
          />
        </div>

        <div className="md:mt-7 mt-5">
          <Button
            onClick={handleSubmit(processForm)}
            className=" px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium tracking-tight"
          >
            {loading ? "Please wait..." : "Get a quote"}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="pt-4">
          <FeeDetailsSkeletonLoader />
        </div>
      ) : (
        feeDetails?.data?.totalAmount > 0 && (
          <>
            <h2 className="text-base font-semibold leading-7 text-gray-900 py-3">
              Delivery Fee Details
            </h2>
            <div className="flex md:flex-row flex-col justify-around gap-10 border p-3">
              <div className="">
                <h3 className="text-gray-500 text-base xl:text-base/5">
                  Distance in KM
                </h3>
                <p className="text-base">{feeDetails?.data?.distanceKM}</p>
              </div>
              <div className="">
                <h3 className="text-gray-500 text-base xl:text-base/5">
                  Delivery Fee:
                </h3>
                <p className="text-base">
                  {nairaFormat.format(feeDetails?.data?.deliveryFee)}
                </p>
              </div>
              <div className="">
                <h3 className="text-gray-500 text-base xl:text-base/5">
                  Insurance Amount
                </h3>
                <p className="text-base">
                  {" "}
                  {nairaFormat.format(feeDetails?.data?.insuranceAmount)}
                </p>
              </div>
              <div className="">
                <h3 className="text-gray-500 text-base xl:text-base/5">
                  VAT Amount:
                </h3>
                {nairaFormat.format(feeDetails?.data?.vatAmount)}
              </div>
              <div className="">
                <h3 className="text-gray-500 text-base xl:text-base/5">
                  Payment Gateway Charges:
                </h3>
                {nairaFormat.format(feeDetails?.data?.paymentGatewayFee)}
              </div>
              <div className="">
                <h3 className="text-gray-500 text-base xl:text-base/5">
                  Total Amount Payable
                </h3>
                {nairaFormat.format(feeDetails?.data?.totalAmountPayable)}
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
};

export default RateForm;
