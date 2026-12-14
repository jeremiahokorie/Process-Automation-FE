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
import { SchoolSchema, LessonCentreSchema, type SchoolInputs, type LessonCentreInputs } from '@/validations/government-services';
import { useRegisterSchool, useRegisterLessonCentre } from '@/api/education/hooks';
import { Loader2, GraduationCap, User, Building2, ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';

const EducationServices = () => {
  const navigate = useNavigate();
  const [serviceType, setServiceType] = useState<'school' | 'lesson' | ''>('');

  const schoolMutation = useRegisterSchool();
  const lessonMutation = useRegisterLessonCentre();

  const schema = serviceType === 'school' ? SchoolSchema : LessonCentreSchema;
  const defaultValues = serviceType === 'school' ? { schoolType: 'Primary' } : {};

  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const onSubmit = async (data: any) => {
    try {
      if (serviceType === 'school') {
        await schoolMutation.mutateAsync(data);
      } else {
        await lessonMutation.mutateAsync(data);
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
              <div className="p-6 bg-indigo-100 text-indigo-600 rounded-full shadow-inner">
                <GraduationCap size={64} />
              </div>
            </div>
            <CardTitle className="text-4xl font-extrabold text-slate-900">Ministry of Education Services</CardTitle>
            <CardDescription className="text-xl text-slate-500 max-w-2xl mx-auto">
              Welcome to the Education Services Portal. Please select the registration service you require to get started.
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
                    { label: 'School Registration', value: 'school' },
                    { label: 'Lesson Centre Registration', value: 'lesson' },
                  ]}
                  onChange={(val: any) => setServiceType(val)}
                />
              </div>
              <Button
                className="w-full py-7 text-lg font-bold bg-indigo-600 hover:bg-indigo-700 transition-all rounded-2xl shadow-lg"
                disabled={!serviceType}
                onClick={() => {}}>
                Continue to Application
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => setServiceType('')}
            className="gap-2 text-slate-500 hover:text-slate-800 p-0 h-auto"
          >
            <ArrowLeft size={18} />
            Back to Selection
          </Button>
          <div className="mt-4 flex justify-between items-end">
             <h1 className="text-3xl font-bold text-gray-900">
              {serviceType === 'school' ? 'School Registration' : 'Lesson Centre Registration'}
            </h1>
            <Badge className="bg-indigo-100 text-indigo-700 border-indigo-200 px-4 py-1 text-sm font-bold">
              Ministry of Education
            </Badge>
          </div>
        </div>

        <Card className="shadow-sm border-gray-200">
          <CardHeader className="border-b border-gray-100 bg-gray-50/50">
            <CardTitle className="flex items-center text-indigo-600 text-lg font-semibold">
              <User className="h-5 w-5 mr-2" />
              Applicant Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {serviceType === 'school' ? (
                    <>
                      <TextField label="School Name" name="schoolName" control={methods.control} icon={<Building2 size={18} />} className="text-black" />
                      <FloatingSelectField
                        name="schoolType"
                        label="School Type"
                        control={methods.control}
                        options={[
                          { label: 'Primary', value: 'Primary' },
                          { label: 'Secondary', value: 'Secondary' },
                          { label: 'Tertiary', value: 'Tertiary' },
                        ]}
                      />
                      <TextField label="Owner Name" name="ownerName" control={methods.control} icon={<User size={18} />} className="text-black" />
                      <TextField label="Email Address" type="email" name="email" control={methods.control} icon={<Mail size={18} />} className="text-black" />
                      <TextField label="Phone Number" name="phone" control={methods.control} icon={<Phone size={18} />} className="text-black" />
                      <TextField label="Physical Address" name="address" control={methods.control} icon={<MapPin size={18} />} className="text-black" />
                    </>
                  ) : (
                    <>
                      <TextField label="Centre Name" name="centreName" control={methods.control} icon={<Building2 size={18} />} className="text-black" />
                      <TextField label="Subject Specialization" name="subjectSpecialization" control={methods.control} icon={<Building2 size={18} />} className="text-black" />
                      <TextField label="Owner Name" name="ownerName" control={methods.control} icon={<User size={18} />} className="text-black" />
                      <TextField label="Email Address" type="email" name="email" control={methods.control} icon={<Mail size={18} />} className="text-black" />
                      <TextField label="Phone Number" name="phone" control={methods.control} icon={<Phone size={18} />} className="text-black" />
                      <TextField label="Physical Address" name="address" control={methods.control} icon={<MapPin size={18} />} className="text-black" />
                    </>
                  )}
                </div>

                <div className="flex justify-center">
                  <Button
                    type="submit"
                    className="w-full md:w-auto px-12 py-6 text-lg font-bold bg-indigo-600 hover:bg-indigo-700 transition-all rounded-xl shadow-lg gap-2"
                    disabled={schoolMutation.isPending || lessonMutation.isPending}
                  >
                    {(schoolMutation.isPending || lessonMutation.isPending) && <Loader2 className="animate-spin mr-2" size={20} />}
                    Submit Application
                  </Button>
                </div>
              </form>
            </FormProvider>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EducationServices;
