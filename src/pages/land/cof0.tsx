/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, ChangeEvent } from "react";
import { Upload, CheckCircle, AlertCircle, Info } from "lucide-react";
import TextField from "@/components/ui/forms/floating-input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface FormState {
  districtHeadLetter: File | null;
  salesAgreement: File | null;
  declarationOfAge: File | null;
  taxClearance: File | null;
  surveyData: File | null;
  localGovernmentConfirmationLetter: File | null;
}

interface FormErrors {
  [key: string]: string;
}

interface SubmitStatus {
  success: boolean;
  message: string;
}

interface FileRequirements {
  [key: string]: string;
}

export const StatutorySchema = z.object({
  applicantName: z.string().min(5, { message: "Applicant name is required" }),
});

export type StatutoryInputs = z.infer<typeof StatutorySchema>;

const COF0 = () => {
  const { control, handleSubmit } = useForm<StatutoryInputs>({
    resolver: zodResolver(StatutorySchema),
    defaultValues: {
      applicantName: "",
    },
  });
  const [formState, setFormState] = useState<FormState>({
    districtHeadLetter: null,
    salesAgreement: null,
    declarationOfAge: null,
    taxClearance: null,
    surveyData: null,
    localGovernmentConfirmationLetter: null,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus | null>(null);

  const fileRequirements: FileRequirements = {
    districtHeadLetter: "District Head Letter (JPG, PNG)",
    salesAgreement: "Sales Agreement (PDF)",
    declarationOfAge: "Declaration of age document (PDF)",
    taxClearance: "Tax clearance (PDF, JPG)",
    surveyData: "Survey Data(PDF, JPG)",
    localGovernmentConfirmationLetter:
      "Local Government Confirmation letter (PDF, JPG)",
  };

  // Type the field name parameter to ensure it's a valid key of FormState
  const handleFileChange = (
    fieldName: keyof FormState,
    e: ChangeEvent<HTMLInputElement>,
  ): void => {
    if (e.target.files && e.target.files[0]) {
      setFormState({
        ...formState,
        [fieldName]: e.target.files[0],
      });

      // Clear error for this field if it exists
      if (errors[fieldName]) {
        const newErrors = { ...errors };
        delete newErrors[fieldName];
        setErrors(newErrors);
      }
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    (Object.keys(formState) as Array<keyof FormState>).forEach((key) => {
      if (!formState[key]) {
        newErrors[key] = "This file is required";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const processForm = async (
    // e: React.MouseEvent<HTMLButtonElement>,
    data: any,
  ): Promise<void> => {
    if (!validateForm()) {
      setSubmitStatus({
        success: false,
        message: "Please upload all required files.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formattedData = {
        ...formState,
        ...data,
      };

      console.log({ formattedData });
    } catch (error: any) {
      setSubmitStatus({
        success: false,
        message:
          "An error occurred while uploading your documents. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderFileInput = (
    fieldName: keyof FormState,
    label: string,
  ): JSX.Element => {
    const hasFile = !!formState[fieldName];

    return (
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          <span className="text-red-500 ml-1">*</span>
        </label>
        <div
          className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
            hasFile
              ? "border-green-500 bg-green-50"
              : "border-gray-300 hover:border-blue-500 bg-gray-50"
          }`}
        >
          <input
            type="file"
            id={fieldName}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={(e) => handleFileChange(fieldName, e)}
          />

          <div className="text-center">
            {hasFile ? (
              <div className="flex flex-col items-center">
                <CheckCircle className="h-8 w-8 text-green-500 mb-2" />
                <p className="text-sm font-medium text-gray-900 truncate max-w-xs">
                  {formState[fieldName]?.name}
                </p>
                <p className="text-xs text-gray-500">
                  {((formState[fieldName]?.size || 0) / 1024).toFixed(2)} KB
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <Upload className="h-8 w-8 text-blue-500 mb-2" />
                <p className="text-sm font-medium text-gray-700">
                  Click or drag file to upload
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {fileRequirements[fieldName]}
                </p>
              </div>
            )}
          </div>
        </div>
        {errors[fieldName] && (
          <p className="mt-2 text-sm text-red-600">{errors[fieldName]}</p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900">
            Certificate of Occupancy (C of O)
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Obtain your Certificate of Occupancy to establish legal right to
            occupy and develop land in Bauchi State
          </p>
        </div>

        {/* Info alert */}
        <div className="mb-8 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-md">
          <div className="flex items-start">
            <Info className="h-5 w-5 text-blue-500 mr-2 mt-0.5" />
            <div>
              <p className="text-sm text-blue-700 font-medium">
                Important Information
              </p>
              <p className="text-sm text-blue-600">
                All documents must be clear, recent, and in the correct format.
                Maximum file size for each document is 5MB.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white shadow-md rounded-lg p-8 mb-8">
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-medium text-gray-900 border-b border-gray-200 pb-2 mb-6">
                Required Documents
              </h2>
              <div className="col-span-2">
                <TextField
                  label="Applicant Name"
                  name="applicantName"
                  control={control}
                  iconPosition="left"
                  placeholder="Enter applicant name"
                  className="text-black"
                />
              </div>

              {renderFileInput("districtHeadLetter", "District Head Letter")}
              {renderFileInput("salesAgreement", "Sales Agreement")}
              {renderFileInput("declarationOfAge", "Declaration of age")}
              {renderFileInput("taxClearance", "Tax clearance")}
              {renderFileInput("surveyData", "Survey Data")}
              {renderFileInput(
                "localGovernmentConfirmationLetter",
                "Local Government Confirmation letter",
              )}
            </div>
          </div>

          {/* Status message */}
          {submitStatus && (
            <div
              className={`mt-6 p-4 rounded-md ${
                submitStatus.success
                  ? "bg-green-50 border border-green-200"
                  : "bg-red-50 border border-red-200"
              }`}
            >
              <div className="flex">
                {submitStatus.success ? (
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                )}
                <p
                  className={`text-sm ${submitStatus.success ? "text-green-700" : "text-red-700"}`}
                >
                  {submitStatus.message}
                </p>
              </div>
            </div>
          )}

          {/* Submit button */}
          <div className="mt-8">
            <button
              type="submit"
              onClick={handleSubmit(processForm)}
              disabled={isSubmitting}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                "Submit Application"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default COF0;
