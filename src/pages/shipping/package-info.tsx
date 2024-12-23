import { SelectField, TextField } from "@/components/ui/forms";

import { insured } from "@/lib/constants";

import { useFormContext } from "react-hook-form";

const PackageInfo = () => {
  const {
    control,
    // formState: { errors },
  } = useFormContext();
  return (
    <div>
      <div>
        <h2 className="text-base font-semibold leading-7 text-gray-900">
          Package Information
        </h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          Please provide package Information.
        </p>

        <div className="md:mt-10 mt-5 grid lg:grid-cols-2 grid-cols-1 gap-x-6 md:gap-y-8 gap-y-4 sm:grid-cols-6">
          <div className="">
            <div className="mt-2">
              <TextField
                label="Package Description"
                control={control}
                name="description"
              />
            </div>
          </div>

          <div className="">
            <div className="mt-2">
              <TextField
                label="Package Weight(KG)"
                control={control}
                name="weight"
                type="number"
              />
            </div>
          </div>

          <div className="">
            <div className="mt-2">
              <TextField
                label="Promo Code"
                control={control}
                name="promoCode"
              />
            </div>
          </div>

          <div className="">
            <div className="mt-2">
              <TextField
                label="Declared Value (Naira)"
                control={control}
                name="declaredValue"
                type="number"
              />
            </div>
          </div>
          <div className="">
            <div className="mt-1">
              <SelectField
                label="Insure"
                // disabled
                control={control}
                options={insured}
                name="insure"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageInfo;
