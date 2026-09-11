import { SideNavItemGroup } from "@/types/type";
import {
  LucideLayoutDashboard,
  Building2,
  BriefcaseBusiness,
  Users,
  // ScanSearch,
  BookOpenCheck,
  Factory,
  ReceiptPoundSterlingIcon,
  InspectionPanel,
  ShieldCheck,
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
        title: "Ministry of Commerce",
        path: "/registered-business",
        icon: <Building2 size={20} />,
      },
      {
        title: "Ministry of Lands",
        path: "/apply-land",
        icon: <Building2 size={20} />,
      },
      {
        title: "ASEPA",
        path: "/BASEPA",
        icon: <Building2 size={20} />,
      },
      // {
      //   title: "OAG Abia State",
      //   path: "/oag-abia",
      //   icon: <Building2 size={20} />,
      // },
      // {
      //   title: "ABSIN",
      //   path: "/absin",
      //   icon: <Building2 size={20} />,
      // },
      {
        title: "ABSIN",
        path: "/services/abia-id",
        icon: <Building2 size={20} />,
      },
      {
        title: "Ward Submit",
        path: "/wards/submit",
        icon: <Building2 size={20} />,
      },
    ],
  },
  {
    title: "Admin",
    menuList: [
      {
        title: "Manage Users",
        path: "/users",
        icon: <Users size={20} />,
      },
      {
        title: "Manage MDA",
        path: "/mda",
        icon: <BookOpenCheck size={20} />,
      },
      {
        title: "Manage Commerce",
        path: "/all-business",
        icon: <BriefcaseBusiness size={20} />,
      },
      {
        title: "Manage ASEPA",
        path: "/asepa-table",
        icon: <Factory size={20} />,
      },
      {
        title: "Min. of Lands",
        path: "/ministries",
        icon: <BsKanban size={20} />,
        submenu: true,
        subMenuItems: [
          { title: "Statutory", path: "/ministries/statutory" },
          { title: "Customary", path: "/ministries/rent" },
        ],
      },
      {
        title: "Reporting",
        path: "/reporting",
        icon: <ReceiptPoundSterlingIcon size={20} />,
      },
      {
        title: "Inspection",
        path: "/inspection",
        icon: <InspectionPanel size={20} />,
      },
      {
        title: "Roles and Permission",
        path: "/roles",
        icon: <ShieldCheck size={20} />,
      },
      {
        title: "LGA and Wards",
        path: "/lga-wards",
        icon: <Building2 size={20} />,
      },
      {
        title: "Ward Dashboard",
        path: "/wards/dashboard",
        icon: <Building2 size={20} />,
      },
    ],
  },
];

export default SIDENAV_ITEMS;
