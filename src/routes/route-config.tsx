import PublicRoute from "./public-route";
import PublicLayout from "@/layout/public-layout";
import RootLayout from "@/layout/root-layout";
import ProtectedRoute from "./protected-route";
import Dashboard from "@/pages/dashboard";
import TrackOrder from "@/pages/trackOrder";
import Login from "@/pages/login";
import CreateNewOrder from "@/pages/merchant-operations/create-new-order";
import Register from "@/pages/register";
import LandingPage from "@/pages/landingPage";
import OrderEdit from "@/pages/OrderEdit/order-edit";
import WalletTopUp from "@/pages/wallet-topup";
import WayBill from "@/pages/waybill";
import RequeryTopUp from "@/pages/rquery-topup";
import BatchUpload from "@/pages/batch-upload";
import SameDayDelivery from "@/pages/same-day-delivery";
import NationWideDelivery from "@/pages/nation-wide-delivery";
import ChangePassword from "@/pages/Change-Password";
import MerchantShipment from "@/pages/merchant-shipments";
import MerchantTrackShipment from "@/pages/merchant-track-shipment";
import ContactUs from "@/pages/contact-us";

const routeConfig = [
  {
    // path: "/",
    element: (
      <PublicRoute>
        <PublicLayout />
      </PublicRoute>
    ),
    children: [
      {
        index: true,
        path: "/",
        element: <LandingPage />,
      },
      {
        // index: true,
        path: "/login",
        element: <Login />,
      },
      {
        // index: true,
        path: "/register",
        element: <Register />,
      },
      {
        // index: true,
        path: "/contact",
        element: <ContactUs />,
      },
      {
        // index: true,
        path: "/nation-delivery",
        element: <NationWideDelivery />,
      },
      {
        // index: true,
        path: "/same-day-delivery",
        element: <SameDayDelivery />,
      },
    ],
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <RootLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        // index: true,
        path: "/dashboard",
        element: <Dashboard />,
      },
      {
        // index: true,
        path: "/track-order",
        element: <TrackOrder />,
      },
      {
        // index: true,
        path: "/merchant/new-order",
        element: <CreateNewOrder />,
      },
      {
        // index: true,
        path: "/merchant/wallet-topup",
        element: <WalletTopUp />,
      },
      {
        // index: true,
        path: "/merchant/requery-topup",
        element: <RequeryTopUp />,
      },
      {
        // index: true,
        path: "/merchant/edit-order",
        element: <OrderEdit />,
      },
      {
        // index: true,
        path: "/merchant/upload",
        element: <BatchUpload />,
      },
      {
        // index: true,
        path: "/merchant/waybill",
        element: <WayBill />,
      },
      {
        // index: true,
        path: "/merchant/shipments",
        element: <MerchantShipment />,
      },
      {
        // index: true,
        path: "/merchant/track-shipment",
        element: <MerchantTrackShipment />,
      },
      {
        path: "/change-password",
        element: <ChangePassword />,
      },
    ],
  },
];

export default routeConfig;
