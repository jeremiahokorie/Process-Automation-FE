import React from "react";
import {
  Building,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Home,
  Briefcase,
  DollarSign,
  Activity,
  LucideIcon,
} from "lucide-react";
import useGetDashboardSummary from "@/api/dashboard/use-get-dashboard";
import { useNavigate } from "react-router-dom";
import useAuthStore from "@/stores/user-store";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  trend?: number;
  subtitle?: string;
}

interface QuickActionProps {
  title: string;
  icon: LucideIcon;
  color: string;
  route: string;
}

export default function GovernmentDashboard() {
  const { data, isLoading } = useGetDashboardSummary();
  const navigate = useNavigate();
  const role =
    useAuthStore((state) => state.role) || localStorage.getItem("role");
  const isAdmin = role === "ADMIN" || role === "SUPERADMIN";

  const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    icon: Icon,
    color,
    trend,
    subtitle,
  }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && (
          <div
            className={`flex items-center text-sm ${trend > 0 ? "text-green-600" : "text-red-600"}`}
          >
            <TrendingUp className="w-4 h-4 mr-1" />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-1">{value}</h3>
        <p className="text-gray-600 text-sm font-medium">{title}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  );

  const QuickAction: React.FC<QuickActionProps> = ({
    title,
    icon: Icon,
    color,
    route,
  }) => (
    <button
      onClick={() => navigate(route)}
      className="flex items-center space-x-3 w-full p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
    >
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <span className="text-gray-700 font-medium">{title}</span>
    </button>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  const totalPending =
    data?.pendingCofO +
    data?.pendingStatutory +
    data?.pendingGroundRent +
    data?.pendingBusinessRegistration;

  const totalApproved =
    data?.totalApprovedCofO +
    data?.approvedStatutory +
    data?.approvedGroundRent +
    data?.totalRegisteredBusiness;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className=" mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Abia State Government Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Administrative Overview & Analytics
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className=" mx-auto px-4 sm:px-6 lg:px-1 py-8">
        {/* Summary Cards */}
        {isAdmin && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Pending Applications"
              value={totalPending || "0"}
              icon={Clock}
              color="bg-gradient-to-r from-orange-500 to-red-500"
              subtitle="Across all departments"
            />
            <StatCard
              title="Total Approved Items"
              value={totalApproved || "0"}
              icon={CheckCircle}
              color="bg-gradient-to-r from-green-500 to-green-600"
              trend={12}
              subtitle="This month"
            />
            <StatCard
              title="Registered Businesses"
              value={data?.totalRegisteredBusiness || "0"}
              icon={Building}
              color="bg-gradient-to-r from-blue-500 to-blue-600"
              trend={8}
              subtitle="Active registrations"
            />
            <StatCard
              title="Total Rejections"
              value={data?.totalRejectedCofO || "0"}
              icon={XCircle}
              color="bg-gradient-to-r from-gray-500 to-gray-600"
              subtitle="Requires review"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Certificate of Occupancy Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Home className="w-5 h-5 mr-2 text-blue-600" />
                  Ministery of Commerce
                </h2>
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  {data?.pendingCofO +
                    data?.totalApprovedCofO +
                    data?.totalRejectedCofO}{" "}
                  Total
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {data?.pendingCofO}
                  </div>
                  <div className="text-sm text-orange-700">Pending</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {data?.totalApprovedCofO}
                  </div>
                  <div className="text-sm text-green-700">Approved</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {data?.totalRejectedCofO}
                  </div>
                  <div className="text-sm text-red-700">Rejected</div>
                </div>
              </div>
            </div>

            {/* Business Registration Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Briefcase className="w-5 h-5 mr-2 text-green-600" />
                  Ministry of Lands
                </h2>
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                  {data?.pendingBusinessRegistration +
                    data?.totalRegisteredBusiness}{" "}
                  Total
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {data?.pendingBusinessRegistration}
                  </div>
                  <div className="text-sm text-orange-700">
                    Pending Registration
                  </div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {data?.totalRegisteredBusiness}
                  </div>
                  <div className="text-sm text-green-700">Registered</div>
                </div>
              </div>
            </div>

            {/* Other Services */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-purple-600" />
                Other Government Services
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">
                    Statutory Approvals
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Pending</span>
                      <span className="font-semibold text-orange-600">
                        {data?.pendingStatutory}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Approved</span>
                      <span className="font-semibold text-green-600">
                        {data?.approvedStatutory}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">
                    Ground Rent
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Pending</span>
                      <span className="font-semibold text-orange-600">
                        {data?.pendingGroundRent}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Approved</span>
                      <span className="font-semibold text-green-600">
                        {data?.approvedGroundRent}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <QuickAction
                  title="Statutory Allocation"
                  icon={Home}
                  route="/apply-land/statutory-allocation"
                  color="bg-gradient-to-r from-blue-500 to-blue-600"
                />
                <QuickAction
                  title="Register Business"
                  icon={Building}
                  route="/registered-business/registration"
                  color="bg-gradient-to-r from-green-500 to-green-600"
                />
                <QuickAction
                  title="Process Ground Rent"
                  icon={DollarSign}
                  route="/apply-land/grand-rent"
                  color="bg-gradient-to-r from-purple-500 to-purple-600"
                />
                <QuickAction
                  title="View Reports"
                  icon={Activity}
                  route="/reporting"
                  color="bg-gradient-to-r from-orange-500 to-orange-600"
                />
              </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                System Status
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">API Status</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-green-600">
                      Online
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Database</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-green-600">
                      Connected
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Updated</span>
                  <span className="text-sm text-gray-500">2 min ago</span>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            {/* <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Recent Activity
              </h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">
                      New business registration submitted
                    </p>
                    <p className="text-xs text-gray-500">5 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">
                      CofO application approved
                    </p>
                    <p className="text-xs text-gray-500">1 hour ago</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-400 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">
                      Ground rent payment pending
                    </p>
                    <p className="text-xs text-gray-500">3 hours ago</p>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}
