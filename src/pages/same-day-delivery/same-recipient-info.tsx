import { useFormContext } from "react-hook-form";
import { useJsApiLoader, StandaloneSearchBox } from "@react-google-maps/api";
import { useRef } from "react";
import config from "@/@config";
import FloatingTextField from "@/components/ui/forms/floating-input";

export interface ItemProps {
  cityCode?: string;
  cityName: number;
}

export interface DeliveryProps {
  townId: string;
  townName: string;
}

const DeliveryRecipientInfo = () => {
  const inputRef = useRef<any>(null);
  const { control, register } = useFormContext();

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
    <div>
      <div>
        <h2 className="text-base font-semibold leading-7 text-gray-900">
          Recipient Information
        </h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          Please provide recipient Information.
        </p>

        <div className="md:mt-10 mt-5 grid lg:grid-cols-1 grid-cols-1 gap-x-6 md:gap-y-8 gap-y-4 sm:grid-cols-2">
          <div className="grid lg:grid-cols-1 grid-cols-1 gap-3">
            <div className="mt-2">
              <FloatingTextField
                label="Recipient Name"
                control={control}
                name="recipientName"
                className="py-3"
              />
            </div>
            <div className="mt-2">
              <FloatingTextField
                label="Recipient Phone"
                control={control}
                name="recipientPhone"
                className="py-3"
              />
            </div>
          </div>

          <div className="">
            <div className="mt-2">
              <FloatingTextField
                label="Recipient Email Address"
                control={control}
                name="recipientEmail"
                className="py-3"
              />
            </div>
          </div>
          {/* <div className="">
            <TextField
              label="Recipient Town"
              control={control}
              name="recipientAddress"
            />
          </div> */}
          <div className="">
            <label htmlFor="recipientAddress" className="text-gray-500">
              Recipient Address
            </label>
            {isLoaded && (
              <StandaloneSearchBox
                onLoad={(ref) => (inputRef.current = ref)}
                onPlacesChanged={handleOnplacesChanged}
              >
                <input
                  {...register("recipientAddress")}
                  type="text"
                  name="recipientAddress"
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

export default DeliveryRecipientInfo;
