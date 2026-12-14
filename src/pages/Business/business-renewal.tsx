/* eslint-disable @typescript-eslint/no-explicit-any */
import { SubmitHandler, useForm } from "react-hook-form";
import { Building2, Mail, ArrowLeft } from "lucide-react";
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
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import EventFileUpload from "@/components/upload/batch-file-upload";
import PaymentRedirect from "@/components/ui/alert-dialog/payment-redirect";

const initialState = {
  result: {},
  preview: "",
  hasFile: false,
  error: [],
};

const BusinessRenewal = () => {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  // const [successData, setSuccessData] = useState<any>({});
  const { mutateAsync: mutateRenewalBusiness, isPending } = useMutateRenewals();
  const { control, handleSubmit, reset } = useForm<BusinessRenewalInputs>({
    resolver: zodResolver(BusinessRenewalSchema),
  });

  const [file, setFile] = useState<any>(initialState);
  const resetFile = () => setFile(initialState);

  console.log({ file });

  const processForm: SubmitHandler<BusinessRenewalInputs> = (data) => {
    const requestPayload = {
      ...data,
    };

    const formData: any = new FormData();
    formData.append("businessNumber", requestPayload.businessNumber);
    formData.append("email", requestPayload.email);
    if (file.result?.path) {
      formData.append("optionalFile", file.result);
    }

    mutateRenewalBusiness(
      {
        requestMethod: RequestMethod.POST,
        formData: requestPayload,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Business Renewal", {
            description: res?.data?.message,
          });
          reset();
          setSuccess(true);
          // setSuccessData(res?.data?.data);
          // const width = 600;
          // const height = 700;
          // const left = window.screen.width / 2 - width / 2;
          // const top = window.screen.height / 2 - height / 2;

          // window.open(
          //   res?.data?.data?.authorizationUrl,
          //   "PaymentWindow",
          //   `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
          // );
          // navigate("/registered-business");
        },
        onError: (err: any) => {
          console.log({ err });

          const { message } = err.response.data;
          toast.error(message);
        },
      },
    );
  };

  // const handlePrint = () => {
  //   // Define popup window size and position
  //   const width = 800;
  //   const height = 900;
  //   const left = window.screen.width / 2 - width / 2;
  //   const top = window.screen.height / 2 - height / 2;

  //   const isMobile =
  //     /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
  //     window.innerWidth < 768;

  //   if (isMobile) {
  //     // Open in a new tab on mobile
  //     window.open(successData?.authorizationUrl, "_blank");
  //   } else {
  //     // Open a popup window on desktop
  //     window.open(
  //       successData?.authorizationUrl,
  //       "PrintWaybillWindow",
  //       `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
  //     );
  //   }
  // };

  return (
    <div>
      <div className="p-6 max-w-4xl mx-auto">
        <Link
                to="/registered-business"
                className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Link>
        <div className="mb-8">
          <h1
            className="text-2xl font-bold mb-2"
            style={{ color: "hsl(150, 100%, 15%)" }}
          >
            Business Renewal
          </h1>
          <p className="text-gray-600">
            Renew your existing business registration to continue operating
            legally in Abia State.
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
            <p className="mt-4 font-bold">Additional Files</p>
            <div className="col-span-2">
              <EventFileUpload
                resetFile={resetFile}
                file={file}
                setFile={setFile}
              />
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
      <PaymentRedirect
        title="New Business Renewal"
        open={success}
        // handlePrint={handlePrint}
        handleClose={() => navigate("/registered-business")}
        reload={() => window.location.reload()}
        // successDetails={successDetails}
      />
    </div>
  );
};

export default BusinessRenewal;
