import React, { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TextField } from '@/components/ui/forms';
import FloatingSelectField from '@/components/ui/forms/floating-select-field';
import { HealthFacilitySchema, ResearchSchema, type HealthFacilityInputs, type ResearchInputs } from '@/validations/government-services';
import { useRegisterFacility, useRegisterResearch } from '@/api/health/hooks';
import { Loader2, Stethoscope, User, Building2, ArrowLeft } from 'lucide-react';

const HealthServices = () => {
  const navigate = useNavigate();
  const [serviceType, setServiceType] = useState<'facility' | 'research' | ''>('');

  const facilityMutation = useRegisterFacility();
  const researchMutation = useRegisterResearch();

  const schema = serviceType === 'facility' ? HealthFacilitySchema : ResearchSchema;
  const defaultValues = serviceType === 'facility' ? { facilityType: 'Clinic' } : {};

  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const onSubmit = async (data: any) => {
    try {
      if (serviceType === 'facility') {
        await facilityMutation.mutateAsync(data);
      } else {
        await researchMutation.mutateAsync(data);
      }
      toast.success('Application submitted successfully!');
      navigate("/tracking");
    } catch {
      toast.error('Submission failed. Please check your inputs.');
    }
  };

  if (serviceType === '') {
    return (
      <div className="max-w-4xl mx-auto py-12 px-6">
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center mb-6">
              <div className="p-6 bg-red-100 text-red-600 rounded-full shadow-inner">
                <Stethoscope size={64} />
              </div>
            </div>
            <CardTitle className="text-4xl font-extrabold text-slate-900">Ministry of Health Services</CardTitle>
            <CardDescription className="text-xl text-slate-500 max-w-2xl mx-auto">
              Welcome to the Health Services Portal. Please select the registration service you require to get started.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <div className="w-full max-w-md space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 ml-1">Select Service</label>
                <FloatingSelectField
                  name="service_select"
                  label="Choose a service..."
                  control={methods.control}
                  options={[
                    { label: 'Health Facility Registration', value: 'facility' },
                    { label: 'Research Ethical Approval', value: 'research' },
                  ]}
                  onChange={(val: any) => setServiceType(val)}
                />
              </div>
              <Button
                className="w-full py-7 text-lg font-bold bg-red-600 hover:bg-red-700 transition-all rounded-2xl shadow-lg"
                disabled={!serviceType}
                onClick={() => {}} // The onChange in FloatingSelectField handles the switch
              >
                Continue to Application
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-6">
      <div className="mb-8 flex items-center justify-between">
        <Button variant="ghost" onClick={() => setServiceType('')} className="gap-2 text-slate-500 hover:text-slate-800">
          <ArrowLeft size={18} />
          Back to Selection
        </Button>
        <Badge className="bg-red-100 text-red-700 border-red-200 px-4 py-1 text-sm font-bold">
          Ministry of Health
        </Badge>
      </div>

      <Card className="shadow-xl border-t-4 border-t-red-600">
        <CardHeader className="pb-8">
          <CardTitle className="text-3xl font-bold text-slate-900">
            {serviceType === 'facility' ? 'Health Facility Registration' : 'Research Ethical Approval'}
          </CardTitle>
          <CardDescription className="text-lg">
            {serviceType === 'facility'
              ? 'Complete the form below to register your health facility and apply for an operational permit.'
              : 'Provide the project details to request ethical review and approval for your research.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-10">

              {/* Section 1: Basic Information */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-red-600 font-bold text-lg border-b pb-2">
                  <User size={20} />
                  <h3>Applicant Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {serviceType === 'facility' ? (
                    <>
                      <TextField label="Facility Name" name="facilityName" control={methods.control} placeholder="e.g. City General Hospital" />
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Facility Type</label>
                        <select
                          {...methods.register('facilityType')}
                          className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none bg-white"
                        >
                          <option value="Clinic">Clinic</option>
                          <option value="Hospital">Hospital</option>
                          <option value="Laboratory">Laboratory</option>
                          <option value="Pharmacy">Pharmacy</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <TextField label="Owner Name" name="ownerName" control={methods.control} placeholder="Full name of owner" />
                      <TextField label="Email Address" type="email" name="email" control={methods.control} placeholder="email@example.com" />
                      <TextField label="Phone Number" name="phone" control={methods.control} placeholder="+234..." />
                      <TextField label="Physical Address" name="address" control={methods.control} placeholder="Full street address" />
                    </>
                  ) : (
                    <>
                      <div className="md:col-span-2">
                        <TextField label="Project Title" name="projectTitle" control={methods.control} placeholder="Enter the full title of your research project" />
                      </div>
                      <TextField label="Principal Investigator" name="principalInvestigator" control={methods.control} placeholder="Full name of lead researcher" />
                      <TextField label="Institution" name="institution" control={methods.control} placeholder="Affiliated University or Hospital" />
                    </>
                  )}
                </div>
              </div>

              {/* Section 2: Special Requirements (if any) */}
              {serviceType === 'facility' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-red-600 font-bold text-lg border-b pb-2">
                    <Building2 size={20} />
                    <h3>Facility Details</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Additional fields can go here if schema is expanded */}
                    <p className="text-sm text-slate-500 italic">Ensure all provided information matches your official registration documents.</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-6">
                <Button
                  type="submit"
                  className="w-full md:w-auto px-12 py-6 text-lg font-bold bg-red-600 hover:bg-red-700 transition-all rounded-xl shadow-lg"
                  disabled={facilityMutation.isPending || researchMutation.isPending}
                >
                  {(facilityMutation.isPending || researchMutation.isPending) && <Loader2 className="animate-spin mr-2" size={20} />}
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

export default HealthServices;
