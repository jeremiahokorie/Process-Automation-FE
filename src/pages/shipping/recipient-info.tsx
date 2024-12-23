import { TextField } from "@/components/ui/forms";
import { useFormContext } from "react-hook-form";

const RecipientInfo = () => {
  const {
    control,
    // formState: { errors },
  } = useFormContext();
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
          <div className="">
            <div className="mt-2">
              <TextField
                label="Recipient Name"
                control={control}
                name="recipientName"
              />
            </div>
          </div>

          <div className="">
            <div className="mt-2">
              <TextField
                label="Recipient Phone Number"
                control={control}
                name="recipientPhoneNumber"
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

          <div className="">
            <div className="">
              <TextField
                label="Delivery Address"
                control={control}
                name="deliveryAddress"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipientInfo;
