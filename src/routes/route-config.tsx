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
import Land from "@/pages/land";
import GrandRent from "@/pages/land/GrandRent";
// import COF0 from "@/pages/land/cof0";
// import StatutoryAllocation from "@/pages/land/statutory-allocation";
import LoginWithBIRS from "@/pages/login/login-with-absin";
import Dashboard from "@/pages/Home";
import StatutoryTable from "@/pages/land/allocation";
import OccupancyTable from "@/pages/land/occupancy-table";
import BASEPA from "@/pages/BASEPA";
import RenewPermit from "@/pages/BASEPA/renew-permit";
import ApplyPermit from "@/pages/BASEPA/apply-permit";
import BasepaTable from "@/pages/BASEPA/basepa-table";
import ReportGeneratorPage from "@/pages/reporting";
import BIRS from "@/pages/BIRS";
import OAGBauchi from "@/pages/OAGBauchi";
import Inspection from "@/pages/inspection";
import LandStatutory from "@/pages/land/statutory/statutory";
import Customary from "@/pages/land/statutory/customary";
import ChangePassword from "@/pages/Change-Password";
import AdminCustomaryTable from "@/pages/land/admin-customary-table";
import LGA from "@/pages/lga";
import ApplyAbiaIdPage from "@/pages/abia-id/apply";
import MyAbiaIdApplicationsPage from "@/pages/abia-id/my-applications";
import WardSubmitPage from "@/pages/wards/submit";
import WardsDashboardPage from "@/pages/wards/dashboard";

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
        path: "/login-with-absin",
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
        path: "/registered-business/registration",
        element: <BusinessRegistrationForm />,
      },
      {
        path: "/registered-business/renewal",
        element: <BusinessRenewal />,
      },
      {
        path: "/roles",
        element: <Roles />,
      },
      {
        path: "/apply-land/grand-rent",
        element: <GrandRent />,
      },
      // {
      //   path: "/apply-land/c-of-0",
      //   element: <COF0 />,
      // },
      {
        path: "/apply-land/customary",
        element: <Customary />,
      },
      // {
      //   path: "/apply-land/statutory-allocation",
      //   element: <StatutoryAllocation />,
      // },
      {
        path: "/apply-land/statutory-allocation",
        element: <LandStatutory />,
      },
      {
        path: "/ministries/statutory",
        element: <StatutoryTable />,
      },
      {
        path: "ministries/rent",
        element: <AdminCustomaryTable />,
      },
      {
        path: "ministries/cof0",
        element: <OccupancyTable />,
      },
      {
        path: "/BASEPA",
        element: <BASEPA />,
      },
      {
        path: "/BASEPA/renew-permit",
        element: <RenewPermit />,
      },
      {
        path: "/BASEPA/apply-permit",
        element: <ApplyPermit />,
      },
      {
        path: "/asepa-table",
        element: <BasepaTable />,
      },
      {
        path: "/reporting",
        element: <ReportGeneratorPage />,
      },
      {
        path: "/absin",
        element: <BIRS />,
      },
      {
        path: "/oag-abia",
        element: <OAGBauchi />,
      },
      {
        path: "/inspection",
        element: <Inspection />,
      },
      {
        path: "/lga-wards",
        element: <LGA />,
      },
      {
        path: "/change-password",
        element: <ChangePassword />,
      },
      {
        path: "/services/abia-id",
        element: <ApplyAbiaIdPage />,
      },
      {
        path: "/services/abia-id/my-applications",
        element: <MyAbiaIdApplicationsPage />,
      },
      {
        path: "/wards/submit",
        element: <WardSubmitPage />,
      },
      {
        path: "/wards/dashboard",
        element: <WardsDashboardPage />,
      },
    ],
  },
];

export default routeConfig;
