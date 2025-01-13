import useGetDeliveryOption from "@/api/shipping/use-get-delivery-option";
import useGetPaymentTypes from "@/api/shipping/use-get-payment-types";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/forms";
import { Trash2 } from "lucide-react";
import { useEffect, useMemo } from "react";

import { useFieldArray, useFormContext } from "react-hook-form";

const PackageInfo = ({ setCalculatedFee }: any) => {
  const { control, getValues, watch } = useFormContext();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "shiptmentItems",
  });

  const { data: paymentTypes } = useGetPaymentTypes();
  const { data: deliveryTypes } = useGetDeliveryOption();
  // const watchWeight = watch("weight");
  // const data = getValues();

  // const calculateFee = {
  //   destination: data?.recipientCity,
  //   origin: data?.senderCity,
  //   weight: watchWeight,
  //   // onForwardingTownID: data?.
  // };

  // useEffect(() => {
  //   setCalculatedFee(calculateFee);
  // }, [setCalculatedFee, calculateFee]);
  const watchWeight = watch("weight");

  console.log({ watchWeight });

  useEffect(() => {
    const data = getValues();

    const calculateFee = {
      destination: data?.recipientCity,
      origin: data?.senderCity,
      weight: watchWeight,
    };

    setCalculatedFee(calculateFee);
  }, [watch, getValues, setCalculatedFee, watchWeight]);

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

        <div className="md:mt-10 mt-5 grid lg:grid-cols-1 md:grid-cols-1 gap-x-6 md:gap-y-4 gap-y-2 sm:grid-cols-2">
          <div className=" grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div className="mt-2">
              <TextField
                label="Package Description"
                control={control}
                name="description"
              />
            </div>
            <div className="mt-2">
              <TextField
                label="Package Weight(KG)"
                control={control}
                name="weight"
                type="number"
              />
            </div>
          </div>

          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div className="mt-1">
              <SelectField
                label="Payment Option"
                // disabled
                control={control}
                options={formatPaymentTypes}
                name="paymentType"
              />
            </div>
            <div className="mt-1">
              <SelectField
                label="Delivery Option"
                // disabled
                control={control}
                options={formatDeliveryTypes}
                name="deliveryType"
              />
            </div>
          </div>
          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div className="mt-1">
              <TextField
                label="Order No"
                control={control}
                name="orderNo"
                type="number"
              />
            </div>
          </div>
        </div>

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
                  <TextField
                    label="Item Name"
                    control={control}
                    name={`shiptmentItems.${index}.itemName`}
                    // type="number"
                  />
                </div>
                <div className="mt-2">
                  <TextField
                    label="Item Unit Cost"
                    control={control}
                    name={`shiptmentItems.${index}.itemUnitCost`}
                    type="number"
                  />
                </div>
                <div className="mt-2">
                  <TextField
                    label="Item Quantity"
                    control={control}
                    name={`shiptmentItems.${index}.itemQuantity`}
                    type="number"
                  />
                </div>
                <div className="mt-2">
                  <TextField
                    label="Item Color"
                    control={control}
                    name={`shiptmentItems.${index}.itemColour`}
                    // type="number"
                  />
                </div>
                <div className="mt-2">
                  <TextField
                    label="Item Size"
                    control={control}
                    name={`shiptmentItems.${index}.itemSize`}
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

export default PackageInfo;
