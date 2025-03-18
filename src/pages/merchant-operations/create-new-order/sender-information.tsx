import useGetCities from "@/api/shipping/use-get-cities";
import useGetDropOffAddress from "@/api/shipping/use-get-dropoff-address";
import useGetMerchantInfo from "@/api/shipping/use-get-merchant-info";
// import { ReactSelect } from "@/components/ui/forms";
import { useEffect, useMemo } from "react";
import { useFormContext } from "react-hook-form";
import FloatingTextField from "@/components/ui/forms/floating-input";
import FloatingReactSelectField from "@/components/ui/forms/floating-react-select";

export interface ItemProps {
  cityCode?: string;
  cityName: number;
}
export interface DeliveryProps {
  townId: string;
  townName: string;
}

// interface MerchantInfoProps {
//   merchantName: string;
//   email: string;
//   merchantAddress: string;
//   phoneNumber: string;
//   // srn:string
// }

const SenderInformation = () => {
  const {
    control,
    watch,
    setValue,
    // formState: { errors },
  } = useFormContext();
  // const selected = watch("pickup");
  const cityCode = watch("senderCity");

  const fetchDataOption = useMemo(() => {
    const params: any = {};
    if (cityCode) {
      params.cityCode = cityCode?.value;
    }
    return params;
  }, [cityCode]);

  const { data: cities, isLoading } = useGetCities();

  const { data: merchantInfo } = useGetMerchantInfo();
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

  useEffect(() => {
    setValue("senderName", merchantInfo?.merchantName);
    setValue("senderPhone", merchantInfo?.phoneNumber);
    setValue("senderEmail", merchantInfo?.email);
    setValue("senderAddress", merchantInfo?.merchantAddress);
  }, [setValue, merchantInfo]);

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
              <FloatingTextField
                label="Sender Name"
                control={control}
                name="senderName"
                className="py-3"
              />
            </div>
            <div className="mt-2">
              <FloatingTextField
                label="Sender Phone"
                control={control}
                name="senderPhone"
                className="py-3"
              />
            </div>
          </div>

          <div className="mt-2">
            <FloatingTextField
              label="Sender Email Address"
              control={control}
              name="senderEmail"
              className="py-3"
            />
          </div>

          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3">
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
            <FloatingTextField
              label="Sender Address"
              control={control}
              name="senderAddress"
              className="py-3"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SenderInformation;
