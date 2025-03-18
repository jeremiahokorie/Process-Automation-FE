// import { Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
// import { Button } from "@/components/ui/button";
// import { SelectField, TextField } from "@/components/ui/forms";
import { nairaFormat } from "@/lib/helpers";
import AuthHTTP from "@/lib/http-client";
import { insured } from "@/lib/constants";
import { toast } from "sonner";
import FloatingTextField from "@/components/ui/forms/floating-input";
import FeeDetailsSkeletonLoader from "@/components/FeeDetailsSkeletonLoader";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";

const DeliveryPackageInfo = ({ setCalculatedFee }: any) => {
  const { control, getValues, watch, setValue } = useFormContext();
  const [feeDetails, setFeeDetails] = useState<any>({});
  const [loading, setLoading] = useState(false);

  // const watchWeight = watch("weight");
  const watchDeclaredValue = watch("declaredValue");
  const watchInsureShipment = watch("insureShipment");

  const fetchDeliveryFee = useCallback(async () => {
    const data = getValues();

    const calculateFee = {
      destination: data?.recipientAddress,
      origin: data?.senderAddress,
      weight: Number(0),
      declaredValue:
        watchInsureShipment === "No" ? 0.0 : Number(watchDeclaredValue),
    };

    setLoading(true);
    try {
      const response = await AuthHTTP.post(
        "api/operations/GetSamedayTariff",
        calculateFee,
      );
      console.log("Delivery fee response:", response);
      if (response?.data?.totalAmountPayable > 0) {
        setCalculatedFee(response);
        setFeeDetails(response);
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
  }, [getValues, setCalculatedFee, watchInsureShipment, watchDeclaredValue]);

  useEffect(() => {
    setValue("weight", "BIKE SIZE SHIPMENT");
  }, [setValue]);

  useEffect(() => {
    // Additional check to ensure required data is available
    const data = getValues();
    if (data?.recipientAddress && data?.senderAddress) {
      fetchDeliveryFee();
    }
  }, [fetchDeliveryFee, getValues]);

  // useEffect(() => {
  //   const data = getValues();
  //   setValue("weight", "BIKE SIZE SHIPMENT");

  //   const calculateFee = {
  //     destination: data?.recipientAddress,
  //     origin: data?.senderAddress,
  //     weight: Number(0),
  //     declaredValue: watchInsureShipment === "No" ? 0.0 : watchDeclaredValue,
  //   };

  //   const fetchDeliveryFee = async () => {
  //     setLoading(true);
  //     try {
  //       const response = await AuthHTTP.post(
  //         "api/operations/GetSamedayTariff",
  //         calculateFee
  //       );
  //       console.log("Delivery fee response:", response);
  //       if (response?.data?.totalAmountPayable > 0) {
  //         setCalculatedFee(response);
  //         setFeeDetails(response);
  //       } else
  //         toast.error("Failed", {
  //           description: response?.data?.responseMessage,
  //         });
  //     } catch (error) {
  //       console.error("Error fetching delivery fee:", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchDeliveryFee(); // Trigger the mutation
  // }, [
  //   getValues,
  //   setCalculatedFee,
  //   watchWeight,
  //   watchDeclaredValue,
  //   watchInsureShipment,
  //   setValue,
  // ]);

  console.log({ feeDetails });

  return (
    <div>
      <div>
        <h2 className="text-base font-semibold leading-7 text-gray-900">
          Package Information
        </h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          Please provide package Information.
        </p>

        <div className="mt-5 grid lg:grid-cols-1 md:grid-cols-1 gap-x-6 md:gap-y-4 gap-y-2 sm:grid-cols-2">
          <div className=" grid lg:grid-cols-1 grid-cols-1 gap-3">
            <div className="mt-2">
              <FloatingTextField
                label="Package Description"
                control={control}
                name="itemDescription"
                className="py-3"
              />
            </div>
            <div className="mt-2">
              <FloatingTextField
                label="Item Name"
                control={control}
                name="itemName"
                className="py-3"
              />
            </div>
            <div className=" grid lg:grid-cols-2 grid-cols-1 gap-3">
              <div className="mt-2">
                <FloatingSelectField
                  label="Insure?"
                  // disabled
                  control={control}
                  options={insured}
                  name="insureShipment"
                />
              </div>
              {watchInsureShipment === "Yes" && (
                <div className="mt-2">
                  <FloatingTextField
                    label="Declared Value  (Naira)"
                    control={control}
                    name="declaredValue"
                    className="py-3"
                  />
                </div>
              )}
            </div>

            <div className="mt-2">
              <FloatingTextField
                className="py-3"
                disabled
                label="Package Weight"
                control={control}
                name="weight"
                // type="number"
              />
            </div>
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
    </div>
  );
};

export default DeliveryPackageInfo;
