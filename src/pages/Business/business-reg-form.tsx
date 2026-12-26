import { SubmitHandler, useForm } from "react-hook-form";
import { Building2, MapPin, Mail, ArrowLeft } from "lucide-react";
import { DatePickerField, ReactSelect, TextField } from "@/components/ui/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BusinessRegisterInputs,
  BusinessRegisterSchema,
} from "@/validations/business-registration-schem";
import useMutateBusiness from "@/api/business/use-mutate-business";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { RequestMethod } from "@/types/enum";
import { useEffect, useMemo, useState } from "react";
import EventFileUpload from "@/components/upload/batch-file-upload";
import ApplicationFee from "@/components/payment/application-fee";
import useGoToPayment from "@/hooks/use-go-to-payment";
import { getErrorMessage } from "@/lib/api-error";
import useGetLgaWards from "@/api/lga/use-get-lga-wards";
import useGetBusinessCategories from "@/api/business/use-get-business-categories";
import LocationFields from "@/components/location/location-fields";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import { DECLARATION_DEFAULTS, showDeclarationError } from "@/lib/declaration";

const initialState = {
  result: {},
  preview: "",
  hasFile: false,
  error: [],
};

const BusinessRegistrationForm = () => {
  // const isEdit = false;
  const goToPayment = useGoToPayment();
  const { mutate: mutateRegBusiness, isPending } = useMutateBusiness();
  const { control, handleSubmit, reset, watch, setValue, setError } =
    useForm<BusinessRegisterInputs>({
      resolver: zodResolver(BusinessRegisterSchema),
      defaultValues: {
        localGovernmentId: "",
        wardId: "",
        businessTypeId: "",
        ...DECLARATION_DEFAULTS,
      },
    });
  const [serverError, setServerError] = useState("");
  const { isSuccess: declarationReady } = useGetDeclaration();

  const [file, setFile] = useState<any>(initialState);
  const resetFile = () => setFile(initialState);

  const lgaId = watch("localGovernmentId");
  const categoryId = watch("businessTypeId");
  // The same request as the ward dropdown's, to block submitting when an LGA has no wards.
  const { data: wards, isLoading: isWardLoading } = useGetLgaWards(
    lgaId || undefined,
  );
  const {
    data: categories,
    isLoading: isCategoryLoading,
    refetch: reloadCategories,
  } = useGetBusinessCategories();

  const categoryOptions = useMemo(
    () =>
      (categories ?? []).map(({ id, name }) => ({
        value: String(id),
        label: name,
      })),
    [categories],
  );
  const category = categories?.find(({ id }) => String(id) === categoryId);
  const hasNoWards = !!lgaId && !isWardLoading && wards?.length === 0;

  useEffect(() => {
    // A category deactivated meanwhile is no longer in the reloaded list.
    if (categories && categoryId && !category) setValue("businessTypeId", "");
  }, [categories, category, categoryId, setValue]);

  const processForm: SubmitHandler<BusinessRegisterInputs> = async (data) => {
    setServerError("");
    const requestPayload = {
      ...data,
      businessTypeId: Number(data.businessTypeId),
    };

    mutateRegBusiness(
      {
        requestMethod: RequestMethod.POST,
        formData: requestPayload,
      },
      {
        onSuccess: (res) => {
          toast.success("Business Registration", {
            description: res?.data?.message,
          });
          reset();
          goToPayment(res?.data);
        },
        onError: (err: any) => {
          const message = getErrorMessage(err);
          const status = err?.response?.status;
          if (status === 409) {
            // The business number is already registered.
            setError("businessNumber", { message }, { shouldFocus: true });
            return;
          }
          if (showDeclarationError(err, setError)) return;
          if (status === 400) {
            // For example, the category is no longer offered.
            reloadCategories();
          }
          setServerError(message);
        },
      },
    );
  };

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

              <div className="col-span-2 pt-5">
                <ReactSelect
                  name="businessTypeId"
                  label="Business category"
                  control={control}
                  options={categoryOptions}
                  isLoading={isCategoryLoading}
                  placeholder="Search or choose a category"
                  inputId="businessTypeId"
                  value={
                    categoryOptions.find(({ value }) => value === categoryId) ??
                    null
                  }
                  onChange={(option: any) =>
                    setValue("businessTypeId", option?.value ?? "", {
                      shouldValidate: true,
                    })
                  }
                />
                {category?.description && (
                  <p className="mt-1 text-sm text-gray-600">
                    {category.description}
                  </p>
                )}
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
          {/* Location Section */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2
              className="text-lg font-semibold mb-4 flex items-center gap-2"
              style={{ color: "hsl(150, 70%, 25%)" }}
            >
              <MapPin size={18} />
              Location
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <LocationFields control={control} />
              <div className="md:col-span-2">
                <TextField
                  label="Street address"
                  name="address"
                  control={control}
                  iconPosition="left"
                  placeholder="Enter the street address"
                  className="text-black"
                />
              </div>
              <div className="md:col-span-2">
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

          <ApplicationFee serviceType="COMMERCE_BUSINESS" />

          <ApplicationDeclaration control={control} />

          {serverError && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {serverError}
            </p>
          )}

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button
              className="w-full text-white bg-green-600 hover:bg-green-700"
              type="submit"
              label="Submit Registration"
              onClick={handleSubmit(processForm)}
              isLoading={isPending}
              disabled={isPending || hasNoWards || !declarationReady}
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
    </div>
  );
};

export default BusinessRegistrationForm;
