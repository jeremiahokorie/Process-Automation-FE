import { ArrowLeft, Mail } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  RenewPermitInputs,
  RenewPermitSchema,
} from "@/validations/renew-permit";
import { SubmitHandler, useForm } from "react-hook-form";
import TextField from "@/components/ui/forms/floating-input";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { permitType } from "@/lib/constants";
import { TextArea } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import useMutateRenewPermit from "@/api/basepa/use-mutate-renew-permit";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import ApplicationFee from "@/components/payment/application-fee";
import useGoToPayment from "@/hooks/use-go-to-payment";
import { getErrorMessage } from "@/lib/api-error";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import { DECLARATION_DEFAULTS, showDeclarationError } from "@/lib/declaration";

export default function RenewPermit() {
  const goToPayment = useGoToPayment();
  const { control, handleSubmit, reset, setError } = useForm<RenewPermitInputs>(
    {
      resolver: zodResolver(RenewPermitSchema),
      // A renewal has its own description, never the original one.
      defaultValues: { ...DECLARATION_DEFAULTS },
    },
  );
  const { isSuccess: declarationReady } = useGetDeclaration();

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
          goToPayment(res?.data);
        },
        onError: (err: any) => {
          console.log({ err });
          showDeclarationError(err, setError);
          toast.error(getErrorMessage(err));
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Header */}

      {/* Main Content */}
      <div className="max-w-4xl mx-auto">
        <div className="rounded-lg overflow-hidden">
          <div className="mb-6">
            <Link
              to="/BASEPA"
              className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              Permit Renewal Application
            </h1>
            <p className="text-gray-600">
              Please complete all required fields to renew your operational
              permit
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-xl overflow-hidden">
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
                  options={permitType}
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

              <ApplicationFee serviceType="BASEPA_ENV_RENEWAL" />

              <ApplicationDeclaration control={control} />

              {/* Submit Button */}
              <div className="pt-4">
                <Button
                  className="w-full text-white bg-green-600 hover:bg-green-700"
                  type="submit"
                  label="Submit Renewal Application"
                  onClick={handleSubmit(processForm)}
                  isLoading={isPending}
                  disabled={isPending || !declarationReady}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
