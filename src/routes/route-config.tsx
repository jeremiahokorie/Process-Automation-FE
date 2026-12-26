import { Navigate } from "react-router-dom";
import PublicRoute from "./public-route";
import ProtectedRoute from "./protected-route";
import PublicLayout from "@/layout/public-layout";
import RootLayout from "@/layout/root-layout";
import GlobalErrorPage from "@/pages/errors/GlobalErrorPage";

import UsersPage from "@/pages/users";
import AllBusinessPage from "@/pages/Business";
import BusinessCategories from "@/pages/business-categories";
import PermitsPage from "@/pages/permits";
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
import RevenueManagement from "@/pages/revenue";
import SystemSettingsPage from "@/pages/system-settings";
import Dashboard from "@/pages/Home";
import StatutoryTable from "@/pages/land/allocation";
import CertificateOfOccupancy from "@/pages/land/cof0";
import OccupancyTable from "@/pages/land/occupancy-table";
import BASEPA from "@/pages/BASEPA";
import RenewPermit from "@/pages/BASEPA/renew-permit";
import ApplyPermit from "@/pages/BASEPA/apply-permit";
import BasepaTable from "@/pages/BASEPA/basepa-table";
import ReportsPage from "@/pages/reporting";
import BIRS from "@/pages/BIRS";
import OAGBauchi from "@/pages/OAGBauchi";
import Inspection from "@/pages/inspection";
import ApplicationReviewPage from "@/pages/inspection/review";
import LandStatutory from "@/pages/land/statutory/statutory";
import Customary from "@/pages/land/statutory/customary";
import ProfilePage from "@/pages/profile";
import ChangePassword from "@/pages/Change-Password";
import NewPasswordPage from "@/pages/Change-Password/new-password";
import AdminCustomaryTable from "@/pages/land/admin-customary-table";
import LGA from "@/pages/lga";
import ApplyAbiaIdPage from "@/pages/abia-id/apply";
import MyAbiaIdApplicationsPage from "@/pages/abia-id/my-applications";
import WardSubmitPage from "@/pages/wards/submit";
import WardsDashboardPage from "@/pages/wards/dashboard";
import GovernmentServices from "@/pages/GovernmentServices";
import TrackingPage from "@/pages/tracking/index";
import TrackingDetailsPage from "@/pages/tracking/details";
import PaymentSummaryPage from "@/pages/payment/summary";
import PaymentCallbackPage from "@/pages/payment/callback";
import PaymentHistoryPage from "@/pages/payment/history";
import DemandNoticesPage from "@/pages/demand-notices";
import DemandNoticeDashboardPage from "@/pages/demand-notices/dashboard";
import DemandNoticeDetailPage from "@/pages/demand-notices/detail";
import DemandNoticeEditorPage from "@/pages/demand-notices/editor";
import DemandNoticeApprovalsPage from "@/pages/demand-notices/approvals";
import PendingApprovalsPage from "@/pages/pending-approvals";
import MyDemandNoticesPage from "@/pages/demand-notices/my-notices";
import MyDemandNoticePage from "@/pages/demand-notices/my-notice";
import MyVehicleLicencesPage from "@/pages/transport";
import VehicleLicencesStaffPage from "@/pages/transport/staff";
import ApplyVehicleLicencePage from "@/pages/transport/apply";
import RenewVehicleLicencePage from "@/pages/transport/renew";
import VehicleLicenceDetailsPage from "@/pages/transport/details";

// New Government Service Pages
import HealthPage from "@/pages/Health";
import EducationPage from "@/pages/Education";
import HealthFacilityReg from "@/pages/GovernmentServices/services/HealthFacilityReg";
import ResearchApprovalReg from "@/pages/GovernmentServices/services/ResearchApprovalReg";
import SchoolReg from "@/pages/GovernmentServices/services/SchoolReg";
import LessonCentreReg from "@/pages/GovernmentServices/services/LessonCentreReg";

// New Admin Dashboard Pages
import HealthAdminDashboard from "@/pages/Admin/HealthAdminDashboard";
import EducationAdminDashboard from "@/pages/Admin/EducationAdminDashboard";

