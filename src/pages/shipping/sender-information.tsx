import { SelectField, TextField } from "@/components/ui/forms";
import { pickuplocation } from "@/lib/constants";

import { useFormContext } from "react-hook-form";

const SenderInformation = () => {
  const {
    control,
    // formState: { errors },
  } = useFormContext();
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
          <div className="">
            <div className="mt-2">
              <TextField label="Sender Name" control={control} name="name" />
            </div>
          </div>

          <div className="">
            <div className="mt-2">
              <TextField
                label="Phone Number"
                control={control}
                name="phoneNumber"
              />
            </div>
          </div>

          <div className="">
            <div className="mt-2">
              <TextField label="Email Address" control={control} name="email" />
            </div>
          </div>

          <div className="">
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
        </div>
      </div>
    </div>
  );
};

export default SenderInformation;
