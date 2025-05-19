import { SideNavItemGroup } from "@/types/type";
import {
  LucideLayoutDashboard,
  Building2,
  BriefcaseBusiness,
  Users,
  // ScanSearch,
  BookOpenCheck,
} from "lucide-react";

const SIDENAV_ITEMS: SideNavItemGroup[] = [
  {
    title: "Users",
    menuList: [
      {
        title: "MDA",
        path: "/dashboard",
        icon: <LucideLayoutDashboard size={20} />,
      },
      {
        title: "My Business",
        path: "/registered-business",
        icon: <Building2 size={20} />,
      },
      {
        title: "Land Application",
        path: "/apply-land",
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
        title: "Manage Business",
        path: "/all-business",
        icon: <BriefcaseBusiness size={20} />,
      },
      // {
      //   title: "Roles & Permissions",
      //   path: "/roles",
      //   icon: <ScanSearch size={20} />,
      // },
    ],
  },
];

export default SIDENAV_ITEMS;
