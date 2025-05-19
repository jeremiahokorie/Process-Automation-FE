/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import { Building2, Mail } from "lucide-react";
import { TextField } from "@/components/ui/forms";

const BusinessRenewal = () => {
  const { handleSubmit, control } = useForm();

  const onSubmit = (data: any) => {
    console.log("Registration form data:", data);
    // Handle form submission to API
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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                label="Business Name"
                name="businessName"
                control={control}
                iconPosition="left"
                placeholder="Enter your business name"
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
          <button
            type="submit"
            className="px-6 py-3 rounded-md text-white font-medium transition-colors"
            style={{
              backgroundColor: "hsl(150, 100%, 15%)",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            }}
          >
            Submit Renewal
          </button>
        </div>
      </form>
    </div>
  );
};

export default BusinessRenewal;
