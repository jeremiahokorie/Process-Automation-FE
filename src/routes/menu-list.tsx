import { SideNavItemGroup } from "@/types/type";
import {
  LucideLayoutDashboard,
  Building2,
  BriefcaseBusiness,
  Users,
  BookOpenCheck,
  Factory,
  InspectionPanel,
  ShieldCheck,
  DollarSign,
  LayoutGrid,
  Settings,
  Cog,
  Briefcase,
  UserCog,
  Receipt,
} from "lucide-react";
import { BsKanban } from "react-icons/bs";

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
        title: "Inspection",
        path: "/inspection",
        icon: <InspectionPanel size={20} />,
      },
      {
        title: "Ward Dashboard",
        path: "/wards/dashboard",
        icon: <Building2 size={20} />,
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
        title: "Revenue Management",
        path: "/revenue",
        icon: <DollarSign size={20} />,
      },
      {
        title: "Roles and Permission",
        path: "/roles",
        icon: <ShieldCheck size={20} />,
      },
    ],
  },
];

export default SIDENAV_ITEMS;
