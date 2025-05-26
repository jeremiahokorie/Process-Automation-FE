import { Mail } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  RenewPermitInputs,
  RenewPermitSchema,
} from "@/validations/renew-permit";
import { SubmitHandler, useForm } from "react-hook-form";
import TextField from "@/components/ui/forms/floating-input";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { permitTypes } from "@/lib/constants";
import { TextArea } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import useMutateRenewPermit from "@/api/basepa/use-mutate-renew-permit";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
// import { useNavigate } from "react-router-dom";

export default function RenewPermit() {
  // const navigate = useNavigate();
  const { control, handleSubmit, reset } = useForm<RenewPermitInputs>({
    resolver: zodResolver(RenewPermitSchema),
  });

  const { mutateAsync: mutateRenewPermit, isPending } = useMutateRenewPermit();

  const processForm: SubmitHandler<RenewPermitInputs> = async (data) => {
    console.log({ data });
    const requestPayload = { ...data };

    mutateRenewPermit(
      {
        requestMethod: RequestMethod.PUT,
        requestPayload,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Renew Permit", {
            description: res?.data?.message,
          });
          reset();
          // navigate("/BASEPA");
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-xl overflow-hidden">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-blue-600 to-green-600 px-6 py-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                Permit Renewal Application
              </h2>
              <p className="text-blue-100">
                Please complete all required fields to renew your operational
                permit
              </p>
            </div>

            {/* Form Body */}
            <div className="p-6 space-y-6">
              {/* License Number */}
              <div className="col-span-2">
                <TextField
                  label="Operational License Number"
                  name="operationalLicenseNumber"
                  control={control}
                  iconPosition="left"
                  placeholder="Enter your Operational License Number"
                  className="text-black"
                />
              </div>

              {/* Email */}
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

              {/* Permit Type */}
              <div className="mt-1">
                <FloatingSelectField
                  defaultValue=""
                  label="Permit Type"
                  // disabled
                  control={control}
                  options={permitTypes}
                  name="permitType"
                />
              </div>

              {/* Comment */}
              <div className="col-span-2">
                <TextArea
                  label="Comment"
                  name="comment"
                  control={control}
                  placeholder="Input comment"
                  rows={3}
                />
              </div>

              {/* <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-2">
                  Important Notice
                </h4>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• Processing time: 5-10 business days</li>
                  <li>
                    • You will receive email updates on your application status
                  </li>
                  <li>• Ensure all information is accurate to avoid delays</li>
                  <li>
                    • Contact support if you need assistance:
                    support@gov.example.com
                  </li>
                </ul>
              </div> */}

              {/* Submit Button */}
              <div className="pt-4">
                <Button
                  className="w-full text-white bg-gradient-to-r from-blue-600 to-green-600"
                  type="submit"
                  label="Submit Renewal Application"
                  onClick={handleSubmit(processForm)}
                  isLoading={isPending}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
