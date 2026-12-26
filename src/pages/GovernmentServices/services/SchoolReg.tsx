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
  SchoolSchema,
  type SchoolInputs,
} from "@/validations/government-services";
import { useRegisterSchool } from "@/api/education/hooks";
import { Loader2, School, User, Mail, Phone, MapPin } from "lucide-react";

const SchoolReg = () => {
  const goToPayment = useGoToPayment();
  const { mutateAsync: register, isPending } = useRegisterSchool();

  const submitError = useSubmitError();
  const { isSuccess: declarationReady } = useGetDeclaration();

  const methods = useForm<SchoolInputs>({
    resolver: zodResolver(SchoolSchema),
    defaultValues: {
      localGovernmentId: "",
      wardId: "",
      schoolType: "Primary",
      ...DECLARATION_DEFAULTS,
    },
  });

  const onSubmit = async (data: SchoolInputs) => {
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
      <Card className="shadow-xl border-t-4 border-t-blue-600">
        <CardHeader className="pb-8 text-center">
          <CardTitle className="text-3xl font-bold text-slate-900">
            School Registration
          </CardTitle>
          <CardDescription className="text-lg text-slate-500">
            Please provide the details of your educational institution to apply
            for an operational permit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormProvider {...methods}>
            <form
              onSubmit={methods.handleSubmit(onSubmit)}
              className="space-y-10"
            >
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-blue-600 font-bold text-lg border-b pb-2">
                  <User size={20} />
                  <h3>School & Applicant Information</h3>
                </div>
                <div className="grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                  <TextField
                    name="schoolName"
                    control={methods.control}
                    placeholder="e.g. Green Valley Academy"
                    icon={<School size={18} />}
                  />
                  <br />
                  <FloatingSelectField
                    name="schoolType"
                    control={methods.control}
                    options={[
                      { label: "Primary", value: "Primary" },
                      { label: "Secondary", value: "Secondary" },
                      { label: "Tertiary", value: "Tertiary" },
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
                headingClassName="text-blue-600"
                serverError={submitError.locationError}
              />

              <ApplicationFee serviceType="SCHOOL_REG" />

              <ApplicationDeclaration control={methods.control} />

              <div className="flex justify-center pt-6">
                <Button
                  type="submit"
                  className="w-full md:w-auto px-12 py-6 text-lg font-bold bg-blue-600 hover:bg-blue-700 transition-all rounded-xl shadow-lg gap-2"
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

export default SchoolReg;
