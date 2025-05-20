/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import { Building2, Mail } from "lucide-react";
import { TextField } from "@/components/ui/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BusinessRenewalInputs,
  BusinessRenewalSchema,
} from "@/validations/business-renewal-schema";
import useMutateRenewals from "@/api/business/use-mutate-renewal";
import { Button } from "@/components/ui/button";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const BusinessRenewal = () => {
  const isEdit = false;
  const navigate = useNavigate();
  const { mutateAsync: mutateRenewalBusiness, isPending } = useMutateRenewals();
  const { control, handleSubmit, reset } = useForm<BusinessRenewalInputs>({
    resolver: zodResolver(BusinessRenewalSchema),
    // defaultValues: {
    //   birsNumber: "",
    // },
  });

  const processForm = (data: any) => {
    const requestPayload = {
      ...data,
    };

    mutateRenewalBusiness(
      {
        requestMethod: isEdit ? RequestMethod.PUT : RequestMethod.POST,
        requestPayload,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Business Renewal", {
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
          Business Renewal
        </h1>
        <p className="text-gray-600">
          Renew your existing business registration to continue operating
          legally in Bauchi State.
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
            Business Renewal Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <TextField
                label="Business Number"
                name="businessNumber"
                control={control}
                iconPosition="left"
                placeholder="Enter your business number"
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
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            className="w-full text-white bg-green-600 hover:bg-green-700"
            type="submit"
            label="Submit Renewal"
            // onClick={handleSubmit(processForm)}
            isLoading={isPending}
          />
        </div>
      </form>
    </div>
  );
};

export default BusinessRenewal;
