import { Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import useGetDeliveryOption from "@/api/shipping/use-get-delivery-option";
import useGetPaymentTypes from "@/api/shipping/use-get-payment-types";
import { Button } from "@/components/ui/button";
import { nairaFormat } from "@/lib/helpers";
import AuthHTTP from "@/lib/http-client";
import { insured, pickupType } from "@/lib/constants";
import FloatingTextField from "@/components/ui/forms/floating-input";
import FeeDetailsSkeletonLoader from "@/components/FeeDetailsSkeletonLoader";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";

const DeliveryPackageInfo = ({ setCalculatedFee }: any) => {
  const { control, getValues, watch } = useFormContext();
  const [feeDetails, setFeeDetails] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "shipmentItems",
  });

  const { data: paymentTypes } = useGetPaymentTypes();
  const { data: deliveryTypes } = useGetDeliveryOption();

  const watchWeight = watch("weight");
  const watchInsure = watch("insure");
  const watchDeclaredValue = watch("declaredValue");

  const fetchDeliveryFee = useCallback(async () => {
    const data = getValues();

    const calculateFee = {
      destination: data?.recipientCity?.value,
      origin: data?.senderCity?.value,
      weight: Number(watchWeight),
      pickupType: "1",
      promoCode: "",
      recipientTownID: String(data?.recipientTownID?.value),
      isInsured: watchInsure,
      declaredValue: watchInsure === "No" ? 0.0 : Number(watchDeclaredValue),
    };

    setLoading(true);
    try {
      const response = await AuthHTTP.post(
        "api/operations/GetNextDayTariff",
        calculateFee,
      );
      console.log("Delivery fee response:", response);
      setCalculatedFee(response);
      setFeeDetails(response);
    } catch (error) {
      console.error("Error fetching delivery fee:", error);
    } finally {
      setLoading(false);
    }
  }, [
    getValues,
    setCalculatedFee,
    watchDeclaredValue,
    watchInsure,
    watchWeight,
  ]);

  useEffect(() => {
    const data = getValues();
    if (data?.recipientCity?.value && data?.senderCity?.value && watchWeight) {
      fetchDeliveryFee();
    }
  }, [fetchDeliveryFee, getValues, watchWeight]);

  const formatPaymentTypes = useMemo(() => {
    return paymentTypes?.map((item: any) => ({
      value: item.paymentType,
      label: item.paymentType,
    }));
  }, [paymentTypes]);

  const formatDeliveryTypes = useMemo(() => {
    return deliveryTypes?.map((item: any) => ({
      value: item.deliveryTypeName,
      label: item.deliveryTypeName,
    }));
  }, [deliveryTypes]);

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
          <div className=" grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div className="mt-2">
              <FloatingTextField
                className="py-3"
                label="Package Description"
                control={control}
                name="itemDescription"
              />
            </div>
            <div className="mt-2">
              <FloatingTextField
                className="py-3"
                label="Order No"
                control={control}
                name="orderNo"
              />
            </div>
            <div className="mt-1">
              <FloatingSelectField
                defaultValue=""
                label="Pickup Type"
                // disabled
                control={control}
                options={pickupType}
                name="pickupType"
              />
            </div>
            <div className="mt-1">
              <FloatingSelectField
                label="Delivery Type"
                // disabled
                control={control}
                options={formatDeliveryTypes}
                name="deliveryType"
              />
            </div>
          </div>
          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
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
                label="Payment Option"
                // disabled
                control={control}
                options={formatPaymentTypes}
                name="paymentType"
              />
            </div>
          </div>
          <div className="grid lg:grid-cols-3 grid-cols-1 gap-3">
            <div className="mt-1">
              <FloatingTextField
                className="py-3"
                label="Promo Code"
                control={control}
                name="promoCode"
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
                <div className="flex gap-4 items-center justify-between">
                  <h3 className="text-gray-500 text-base xl:text-base/5">
                    Delivery Fee:
                  </h3>
                  <p className="text-base">
                    {nairaFormat.format(feeDetails?.data?.deliveryFee)}
                  </p>
                </div>
                <div className="flex gap-4 items-center justify-between">
                  <h3 className="text-gray-500 text-base xl:text-base/5">
                    VAT Amount:
                  </h3>
                  {nairaFormat.format(feeDetails?.data?.vatAmount)}
                </div>
                <div className="flex gap-4 items-cente justify-between">
                  <h3 className="text-gray-500 text-base xl:text-base/5">
                    Total Amount (Delivery Fee + VAT Amount):
                  </h3>
                  {nairaFormat.format(feeDetails?.data?.totalAmount)}
                </div>
              </div>
            </>
          )
        )}

        <h2 className="text-base font-semibold leading-7 text-gray-900 py-5">
          Item Details
        </h2>
        <div className="flex justify-end">
          <Button
            className=" text-white hover:bg-flame"
            type="button"
            label="Add Item"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              append({
                itemName: "",
                itemUnitCost: "",
                itemQuantity: "",
                itemColour: "",
                itemSize: "",
              });
            }}
          />
        </div>

        {fields.map((field, index, arr) => {
          return (
            <div>
              <div
                className="flex items-center justify-between pt-3"
                key={field.id}
              >
                <h4 className="text-green-600 text-lg">
                  Shipment Items {index + 1}
                </h4>
                {arr.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => remove(index)}
                  >
                    <Trash2 size={20} color="red" />
                  </Button>
                )}
              </div>
              <div className="grid lg:grid-cols-5 md:grid-cols-1 gap-x-6 md:gap-y-4 gap-y-2 sm:grid-cols-2">
                <div className="mt-2">
                  <FloatingTextField
                    className="py-3"
                    label="Item Name"
                    control={control}
                    name={`shipmentItems.${index}.itemName`}
                  />
                </div>
                <div className="mt-2">
                  <FloatingTextField
                    className="py-3"
                    label="Item Unit Cost"
                    control={control}
                    name={`shipmentItems.${index}.itemUnitCost`}
                    type="number"
                  />
                </div>
                <div className="mt-2">
                  <FloatingTextField
                    className="py-3"
                    label="Item Quantity"
                    control={control}
                    name={`shipmentItems.${index}.itemQuantity`}
                    type="number"
                  />
                </div>
                <div className="mt-2">
                  <FloatingTextField
                    className="py-3"
                    label="Item Color"
                    control={control}
                    name={`shipmentItems.${index}.itemColour`}
                  />
                </div>
                <div className="mt-2">
                  <FloatingTextField
                    className="py-3"
                    label="Item Size"
                    control={control}
                    name={`shipmentItems.${index}.itemSize`}
                    type="number"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DeliveryPackageInfo;
