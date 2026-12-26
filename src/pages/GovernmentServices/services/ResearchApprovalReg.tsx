import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ApplicationFee from "@/components/payment/application-fee";
import useGoToPayment from "@/hooks/use-go-to-payment";
import useSubmitError from "@/hooks/use-submit-error";
import LocationSection from "@/components/location/location-section";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import { DECLARATION_DEFAULTS, showDeclarationError } from "@/lib/declaration";
import { withOptionalLocation } from "@/lib/location";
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
import {
  ResearchSchema,
  type ResearchInputs,
} from "@/validations/government-services";
import { useRegisterResearch } from "@/api/health/hooks";
import { Loader2, FileText, User, Building2 } from "lucide-react";

const ResearchApprovalReg = () => {
  const goToPayment = useGoToPayment();
  const { mutateAsync: register, isPending } = useRegisterResearch();

  const submitError = useSubmitError();
  const { isSuccess: declarationReady } = useGetDeclaration();

  const methods = useForm<ResearchInputs>({
    resolver: zodResolver(ResearchSchema),
    defaultValues: {
      localGovernmentId: "",
      wardId: "",
      ...DECLARATION_DEFAULTS,
    },
  });

  const onSubmit = async (data: ResearchInputs) => {
    submitError.clear();
    try {
      const result = await register(withOptionalLocation(data));
      toast.success("Research application submitted successfully!");
      goToPayment(result);
    } catch (error) {
      // The form keeps what was entered.
      showDeclarationError(error, methods.setError);
      submitError.show(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <Card className="shadow-xl border-t-4 border-t-purple-600">
        <CardHeader className="pb-8 text-center">
          <CardTitle className="text-3xl font-bold text-slate-900">
            Research Ethical Approval
          </CardTitle>
          <CardDescription className="text-lg text-slate-500">
            Submit your research project for ethical review and approval.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormProvider {...methods}>
            <form
              onSubmit={methods.handleSubmit(onSubmit)}
              className="space-y-10"
            >
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-purple-600 font-bold text-lg border-b pb-2">
                  <FileText size={20} />
                  <h3>Project & Investigator Information</h3>
                </div>
                <div className="grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                  <TextField
                    name="projectTitle"
                    control={methods.control}
                    placeholder="Enter the full title of your research project"
                    icon={<FileText size={18} />}
                  />
                  <br />
                  <TextField
                    name="principalInvestigator"
                    control={methods.control}
                    placeholder="Full name of the principal investigator"
                    icon={<User size={18} />}
                  />
                  <br />
                  <TextField
                    name="institution"
                    control={methods.control}
                    placeholder="Name of the supporting institution"
                    icon={<Building2 size={18} />}
                  />
                </div>
              </div>

              <LocationSection
                control={methods.control}
                headingClassName="text-purple-600"
                description="Where the research takes place (optional)"
                optional
                serverError={submitError.locationError}
              />

              <ApplicationFee serviceType="RESEARCH_ETHICS" />

              <ApplicationDeclaration control={methods.control} />

              <div className="flex justify-center pt-6">
                <Button
                  type="submit"
                  className="w-full md:w-auto px-12 py-6 text-lg font-bold bg-purple-600 hover:bg-purple-700 transition-all rounded-xl shadow-lg gap-2"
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

export default ResearchApprovalReg;
