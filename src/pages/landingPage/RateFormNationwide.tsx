import { Button } from "@/components/ui/button";
// import { TextField } from "@/components/ui/forms";
// import { Inputs, rateSchema } from "@/validations/rate-schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { SubmitHandler, useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import * as yup from "yup";
import AuthHTTP from "@/lib/http-client";
import { nairaFormat } from "@/lib/helpers";
import FeeDetailsSkeletonLoader from "@/components/FeeDetailsSkeletonLoader";
import FloatingReactSelectField from "@/components/ui/forms/floating-react-select";
import FloatingTextField from "@/components/ui/forms/floating-input";
import useGetCities from "@/api/shipping/use-get-cities";
import { DeliveryProps, ItemProps } from "../OrderEdit/order-edit";
import useGetDropOffAddress from "@/api/shipping/use-get-dropoff-address";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { insured } from "@/lib/constants";
import { toast } from "sonner";

const rateSchema = yup.object({
  senderCity: yup.object().required("Sender City is required"),
  recipientCity: yup.object().required("Recipient City is required"),
  recipientTownID: yup.object().required("Recipient Town is required"),
  weight: yup.number().required("Weight is required"),
  declaredValue: yup.number().optional(),
  insure: yup.string(),
  // volume: yup.string().required("Volume is required"),
  // width: yup.string().required("Width is required"),
  // height: yup.string().required("height is required"),
});

export type Inputs = yup.InferType<typeof rateSchema>;

const RateFormNationWide = () => {
  const [loading, setLoading] = useState(false);
  const [feeDetails, setFeeDetails] = useState<any>({});

  const { control, handleSubmit, reset, watch } = useForm<Inputs>({
    resolver: yupResolver(rateSchema),
    defaultValues: {
      senderCity: {},
      recipientCity: {},
      recipientTownID: {},
      weight: 0,
      declaredValue: 0.0,
      insure: "",
    },
  });

  const cityCode = watch("recipientCity") as any;
  const watchInsure = watch("insure");

  const fetchDataOption = useMemo(() => {
    const params: any = {};
    if (cityCode) {
      params.cityCode = cityCode?.value;
    }
    return params;
  }, [cityCode]);

  const { data: cities, isLoading } = useGetCities();
  const { data: dropoffaddress, isLoading: isLoadingDeliveryTown } =
    useGetDropOffAddress(fetchDataOption);

  const formatDeliveryTown = useMemo(() => {
    return dropoffaddress?.map((item: DeliveryProps) => ({
      value: item.townId,
      label: item.townName,
    }));
  }, [dropoffaddress]);

  const formatCities = useMemo(() => {
    return cities?.map((item: ItemProps) => ({
      value: item.cityCode,
      label: item.cityName,
    }));
  }, [cities]);

  const processForm: SubmitHandler<Inputs> = async (data: any) => {
    // loginUser(data);
    console.log({ data });

    const formattedData = {
      destination: data?.recipientCity?.value,
      origin: data?.senderCity?.value,
      weight: Number(data.weight),
      pickupType: "1",
      promoCode: "",
      recipientTownID: String(data?.recipientTownID?.value),
      isInsured: data?.insure,
      declaredValue: data?.insure === "No" ? 0.0 : Number(data?.declaredValue),
    };

    console.log({ formattedData });

    setLoading(true);
    try {
      const response = await AuthHTTP.post(
        "api/operations/GetNextDayTariff",
        formattedData,
      );
      setFeeDetails(response);
      if (response) {
        reset();
      }
    } catch (error) {
      console.error("Error fetching delivery fee:", error);
      toast.error("Error calculating delivery fee");
    } finally {
      setLoading(false);
    }

    // setLoading(true);
    // try {
    //   const response = await AuthHTTP.post(
    //     "api/operations/GetSamedayTariff",
    //     formattedData
    //   );
    //   console.log("Delivery fee response:", response);
    //   if (response?.data?.totalAmountPayable > 0) {
    //     setFeeDetails(response);
    //     reset();
    //   } else {
    //     toast.error("Failed", {
    //       description: response?.data?.responseMessage,
    //     });
    //   }
    // } catch (error) {
    //   console.error("Error fetching delivery fee:", error);
    //   toast.error("Error calculating delivery fee");
    // } finally {
    //   setLoading(false);
    // }
  };
  return (
    <div>
      <div className="grid lg:grid-cols-3 sm:grid-cols-1 gap-3">
        <div>
          <FloatingReactSelectField
            label="Select Pickup City"
            control={control}
            name="senderCity"
            options={formatCities}
            isLoading={isLoading}
            isDisabled={isLoading}
          />
        </div>
        <div>
          <FloatingReactSelectField
            label="Delivery City"
            control={control}
            name="recipientCity"
            options={formatCities}
            isLoading={isLoading}
            isDisabled={isLoading}
          />
        </div>
        <div>
          <FloatingReactSelectField
            label="Delivery Town"
            control={control}
            name="recipientTownID"
            options={formatDeliveryTown}
            isLoading={isLoadingDeliveryTown}
            isDisabled={isLoadingDeliveryTown}
          />
        </div>
      </div>
      <div className="grid lg:grid-cols-3 grid-cols-1 gap-3">
        <div className="mt-1">
          <FloatingTextField
            className="py-3"
            label="Package Weight(KG)"
            control={control}
            name="weight"
            type="number"
          />
        </div>
        <div className="mt-1">
          <FloatingSelectField
            label="Insure?"
            // disabled
            control={control}
            options={insured}
            name="insure"
          />
        </div>
        {watchInsure === "Yes" && (
          <div className="mt-1">
            <FloatingTextField
              className="py-3"
              label="Declared Value (Naira)"
              control={control}
              name="declaredValue"
            />
          </div>
        )}
      </div>

      <div className="md:mt-5 mt-5">
        <Button
          onClick={handleSubmit(processForm)}
          className=" px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium tracking-tight"
        >
          {loading ? "Please wait..." : "Get a quote"}
        </Button>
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

export default RateFormNationWide;
