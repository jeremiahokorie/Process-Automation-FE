import useGetCities from "@/api/shipping/use-get-cities";
import useGetDropOffAddress from "@/api/shipping/use-get-dropoff-address";
import { ReactSelect, SelectField, TextField } from "@/components/ui/forms";
import { pickuplocation } from "@/lib/constants";
import { useMemo } from "react";
import { useFormContext } from "react-hook-form";

export interface ItemProps {
  cityCode?: string;
  cityName: number;
}

export interface DeliveryProps {
  townId: string;
  townName: string;
}

const RecipientInfo = () => {
  const {
    control,
    watch,
    // formState: { errors },
  } = useFormContext();

  const selected = watch("pickup2");
  const cityCode = watch("recipientCity");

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

  return (
    <div>
      <div>
        <h2 className="text-base font-semibold leading-7 text-gray-900">
          Recipient Information
        </h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          Please provide recipient Information.
        </p>

        <div className="md:mt-10 mt-5 grid lg:grid-cols-1 grid-cols-1 gap-x-6 md:gap-y-8 gap-y-4 sm:grid-cols-2">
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

          <div className="">
            <div className="mt-2">
              <TextField
                label="Recipient Email Address"
                control={control}
                name="recipientEmail"
              />
            </div>
          </div>
          <div>
            <div>
              <SelectField
                label="Pickup or Delivery"
                // disabled
                control={control}
                options={pickuplocation}
                name="pickup2"
              />
            </div>
          </div>
          {selected === "my-address" ? (
            <>
              <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
                <div>
                  <ReactSelect
                    label="Delivery City"
                    control={control}
                    name="recipientCity"
                    options={formatCities}
                    isLoading={isLoading}
                    isDisabled={isLoading}
                  />
                </div>
                <div>
                  <ReactSelect
                    label="Delivery Town"
                    control={control}
                    name="recipientTownID"
                    options={formatDeliveryTown}
                    isLoading={isLoadingDeliveryTown}
                    isDisabled={isLoadingDeliveryTown}
                  />
                </div>
              </div>
              <div className="">
                <TextField
                  label="Recipient Address"
                  control={control}
                  name="recipientAddress"
                />
              </div>
            </>
          ) : selected === "rse-location" ? (
            <>
              <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
                <div>
                  <ReactSelect
                    label="Delivery City"
                    control={control}
                    name="recipientCity"
                    options={formatCities}
                    isLoading={isLoading}
                    isDisabled={isLoading}
                  />
                </div>
                <div>
                  <ReactSelect
                    label="Delivery Town"
                    control={control}
                    name="recipientTownID"
                    options={formatDeliveryTown}
                    isLoading={isLoadingDeliveryTown}
                    isDisabled={isLoadingDeliveryTown}
                  />
                </div>
              </div>
              <div className="">
                <TextField
                  label="Recipient Town"
                  control={control}
                  name="recipientAddress"
                />
              </div>
            </>
          ) : (
            ""
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipientInfo;
