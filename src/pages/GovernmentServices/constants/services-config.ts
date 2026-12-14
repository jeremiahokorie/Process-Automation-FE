export interface ServiceConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  path: string;
  color: string;
  subServices?: {
    id: string;
    name: string;
    description: string;
    path: string;
  }[];
}

export const GOVERNMENT_SERVICES: ServiceConfig[] = [
  {
    id: "land",
    name: "Land Administration",
    description: "Apply for Certificate of Occupancy (C of O), Ground Rent, and Statutory allocations.",
    icon: "Building2",
    path: "/apply-land",
    color: "bg-blue-500",
  },
  {
    id: "business",
    name: "Business Registration",
    description: "Register a new business or renew existing business permits and certificates.",
    icon: "BriefcaseBusiness",
    path: "/registered-business",
    color: "bg-emerald-500",
  },
  {
    id: "basepa",
    name: "Environmental Permit",
    description: "Apply for BASEPA environmental permits and certifications.",
    icon: "Factory",
    path: "/BASEPA",
    color: "bg-amber-500",
  },
  {
    id: "abia-id",
    name: "Abia State ID",
    description: "Apply for or manage your official Abia State Digital Identity.",
    icon: "ShieldCheck",
    path: "/services/abia-id",
    color: "bg-purple-500",
  },
  {
    id: "ward-report",
    name: "Ward Activity Report",
    description: "Submit periodic activity reports for ward leadership and monitoring.",
    icon: "FileText",
    path: "/wards/submit",
    color: "bg-rose-500",
  },
  {
    id: "health",
    name: "Health Services",
    description: "Health facility registration and research ethical approvals.",
    icon: "Stethoscope",
    path: "/services/health",
    color: "bg-red-500",
    subServices: [
      {
        id: "health-facility",
        name: "Health Facility Registration",
        description: "Register a new clinic, hospital, or laboratory.",
        path: "/services/health/register-facility",
      },
      {
        id: "health-research",
        name: "Research Ethical Approval",
        description: "Submit a research project for ethical review.",
        path: "/services/health/register-research",
      },
    ],
  },
  {
    id: "education",
    name: "Education Services",
    description: "School and lesson centre registration for educational institutions.",
    icon: "GraduationCap",
    path: "/services/education",
    color: "bg-indigo-500",
    subServices: [
      {
        id: "edu-school",
        name: "School Registration",
        description: "Register a new primary, secondary, or tertiary institution.",
        path: "/services/education/register-school",
      },
      {
        id: "edu-lesson",
        name: "Lesson Centre Registration",
        description: "Register a private lesson centre for educational support.",
        path: "/services/education/register-lesson-centre",
      },
    ],
  },
];
