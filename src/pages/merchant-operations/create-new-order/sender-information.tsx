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

const SenderInformation = () => {
  const {
    control,
    watch,
    // formState: { errors },
  } = useFormContext();
  const selected = watch("pickup");
  const cityCode = watch("senderCity");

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

  // const formatDeliveryTown = useMemo(() => {
  //   return dropoffaddress?.map((item: any) => ({
  //     value: item.townId,
  //     label: item.townName,
  //   }));
  // }, [dropoffaddress]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold leading-7">
          Sender Information
        </h2>
        <p className="mt-1 text-sm leading-6 ">
          Provide your Sender Information.
        </p>
        <div className="md:mt-10 mt-5 grid lg:grid-cols-1 md:grid-cols-1 gap-x-6 md:gap-y-4 gap-y-2 sm:grid-cols-2">
          <div className=" grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div className="mt-2">
              <TextField
                label="Sender Name"
                control={control}
                name="senderName"
              />
            </div>
            <div className="mt-2">
              <TextField
                label="Sender Phone"
                control={control}
                name="senderPhone"
              />
            </div>
          </div>

          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div className="mt-2">
              <TextField
                label="Sender Email Address"
                control={control}
                name="senderEmail"
              />
            </div>
            <div>
              <SelectField
                label="Pickup or Drop-off"
                // disabled
                control={control}
                options={pickuplocation}
                name="pickup"
              />
            </div>
          </div>
          {selected === "my-address" ? (
            <>
              <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
                <div>
                  <ReactSelect
                    label="Pickup City"
                    control={control}
                    name="senderCity"
                    options={formatCities}
                    isLoading={isLoading}
                    isDisabled={isLoading}
                    // closeMenuOnSelect={false}
                    // isMulti
                  />
                </div>
                <div>
                  <ReactSelect
                    label="Pickup Town"
                    control={control}
                    name="senderTownID"
                    options={formatDeliveryTown}
                    isLoading={isLoadingDeliveryTown}
                    isDisabled={isLoadingDeliveryTown}
                  />
                </div>
              </div>
              <div className="mt-0">
                <TextField
                  label="Sender Address"
                  control={control}
                  name="senderAddress"
                />
              </div>
            </>
          ) : selected === "rse-location" ? (
            <>
              <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
                <div>
                  <ReactSelect
                    label="Select Pickup City"
                    control={control}
                    name="senderCity"
                    options={formatCities}
                    isLoading={isLoading}
                    isDisabled={isLoading}
                  />
                </div>
                <div>
                  <ReactSelect
                    label="Pickup Town"
                    control={control}
                    name="senderTownID"
                    options={formatDeliveryTown}
                    isLoading={isLoadingDeliveryTown}
                    isDisabled={isLoadingDeliveryTown}
                  />
                </div>
              </div>
              <div className="">
                <TextField
                  label="Sender Address"
                  control={control}
                  name="senderAddress"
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

export default SenderInformation;
