import PublicRoute from "./public-route";
import PublicLayout from "@/layout/public-layout";
import RootLayout from "@/layout/root-layout";
import ProtectedRoute from "./protected-route";
import Dashboard from "@/pages/dashboard";
import TrackOrder from "@/pages/trackOrder";
import Login from "@/pages/login";
import Shipping from "@/pages/shipping";
import Register from "@/pages/register";
import LandingPage from "@/pages/landingPage";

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
        path: "/shipping",
        element: <Shipping />,
      },
    ],
  },
];

export default routeConfig;
