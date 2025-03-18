import { useRef } from "react";
import FloatingTextField from "@/components/ui/forms/floating-input";
import { useFormContext } from "react-hook-form";
import { useJsApiLoader, StandaloneSearchBox } from "@react-google-maps/api";
import config from "@/@config";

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

const DeliverySenderInformation = () => {
  const inputRef = useRef<any>(null);
  const {
    control,
    register,
    // formState: { errors },
  } = useFormContext();

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: config.googleApiKey,
    libraries: ["places"],
  });

  const handleOnplacesChanged = () => {
    const address = inputRef.current.getPlaces();
    console.log({ address });
  };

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
          <div className=" grid lg:grid-cols-1 grid-cols-1 gap-3">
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
          <div className="">
            <label htmlFor="senderAddress" className="text-gray-500">
              Sender Address
            </label>
            {isLoaded && (
              <StandaloneSearchBox
                onLoad={(ref) => (inputRef.current = ref)}
                onPlacesChanged={handleOnplacesChanged}
              >
                <input
                  {...register("senderAddress")}
                  type="text"
                  name="senderAddress"
                  placeholder="start typing your address"
                  className="py-3"
                />
              </StandaloneSearchBox>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliverySenderInformation;
