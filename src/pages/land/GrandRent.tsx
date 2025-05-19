import TextField from "@/components/ui/forms/floating-input";
import {
  GrandRentSchema,
  GrandRentSchemaInputs,
} from "@/validations/grand-rent-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2 } from "lucide-react";
import { useForm } from "react-hook-form";

const GrandRent = () => {
  const { control, handleSubmit } = useForm<GrandRentSchemaInputs>({
    resolver: zodResolver(GrandRentSchema),
    defaultValues: {
      landNo: "",
      record: "",
      baNo: "",
      rent: "",
    },
  });

  const processForm = async (data: any) => {
    console.log({ data });
  };
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1
          className="text-2xl font-bold mb-2"
          style={{ color: "hsl(150, 100%, 15%)" }}
        >
          Grand Rent
        </h1>
        <p className="text-gray-600">
          Pay your annual Grand Rent to maintain legal occupation of state-owned
          property in Bauchi State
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
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-md text-white font-medium transition-colors"
            style={{
              backgroundColor: "hsl(150, 100%, 15%)",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            }}
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

export default GrandRent;
