import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ApplicationFee from "@/components/payment/application-fee";
import useGoToPayment from "@/hooks/use-go-to-payment";
import useSubmitError from "@/hooks/use-submit-error";
import LocationSection from "@/components/location/location-section";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import { DECLARATION_DEFAULTS, showDeclarationError } from "@/lib/declaration";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import {
  HealthFacilitySchema,
  type HealthFacilityInputs,
} from "@/validations/government-services";
import { useRegisterFacility } from "@/api/health/hooks";
import { Loader2, Building2, User, Mail, Phone, MapPin } from "lucide-react";

const HealthFacilityReg = () => {
  const goToPayment = useGoToPayment();
  const { mutateAsync: register, isPending } = useRegisterFacility();

  const submitError = useSubmitError();
  const { isSuccess: declarationReady } = useGetDeclaration();

  const methods = useForm<HealthFacilityInputs>({
    resolver: zodResolver(HealthFacilitySchema),
    defaultValues: {
      localGovernmentId: "",
      wardId: "",
      facilityType: "Clinic",
      ...DECLARATION_DEFAULTS,
    },
  });

  const onSubmit = async (data: HealthFacilityInputs) => {
    submitError.clear();
    try {
      const result = await register(data);
      toast.success("Application submitted successfully!");
      goToPayment(result);
    } catch (error) {
      // The form keeps what was entered.
      showDeclarationError(error, methods.setError);
      submitError.show(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <Card className="shadow-xl border-t-4 border-t-red-600">
        <CardHeader className="pb-8 text-center">
          <CardTitle className="text-3xl font-bold text-slate-900">
            Health Facility Registration
          </CardTitle>
          <CardDescription className="text-lg text-slate-500">
            Please provide the details of your health facility to apply for an
            operational permit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormProvider {...methods}>
            <form
              onSubmit={methods.handleSubmit(onSubmit)}
              className="space-y-10"
            >
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-red-600 font-bold text-lg border-b pb-2">
                  <User size={20} />
                  <h3>Facility & Applicant Information</h3>
                </div>
                <div className="grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                  <TextField
                    name="facilityName"
                    control={methods.control}
                    placeholder="e.g. City General Hospital"
                    icon={<Building2 size={18} />}
                  />
                  <br />
                  <FloatingSelectField
                    name="facilityType"
                    control={methods.control}
                    options={[
                      { label: "Clinic", value: "Clinic" },
                      { label: "Hospital", value: "Hospital" },
                      { label: "Laboratory", value: "Laboratory" },
                      { label: "Pharmacy", value: "Pharmacy" },
                      { label: "Other", value: "Other" },
                    ]}
                  />
                  <TextField
                    name="ownerName"
                    control={methods.control}
                    placeholder="Full name of owner"
                    icon={<User size={18} />}
                  />
                  <br />
                  <TextField
                    type="email"
                    name="email"
                    control={methods.control}
                    placeholder="email@example.com"
                    icon={<Mail size={18} />}
                  />
                  <br />
                  <TextField
                    name="phone"
                    control={methods.control}
                    placeholder="+234..."
                    icon={<Phone size={18} />}
                  />
                  <br />
                  <TextField
                    name="address"
                    control={methods.control}
                    placeholder="Full street address"
                    icon={<MapPin size={18} />}
                  />
                </div>
              </div>

              <LocationSection
                control={methods.control}
                headingClassName="text-red-600"
                serverError={submitError.locationError}
              />

              <ApplicationFee serviceType="HEALTH_FACILITY_REG" />

              <ApplicationDeclaration control={methods.control} />

              <div className="flex justify-center pt-6">
                <Button
                  type="submit"
                  className="w-full md:w-auto px-12 py-6 text-lg font-bold bg-red-600 hover:bg-red-700 transition-all rounded-xl shadow-lg gap-2"
                  disabled={isPending || !declarationReady}
                >
                  {isPending && <Loader2 className="animate-spin" size={20} />}
                  Submit Application
                </Button>
              </div>
            </form>
          </FormProvider>
        </CardContent>
      </Card>
    </div>
  );
};

export default HealthFacilityReg;
