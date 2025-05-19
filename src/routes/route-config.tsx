import PublicRoute from "./public-route";
import ProtectedRoute from "./protected-route";
import PublicLayout from "@/layout/public-layout";
import RootLayout from "@/layout/root-layout";

import UsersPage from "@/pages/users";
import AllBusinessPage from "@/pages/Business";
import MDA from "@/pages/mda";
import RegisteredBusiness from "@/pages/Business/registered-business";
import Roles from "@/pages/roles";
import BusinessRegistrationForm from "@/pages/Business/business-reg-form";
import BusinessRenewal from "@/pages/Business/business-renewal";
import Login from "@/pages/login";
import LandingPage from "@/pages/landingPage";
import RegistrationPage from "@/pages/register";
// import Dashboard from "@/pages/Dashboard";
import Land from "@/pages/land";
import GrandRent from "@/pages/land/GrandRent";
import COF0 from "@/pages/land/cof0";
import StatutoryAllocation from "@/pages/land/statutory-allocation";
import LoginWithBIRS from "@/pages/login/login-with-birs";
import Dashboard from "@/pages/Dashboard";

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
        path: "/login-with-birs",
        element: <LoginWithBIRS />,
      },
      {
        // index: true,
        path: "/register",
        element: <RegistrationPage />,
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
        path: "/users",
        element: <UsersPage />,
      },
      {
        path: "/apply-land",
        element: <Land />,
      },
      {
        path: "/all-business",
        element: <AllBusinessPage />,
      },
      {
        path: "/mda",
        element: <MDA />,
      },
      {
        path: "/registered-business",
        element: <RegisteredBusiness />,
      },
      {
        path: "/business/registration",
        element: <BusinessRegistrationForm />,
      },
      {
        path: "/business/renewal",
        element: <BusinessRenewal />,
      },
      {
        path: "/roles",
        element: <Roles />,
      },
      {
        path: "/grand-rent",
        element: <GrandRent />,
      },
      {
        path: "/c-of-0",
        element: <COF0 />,
      },
      {
        path: "/statutory-allocation",
        element: <StatutoryAllocation />,
      },
    ],
  },
];

export default routeConfig;
