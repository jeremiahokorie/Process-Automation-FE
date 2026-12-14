import { z } from 'zod';

export const HealthFacilitySchema = z.object({
  facilityName: z.string().min(1, 'Facility name is required'),
  facilityType: z.enum(['Clinic', 'Hospital', 'Laboratory', 'Pharmacy', 'Other'], {
    required_error: 'Facility type is required',
  }),
  address: z.string().min(1, 'Address is required'),
  phone: z.string().min(1, 'Phone number is required'),
  email: z.string().email('Invalid email address').min(1, 'Email is required'),
  ownerName: z.string().min(1, 'Owner name is required'),
});

export const ResearchSchema = z.object({
  projectTitle: z.string().min(1, 'Project title is required'),
  principalInvestigator: z.string().min(1, 'Principal investigator name is required'),
  institution: z.string().min(1, 'Institution is required'),
});

export const SchoolSchema = z.object({
  schoolName: z.string().min(1, 'School name is required'),
  schoolType: z.enum(['Primary', 'Secondary', 'Tertiary'], {
    required_error: 'School type is required',
  }),
  address: z.string().min(1, 'Address is required'),
  phone: z.string().min(1, 'Phone number is required'),
  email: z.string().email('Invalid email address').min(1, 'Email is required'),
  ownerName: z.string().min(1, 'Owner name is required'),
});

export const LessonCentreSchema = z.object({
  centreName: z.string().min(1, 'Centre name is required'),
  subjectSpecialization: z.string().min(1, 'Subject specialization is required'),
  address: z.string().min(1, 'Address is required'),
  phone: z.string().min(1, 'Phone number is required'),
  email: z.string().email('Invalid email address').min(1, 'Email is required'),
  ownerName: z.string().min(1, 'Owner name is required'),
});

export type HealthFacilityInputs = z.infer<typeof HealthFacilitySchema>;
export type ResearchInputs = z.infer<typeof ResearchSchema>;
export type SchoolInputs = z.infer<typeof SchoolSchema>;
export type LessonCentreInputs = z.infer<typeof LessonCentreSchema>;
