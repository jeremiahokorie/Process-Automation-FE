import { LuLayoutDashboard } from "react-icons/lu";
import { IoPeopleSharp } from "react-icons/io5";
import { SideNavItem } from "@/types/sidenav-item";

const SIDENAV_ITEMS: SideNavItem[] = [
  {
    title: "Main",
    menuList: [
      {
        title: "Dashboard",
        path: "/dashboard",
        icon: <LuLayoutDashboard size={20} />,
        permission: [],
      },
      {
        title: "Track Order",
        path: "/track-order",
        icon: <IoPeopleSharp size={20} />,
        permission: [],
      },
      {
        title: "Shipping",
        path: "/shipping",
        icon: <IoPeopleSharp size={20} />,
        permission: [],
      },
    ],
  },
];

export default SIDENAV_ITEMS;
