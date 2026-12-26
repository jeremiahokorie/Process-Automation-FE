import { SideNavItemGroup } from "@/types/type";
import {
  LucideLayoutDashboard,
  Building2,
  BriefcaseBusiness,
  BookOpenCheck,
  Factory,
  InspectionPanel,
  ShieldCheck,
  DollarSign,
  LayoutGrid,
  UserCog,
  Receipt,
  FileText,
  ScrollText,
  Tags,
  BadgeCheck,
  Settings,
  FileWarning,
  Gauge,
  Files,
  FilePlus2,
  Gavel,
  Hourglass,
  Truck,
} from "lucide-react";

const SIDENAV_ITEMS: SideNavItemGroup[] = [
  {
    title: "Users",
    menuList: [
      {
        title: "Dashboard",
        path: "/dashboard",
        icon: <LucideLayoutDashboard size={20} />,
      },
      {
        title: "Government Services",
        path: "/government-services",
        icon: <LayoutGrid size={20} />,
      },
      {
        title: "My Payments",
        path: "/payments",
        icon: <Receipt size={20} />,
      },
      {
        // Shown only to payers who have a notice; see `sidebar.tsx`.
        title: "My Demand Notices",
        path: "/my-demand-notices",
        icon: <FileWarning size={20} />,
      },
      {
        title: "My reports",
        path: "/reports",
        icon: <FileText size={20} />,
      },
    ],
  },
  {
    title: "Operational Services",
    menuList: [
      {
        title: "Manage Businesses",
        path: "/all-business",
        icon: <BriefcaseBusiness size={20} />,
      },
      {
        title: "Manage ASEPA",
        path: "/asepa-table",
        icon: <Factory size={20} />,
      },
      {
        title: "C of O",
        path: "/ministries/cof0",
        icon: <ScrollText size={20} />,
      },
      {
        title: "Inspection",
        path: "/inspection",
        icon: <InspectionPanel size={20} />,
      },
      {
        title: "Permits & Licences",
        path: "/permits",
        icon: <BadgeCheck size={20} />,
      },
      {
        title: "Ward Dashboard",
        path: "/wards/dashboard",
        icon: <Building2 size={20} />,
      },
      {
        title: "Reports",
        path: "/reports",
        icon: <FileText size={20} />,
      },
    ],
  },
  {
    title: "Ministry of Transportation",
    menuList: [
      {
        title: "Vehicle Licences",
        path: "/vehicle-licences",
        icon: <Truck size={20} />,
      },
    ],
  },
  {
    title: "Demand Notices",
    menuList: [
      {
        title: "Notices Dashboard",
        path: "/demand-notices/dashboard",
        icon: <Gauge size={20} />,
      },
      {
        title: "All Notices",
        path: "/demand-notices",
        icon: <Files size={20} />,
      },
      {
        title: "New Notice",
        path: "/demand-notices/new",
        icon: <FilePlus2 size={20} />,
      },
    ],
  },
  {
    title: "Approvals",
    menuList: [
      {
        // The sidebar adds the count of decisions waiting.
        title: "Demand Notice Approvals",
        path: "/approvals/demand-notices",
        icon: <Gavel size={20} />,
      },
      {
        // Global admins; the sidebar adds the number waiting.
        title: "Pending approvals",
        path: "/approvals/pending",
        icon: <Hourglass size={20} />,
      },
    ],
  },
  {
    title: "Configuration",
    menuList: [
      {
        title: "Manage Users",
        path: "/users",
        icon: <UserCog size={20} />,
      },
      {
        title: "Manage MDA",
        path: "/mda",
        icon: <BookOpenCheck size={20} />,
      },
      {
        title: "LGA and Wards",
        path: "/lga-wards",
        icon: <Building2 size={20} />,
      },
      {
        title: "Business Categories",
        path: "/business-categories",
        icon: <Tags size={20} />,
      },
      {
        title: "Revenue Management",
        path: "/revenue",
        icon: <DollarSign size={20} />,
      },
      {
        title: "Roles and Permission",
        path: "/roles",
        icon: <ShieldCheck size={20} />,
      },
      {
        title: "System Settings",
        path: "/system-settings",
        icon: <Settings size={20} />,
      },
    ],
  },
];

export default SIDENAV_ITEMS;
