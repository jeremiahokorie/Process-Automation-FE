import { LuLayoutDashboard } from "react-icons/lu";
import { SideNavItem } from "@/types/sidenav-item";
import { BsKanban } from "react-icons/bs";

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
      // {
      //   title: "Track Order",
      //   path: "/track-order",
      //   icon: <IoPeopleSharp size={20} />,
      //   permission: [],
      // },
      // {
      //   title: "Shipping",
      //   path: "/shipping",
      //   icon: <IoPeopleSharp size={20} />,
      //   permission: [],
      // },
    ],
  },
  {
    title: "Manage",
    menuList: [
      {
        title: "Merchant Operations",
        path: "/merchants",
        icon: <BsKanban size={20} />,
        permission: [],
        submenu: true,
        subMenuItems: [
          { title: "Topup My Wallet", path: "/merchant/wallet-topup" },
          // { title: "Requery Topup", path: "/merchant/requery-topup" },
          { title: "Create New Order", path: "/merchant/new-order" },
          { title: "Edit Existing Order", path: "/merchant/edit-order" },
          { title: "Batch Pickup Upload", path: "/merchant/upload" },
          { title: "Print Waybill", path: "/merchant/waybill" },
          { title: "Merchant Shipments", path: "/merchant/shipments" },
          { title: "Track Shipment", path: "/merchant/track-shipment" },
        ],
      },
    ],
  },
];

export default SIDENAV_ITEMS;
