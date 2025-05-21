import { SubmitHandler, useForm } from "react-hook-form";
import { Building2, MapPin, Mail } from "lucide-react";
import { DatePickerField, TextField } from "@/components/ui/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BusinessRegisterInputs,
  BusinessRegisterSchema,
} from "@/validations/business-registration-schem";
import useMutateBusiness from "@/api/business/use-mutate-business";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { RequestMethod } from "@/types/enum";

const BusinessRegistrationForm = () => {
  const isEdit = false;
  const navigate = useNavigate();
  const { mutateAsync: mutateRegBusiness, isPending } = useMutateBusiness();
  const { control, handleSubmit, reset } = useForm<BusinessRegisterInputs>({
    resolver: zodResolver(BusinessRegisterSchema),
    // defaultValues: {
    //   birsNumber: "",
    // },
  });

  const processForm: SubmitHandler<BusinessRegisterInputs> = async (data) => {
    // loginUser(data);

    const requestPayload = {
      ...data,
    };

    mutateRegBusiness(
      {
        requestMethod: isEdit ? RequestMethod.PUT : RequestMethod.POST,
        requestPayload,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Business Registration", {
            description: res?.data?.message,
          });
          reset();
          navigate("/registered-business");
        },
        onError: (err: any) => {
          console.log({ err });

          const { message } = err.response.data;
          toast.error(message);
        },
      },
    );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1
          className="text-2xl font-bold mb-2"
          style={{ color: "hsl(150, 100%, 15%)" }}
        >
          Business Registration
        </h1>
        <p className="text-gray-600">
          Register your business with the Bauchi State Government. Fill out the
          form below with your business details.
        </p>
      </div>

      <form onSubmit={handleSubmit(processForm)} className="space-y-6">
        {/* Business Information Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2
            className="text-lg font-semibold mb-4 flex items-center gap-2"
            style={{ color: "hsl(150, 70%, 25%)" }}
          >
            <Building2 size={18} />
            Business Information
          </h2>

          <div className="">
            <div className="col-span-2">
              <TextField
                label="Business Name"
                name="businessName"
                control={control}
                iconPosition="left"
                placeholder="Enter your business name"
                className="text-black"
              />
            </div>

            <div className="grid md:grid-cols-2 grid-cols-1 gap-5 py-5">
              <div>
                <TextField
                  label="Business Owner"
                  name="ownerName"
                  control={control}
                  iconPosition="left"
                  placeholder="Enter owner name"
                  className="text-black"
                />
              </div>

              <div>
                <TextField
                  label="Phone Number"
                  name="phone"
                  control={control}
                  iconPosition="left"
                  placeholder="Enter phone"
                  className="text-black"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 grid-cols-1 gap-5">
              <div>
                <TextField
                  label="Business Number"
                  name="businessNumber"
                  control={control}
                  icon={<Mail size={18} />}
                  iconPosition="left"
                  placeholder="Enter your business number"
                  className="text-black"
                />
              </div>

              <div>
                <DatePickerField
                  name="dateRegistered"
                  label="Date Registered"
                  allowSameDay
                  control={control}
                  // showYear={false}
                  dateFormat="do MMMM, yyyy"
                />
              </div>
            </div>
          </div>
        </div>
        {/* Business Address Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2
            className="text-lg font-semibold mb-4 flex items-center gap-2"
            style={{ color: "hsl(150, 70%, 25%)" }}
          >
            <MapPin size={18} />
            Business Address
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <TextField
                label="Address"
                name="address"
                control={control}
                iconPosition="left"
                placeholder="Enter your business address"
                className="text-black"
              />
            </div>
            <div className="col-span-2">
              <TextField
                label="Email"
                name="email"
                control={control}
                icon={<Mail size={18} />}
                iconPosition="left"
                placeholder="Enter your email"
                className="text-black"
              />
            </div>
            {/* 
            <div>
              <TextField
                label="City/Town"
                name="city"
                control={control}
                iconPosition="left"
                placeholder="Enter city"
                className="text-black"
              />
            </div> */}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            className="w-full text-white bg-green-600 hover:bg-green-700"
            type="submit"
            label="Submit Registration"
            onClick={handleSubmit(processForm)}
            isLoading={isPending}
          />
          {/* <button
            type="submit"
            className="px-6 py-3 rounded-md text-white font-medium transition-colors"
            style={{
              backgroundColor: "hsl(150, 100%, 15%)",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            }}
          >
            Submit Registration
          </button> */}
        </div>
      </form>
    </div>
  );
};

export default BusinessRegistrationForm;
