import useMutateGrants from "@/api/land/use-mutate-grant";
import { Button } from "@/components/ui/button";
import TextField from "@/components/ui/forms/floating-input";
import EventFileUpload from "@/components/upload/batch-file-upload";
import { RequestMethod } from "@/types/enum";
import {
  GrandRentSchema,
  GrandRentSchemaInputs,
} from "@/validations/grand-rent-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-error";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import {
  appendDeclaration,
  DECLARATION_DEFAULTS,
  showDeclarationError,
} from "@/lib/declaration";

const initialState = {
  result: {},
  preview: "",
  hasFile: false,
  error: [],
};

const GrandRent = () => {
  const navigate = useNavigate();
  const { isSuccess: declarationReady } = useGetDeclaration();
  const { control, handleSubmit, reset, setError } =
    useForm<GrandRentSchemaInputs>({
      resolver: zodResolver(GrandRentSchema),
      defaultValues: {
        landNo: "",
        record: "",
        baNo: "",
        rent: "",
        ...DECLARATION_DEFAULTS,
      },
    });

  const [file, setFile] = useState<any>(initialState);
  const resetFile = () => setFile(initialState);

  const { mutateAsync: mutateGrants, isPending } = useMutateGrants();

  const processForm = async (data: any) => {
    console.log({ data });
    const formattedData = {
      ...data,
    };

    const formData: any = new FormData();
    formData.append("landNo", formattedData.landNo);
    formData.append("record", formattedData.record);
    formData.append("baNo", formattedData.baNo);
    appendDeclaration(formData, data);
    formData.append("rent", formattedData.rent);
    formData.append("optionalFile", file.result);

    mutateGrants(
      {
        requestMethod: RequestMethod.POST,
        formData,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Grand Rent", {
            description: res?.data?.message,
          });
          reset();
          navigate("/apply-land");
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
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1
          className="text-2xl font-bold mb-2"
          style={{ color: "hsl(150, 100%, 15%)" }}
        >
          Ground Rent
        </h1>
        <p className="text-gray-600">
          Pay your annual Grand Rent to maintain legal occupation of state-owned
          property in Abia State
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
            Grand Rent Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <TextField
                label="Land Number"
                name="landNo"
                control={control}
                iconPosition="left"
                placeholder="Enter your land number"
                className="text-black"
              />
            </div>
            <div className="col-span-2">
              <TextField
                label="Batch Number"
                name="baNo"
                control={control}
                iconPosition="left"
                placeholder="Enter your batch number"
                className="text-black"
              />
            </div>
            <div className="col-span-2">
              <TextField
                label="Rent"
                name="rent"
                control={control}
                iconPosition="left"
                placeholder="Enter your rent"
                className="text-black"
              />
            </div>
            <div className="col-span-2">
              <TextField
                label="Record"
                name="record"
                control={control}
                iconPosition="left"
                placeholder="Enter your record"
                className="text-black"
              />
            </div>
            <div className="col-span-2">
              <EventFileUpload
                resetFile={resetFile}
                file={file}
                setFile={setFile}
              />
            </div>
          </div>
        </div>

        <ApplicationDeclaration control={control} />

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            className="w-full text-white bg-green-600 hover:bg-green-700"
            type="submit"
            label="Submit"
            onClick={handleSubmit(processForm)}
            isLoading={isPending}
            disabled={isPending || !declarationReady}
          />
        </div>
      </form>
    </div>
  );
};

export default GrandRent;
