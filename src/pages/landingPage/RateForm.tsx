import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import { Inputs, rateSchema } from "@/validations/rate-schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { SubmitHandler, useForm } from "react-hook-form";
import { CiLocationOn } from "react-icons/ci";
import { LuWeight } from "react-icons/lu";

const RateForm = () => {
  const { control, handleSubmit } = useForm<Inputs>({
    resolver: yupResolver(rateSchema),
    defaultValues: {
      from: "",
      to: "",
      rate: "",
      volume: "",
      width: "",
      height: "",
    },
  });

  const processForm: SubmitHandler<Inputs> = async (data) => {
    // loginUser(data);
    console.log({ data });
  };
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <TextField
            label="From"
            name="from"
            control={control}
            icon={<CiLocationOn size={24} />}
            iconPosition="left"
            placeholder="Enter delivery address"
            className="rounded-full"
          />
        </div>
        <div>
          <TextField
            label="To"
            name="to"
            control={control}
            icon={<CiLocationOn size={18} />}
            iconPosition="left"
            placeholder="Enter delivery location"
            className="rounded-full"
          />
        </div>
      </div>
      <div className="grid sm:grid-cols-5 g gap-5 pt-6">
        <div>
          <TextField
            label="Rate"
            name="rate"
            control={control}
            icon={<LuWeight size={18} />}
            iconPosition="left"
            placeholder="Rate"
            className="rounded-full"
          />
        </div>
        <div>
          <TextField
            label="Volume"
            name="volum"
            control={control}
            //   icon={<Mail size={18} />}
            iconPosition="left"
            placeholder="Volume"
            className="rounded-full"
          />
        </div>
        <div>
          <TextField
            label="Width"
            name="width"
            control={control}
            //   icon={<Mail size={18} />}
            iconPosition="left"
            placeholder="Width"
            className="rounded-full"
          />
        </div>
        <div>
          <TextField
            label="Height"
            name="height"
            control={control}
            //   icon={<Mail size={18} />}
            iconPosition="left"
            placeholder="Height"
            className="rounded-full"
          />
        </div>
        <div className="flex items-center justify-center mt-5">
          <Button
            onClick={handleSubmit(processForm)}
            className=" px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium tracking-tight"
          >
            Get a quote
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RateForm;
