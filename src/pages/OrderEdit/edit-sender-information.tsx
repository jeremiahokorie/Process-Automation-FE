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

// const formatSenderTownID = (senderTownID: any) => {
//   return senderTownID ? { value: senderTownID, label: senderTownID } : null;
// };

const EditSenderInformation = ({ orderResponse }: any) => {
  const {
    control,
    watch,
    setValue,
    // formState: { errors },
  } = useFormContext();

  const watchCityCode = watch("senderCity");

  const fetchDataOption = useMemo(() => {
    const params: any = {};
    if (watchCityCode) {
      params.cityCode = watchCityCode;
    }
    return params;
  }, [watchCityCode]);

  const { data: cities } = useGetCities();
  const { data: dropoffaddress } = useGetDropOffAddress(fetchDataOption);

  const formatDeliveryTown = useMemo(() => {
    return dropoffaddress?.map((item: DeliveryProps) => ({
      value: item.townId,
      label: item.townName,
    }));
  }, [dropoffaddress]);

  console.log({ formatDeliveryTown });

  const formatCities = useMemo(() => {
    return cities?.map((item: ItemProps) => ({
      value: item.cityCode,
      label: item.cityName,
    }));
  }, [cities]);

  const formatSenderCity = useCallback(
    (senderCity: any) => {
      const matchedCity = formatCities?.find(
        (city: any) => city.value === senderCity,
      );
      return matchedCity
        ? matchedCity
        : { value: senderCity, label: senderCity };
    },
    [formatCities],
  );

  // const formatDeliveryTownById = useCallback(
  //   (senderTownID: any) => {
  //     const matchedCityID = formatDeliveryTown?.find(
  //       (city: any) => city.value === senderTownID
  //     );

  //     console.log({ matchedCityID });

  //     return matchedCityID
  //       ? matchedCityID
  //       : { value: senderTownID, label: senderTownID };
  //   },
  //   [formatDeliveryTown]
  // );

  // const formatSenderTown = useCallback(
  //   (senderTownID: any) => {
  //     const matchedTown = formatDeliveryTown?.find(
  //       (town: any) => town.value === Number(senderTownID)
  //     );
  //     return matchedTown
  //       ? matchedTown
  //       : { value: senderTownID, label: senderTownID };
  //   },
  //   [formatDeliveryTown]
  // );

  useEffect(() => {
    setValue("senderName", orderResponse?.senderName);
    setValue("senderPhone", orderResponse?.senderPhone);
    setValue("senderEmail", orderResponse?.senderEmail);
    setValue("senderAddress", orderResponse?.senderAddress);
    setValue("senderCity", orderResponse?.senderCity);
    setValue("senderTownID", Number(orderResponse?.senderTownID));

    // setValue("senderCity", formatSenderCity(orderResponse?.senderCity));
    // setValue("senderCity", {
    //   value: "KAD",
    //   label: "KADUNA",
    // });

    // setValue("senderTownID", formatSenderTownID(orderResponse?.senderTownID));

    // setValue("senderTownID", {
    //   value: 3656,
    //   label: "AHMADU BELLO STADIUM",
    // });
  }, [orderResponse, setValue, formatSenderCity]);

  // useEffect(() => {
  //   const sendDerTownId = orderResponse?.senderTownID;
  //   const sendDerTownCity = orderResponse?.senderCity;

  //   const loopSenderID = formatDeliveryTown?.find(
  //     (item: any) => item.value === Number(sendDerTownId)
  //   );

  //   const loopSenderCity = formatCities?.find(
  //     (item: any) => item.value === sendDerTownCity
  //   );
  //   console.log({ loopSenderID });
  //   console.log({ loopSenderCity });

  //   setValue("senderName", orderResponse?.senderName);
  //   setValue("senderPhone", orderResponse?.senderPhone);
  //   setValue("senderEmail", orderResponse?.senderEmail);
  //   setValue("senderAddress", orderResponse?.senderAddress);
  //   // setValue("senderCity", formatSenderCity(orderResponse?.senderCity));
  //   setValue("senderCity", loopSenderCity);
  //   setValue("senderTownID", loopSenderID);
  //   // setValue(
  //   //   "senderTownID",
  //   //   formatDeliveryTownById(orderResponse?.senderTownID)
  //   // );
  // }, [
  //   orderResponse,
  //   setValue,
  //   formatSenderCity,
  //   formatDeliveryTown,
  //   formatCities,
  // ]);

  // console.log({ formatDeliveryTown });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold leading-7">
          Sender Information
        </h2>
        <p className="mt-1 text-sm leading-6 ">
          Provide your Sender Information.
        </p>
        <div className="md:mt-5 mt-5 grid lg:grid-cols-1 md:grid-cols-1 gap-x-6 md:gap-y-4 gap-y-2 sm:grid-cols-2">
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

          <div className="mt-2">
            <TextField
              label="Sender Email Address"
              control={control}
              name="senderEmail"
            />
          </div>

          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
            <div>
              <SelectField
                label="Select Pickup City"
                name="senderCity"
                options={formatCities}
                control={control}
              />
            </div>
            {/* <div>
              <ReactSelect
                label="Select Pickup City"
                control={control}
                name="senderCity"
                options={formatCities}
                isLoading={isLoading}
                isDisabled={isLoading}
              />
            </div> */}
            <div>
              <SelectField
                label="Pickup Town"
                name="senderTownID"
                options={formatDeliveryTown}
                control={control}
              />
            </div>
            {/* <div>
              <ReactSelect
                label="Pickup Town"
                control={control}
                name="senderTownID"
                options={formatDeliveryTown}
                isLoading={isLoadingDeliveryTown}
                isDisabled={isLoadingDeliveryTown}
              />
            </div> */}
          </div>
          <div className="">
            <TextField
              label="Sender Address"
              control={control}
              name="senderAddress"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditSenderInformation;
