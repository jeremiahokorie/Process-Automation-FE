import useGetCities from "@/api/shipping/use-get-cities";
import useGetDropOffAddress from "@/api/shipping/use-get-dropoff-address";
import { SelectField, TextField } from "@/components/ui/forms";
import { useCallback, useEffect, useMemo } from "react";
import { useFormContext } from "react-hook-form";

export interface ItemProps {
  cityCode?: string;
  cityName: number;
}

export interface DeliveryProps {
  townId: string;
  townName: string;
}

// const formatRecipientCity = (recipientCity: any) => {
//   return recipientCity ? { value: recipientCity, label: recipientCity } : null;
// };

// const formatRecipientTownID = (recipientTownID: any) => {
//   return recipientTownID
//     ? { value: recipientTownID, label: recipientTownID }
//     : null;
// };

const EditRecipientInfo = ({ orderResponse }: any) => {
  const {
    control,
    watch,
    setValue,
    // formState: { errors },
  } = useFormContext();

  const cityCode = watch("recipientCity");

  const fetchDataOption = useMemo(() => {
    const params: any = {};
    if (cityCode) {
      // params.cityCode = cityCode?.value;
      params.cityCode = cityCode;
    }
    return params;
  }, [cityCode]);

  const { data: cities } = useGetCities();
  const { data: dropoffaddress } = useGetDropOffAddress(fetchDataOption);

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

  const formatRecipientCity = useCallback(
    (recipientCity: any) => {
      const matchedCity = formatCities?.find(
        (city: any) => city.value === recipientCity,
      );
      return matchedCity
        ? matchedCity
        : { value: recipientCity, label: recipientCity };
    },
    [formatCities],
  );

  useEffect(() => {
    setValue("recipientName", orderResponse?.recipientName);
    setValue("recipientCity", orderResponse?.recipientCity);
    setValue("recipientTownID", Number(orderResponse?.recipientTownID));
    // setValue(
    //   "recipientCity",
    //   formatRecipientCity(orderResponse?.recipientCity)
    // );
    // setValue(
    //   "recipientTownID",
    //   formatRecipientTownID(orderResponse?.recipientTownID)
    // );
    setValue("recipientAddress", orderResponse?.recipientAddress);
    setValue("recipientPhone", orderResponse?.recipientPhone);
    setValue("recipientEmail", orderResponse?.recipientEmail);
  }, [orderResponse, setValue, formatRecipientCity]);

  return (
    <div>
      <div>
        <h2 className="text-base font-semibold leading-7 text-gray-900">
          Recipient Information
        </h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          Please provide recipient Information.
        </p>

        <div className="md:mt-5 mt-5 grid lg:grid-cols-1 grid-cols-1 gap-x-6 md:gap-y-4 gap-y-4 sm:grid-cols-2">
          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div className="mt-2">
              <TextField
                label="Recipient Name"
                control={control}
                name="recipientName"
              />
            </div>
            <div className="mt-2">
              <TextField
                label="Recipient Phone"
                control={control}
                name="recipientPhone"
              />
            </div>
          </div>

          <div>
            <TextField
              label="Recipient Email Address"
              control={control}
              name="recipientEmail"
            />
          </div>

          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div>
              <SelectField
                label="Delivery City"
                name="recipientCity"
                options={formatCities}
                control={control}
              />
            </div>
            <div>
              <SelectField
                label="Delivery Town"
                name="recipientTownID"
                options={formatDeliveryTown}
                control={control}
              />
            </div>
            {/* <div>
              <ReactSelect
                label="Delivery City"
                control={control}
                name="recipientCity"
                options={formatCities}
                isLoading={isLoading}
                isDisabled={isLoading}
              />
            </div> */}
            {/* <div>
              <ReactSelect
                label="Delivery Town"
                control={control}
                name="recipientTownID"
                options={formatDeliveryTown}
                isLoading={isLoadingDeliveryTown}
                isDisabled={isLoadingDeliveryTown}
              />
            </div> */}
          </div>
          <div className="">
            <TextField
              label="Recipient Town"
              control={control}
              name="recipientAddress"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditRecipientInfo;
