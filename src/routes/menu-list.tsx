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
        title: "BASEPA",
        path: "/BASEPA",
        icon: <Building2 size={20} />,
      },
      {
        title: "OAG Bauchi",
        path: "/oag-bauchi",
        icon: <Building2 size={20} />,
      },
      {
        title: "BIRS",
        path: "/birs",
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
        title: "Manage BASEPA",
        path: "/basepa-table",
        icon: <Factory size={20} />,
      },
      {
        title: "Min. of Lands",
        path: "/ministries",
        icon: <BsKanban size={20} />,
        submenu: true,
        subMenuItems: [
          { title: "Statutory Allocation", path: "/ministries/statutory" },
          { title: "Grand Rent", path: "/ministries/rent" },
          { title: "C of 0", path: "/ministries/cof0" },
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
    ],
  },
];

export default SIDENAV_ITEMS;
