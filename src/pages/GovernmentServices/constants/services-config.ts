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
    name: "Business Premises Registration",
    description: "Register a new business, or renew your existing business permits and certificates, under the ministry of commerce.",
    icon: "BriefcaseBusiness",
    path: "/registered-business",
    color: "bg-emerald-500",
  },
  {
    id: "basepa",
    name: "Environmental Permit",
    description: "Apply for Environmental Clearance Certificates, Sanitation permits, or Waste-disposal Authorizations under Ministry of Environment.",
    icon: "Factory",
    path: "/BASEPA",
    color: "bg-amber-500",
  },
  {
    id: "vehicle-licence",
    name: "Commercial Vehicle Licence",
    description: "License a taxi, bus, tricycle, truck or other vehicle that carries passengers or goods for hire, and renew it every year, under the Ministry of Transportation.",
    icon: "Truck",
    path: "/vehicle-licence",
    color: "bg-sky-600",
  },
  {
    id: "abia-id",
    name: "WAP ID",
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
    name: "Ministry of Health",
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
    name: "Ministry of Education",
    description: "Private Schools Unit / Department of Quality Assurance. Application for Operational Permit.",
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
