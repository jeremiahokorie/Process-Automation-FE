import { SubmitHandler, useForm } from "react-hook-form";
import { Building2, MapPin, Mail, ArrowLeft } from "lucide-react";
import { DatePickerField, TextField } from "@/components/ui/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BusinessRegisterInputs,
  BusinessRegisterSchema,
} from "@/validations/business-registration-schem";
import useMutateBusiness from "@/api/business/use-mutate-business";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { RequestMethod } from "@/types/enum";
import { useState } from "react";
import EventFileUpload from "@/components/upload/batch-file-upload";
import PaymentRedirect from "@/components/ui/alert-dialog/payment-redirect";

const initialState = {
  result: {},
  preview: "",
  hasFile: false,
  error: [],
};

const BusinessRegistrationForm = () => {
  // const isEdit = false;
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const { mutateAsync: mutateRegBusiness, isPending } = useMutateBusiness();
  const { control, handleSubmit, reset } = useForm<BusinessRegisterInputs>({
    resolver: zodResolver(BusinessRegisterSchema),
  });

  const [file, setFile] = useState<any>(initialState);
  const resetFile = () => setFile(initialState);

  console.log({ file });

  const processForm: SubmitHandler<BusinessRegisterInputs> = async (data) => {
    const requestPayload = {
      ...data,
    };

    const formData: any = new FormData();
    formData.append("address", requestPayload.address);
    formData.append("businessName", requestPayload.businessName);
    formData.append("businessNumber", requestPayload.businessNumber);
    formData.append("dateRegistered", requestPayload.dateRegistered);
    formData.append("email", requestPayload.email);
    formData.append("ownerName", requestPayload.ownerName);
    formData.append("phone", requestPayload.phone);
    if (file.result?.path) {
      formData.append("optionalFile", file.result);
    }

    mutateRegBusiness(
      {
        requestMethod: RequestMethod.POST,
        formData: requestPayload,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Business Registration", {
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
            Business Registration
          </h1>
          <p className="text-gray-600">
            Register your business with the Abia State Government. Fill out the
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
      <PaymentRedirect
        title="New Business Registration"
        open={success}
        // handlePrint={handlePrint}
        handleClose={() => navigate("/registered-business")}
        reload={() => window.location.reload()}
        // successDetails={successDetails}
      />
    </div>
  );
};

export default BusinessRegistrationForm;