const routeConfig = [
  {
    path: "/",
    errorElement: <GlobalErrorPage />,
    children: [
      {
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
            path: "/login",
            element: <Login />,
          },
          {
            path: "/register",
            element: <RegistrationPage />,
          },
        ],
      },
      {
        // Outside RootLayout, whose menu and header lead to pages the API refuses.
        path: "/new-password",
        element: <NewPasswordPage />,
      },
      {
        element: (
          <ProtectedRoute>
            <RootLayout />
          </ProtectedRoute>
        ),
        errorElement: <GlobalErrorPage />,
        children: [
          {
            path: "/government-services",
            element: <GovernmentServices />,
          },
          {
            path: "/tracking",
            element: <TrackingPage />,
          },
          {
            path: "/tracking/:trackingReference",
            element: <TrackingDetailsPage />,
          },
          {
            path: "/payment/callback",
            element: <PaymentCallbackPage />,
          },
          {
            path: "/payment/:trackingReference",
            element: <PaymentSummaryPage />,
          },
          {
            path: "/payments",
            element: <PaymentHistoryPage />,
          },
          // Demand notices: staff (DN_R, DN_W), approvals (super admins), payers.
          {
            path: "/demand-notices",
            element: <DemandNoticesPage />,
          },
          {
            path: "/demand-notices/dashboard",
            element: <DemandNoticeDashboardPage />,
          },
          {
            path: "/demand-notices/new",
            element: <DemandNoticeEditorPage />,
          },
          {
            path: "/demand-notices/:id",
            element: <DemandNoticeDetailPage />,
          },
          {
            path: "/demand-notices/:id/edit",
            element: <DemandNoticeEditorPage />,
          },
          {
            path: "/approvals/demand-notices",
            element: <DemandNoticeApprovalsPage />,
          },
          {
            path: "/approvals/pending",
            element: <PendingApprovalsPage />,
          },
          {
            path: "/my-demand-notices",
            element: <MyDemandNoticesPage />,
          },
          {
            path: "/my-demand-notices/:noticeNumber",
            element: <MyDemandNoticePage />,
          },
          // Ministry of Transportation: commercial vehicle licences.
          {
            path: "/vehicle-licence",
            element: <MyVehicleLicencesPage />,
          },
          {
            path: "/vehicle-licence/apply",
            element: <ApplyVehicleLicencePage />,
          },
          {
            path: "/vehicle-licence/renew/:id",
            element: <RenewVehicleLicencePage />,
          },
          {
            path: "/vehicle-licence/:id",
            element: <VehicleLicenceDetailsPage />,
          },
          {
            path: "/vehicle-licences",
            element: <VehicleLicencesStaffPage />,
          },
          {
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
            path: "/business-categories",
            element: <BusinessCategories />,
          },
          {
            path: "/permits",
            element: <PermitsPage />,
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
            path: "/revenue",
            element: <RevenueManagement />,
          },
          {
            path: "/system-settings",
            element: <SystemSettingsPage />,
          },
          {
            path: "/apply-land/grand-rent",
            element: <GrandRent />,
          },
          {
            path: "/apply-land/customary",
            element: <Customary />,
          },
          {
            path: "/apply-land/certificate-of-occupancy",
            element: <CertificateOfOccupancy />,
          },
          {
            path: "/apply-land/statutory-allocation",
            element: <LandStatutory />,
          },
          {
            path: "ministries/statutory",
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
            path: "/reports",
            element: <ReportsPage />,
          },
          {
            // The page's old address.
            path: "/reporting",
            element: <Navigate to="/reports" replace />,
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
            path: "/inspection/:id/review",
            element: <ApplicationReviewPage />,
          },
          {
            path: "/lga-wards",
            element: <LGA />,
          },
          {
            path: "/profile",
            element: <ProfilePage />,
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
          // Citizen Service Routes
          {
            path: "/services/health",
            element: <HealthPage />,
          },
          {
            path: "/services/health/register-facility",
            element: <HealthFacilityReg />,
          },
          {
            path: "/services/health/register-research",
            element: <ResearchApprovalReg />,
          },
          {
            path: "/services/education",
            element: <EducationPage />,
          },
          {
            path: "/services/education/register-school",
            element: <SchoolReg />,
          },
          {
            path: "/services/education/register-lesson-centre",
            element: <LessonCentreReg />,
          },
          // Admin Application Routes
          {
            path: "/admin/health/applications",
            element: <HealthAdminDashboard />,
          },
          {
            path: "/admin/education/applications",
            element: <EducationAdminDashboard />,
          },
        ],
      },
    ],
  },
];

export default routeConfig;
