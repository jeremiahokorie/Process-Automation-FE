import React, { useMemo, useState, useEffect } from "react";
import {
  Building,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Home,
  DollarSign,
  Activity,
  LucideIcon,
  ArrowUpRight,
  LayoutDashboard,
  Zap,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import * as LucideIcons from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import useGetDashboardSummary from "@/api/dashboard/use-get-dashboard";
import { useNavigate } from "react-router-dom";
import useAccess from "@/hooks/use-access";
import useBranding from "@/hooks/use-branding";
import { roleLabels } from "@/lib/access";
import { motion } from "framer-motion";
import ProcessBanner from "@/components/dashboard/ProcessBanner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GOVERNMENT_SERVICES } from "@/pages/GovernmentServices/constants/services-config";
import { summariseAllApplications } from "./dashboard-stats";
import StatCard from "./stat-card";
import TransactionCards from "./transaction-cards";
import UserOverview from "./user-overview";
import PendingApprovalsCard from "./pending-approvals-card";
import { NoticeBanner, NoticePromptDialog } from "./notice-prompt";
import usePayerNoticePrompt from "./use-payer-notice-prompt";

interface QuickActionProps {
  title: string;
  icon: LucideIcon;
  color: string;
  route: string;
  description: string;
}

const QuickAction: React.FC<QuickActionProps> = ({
  title,
  icon: Icon,
  color,
  route,
  description,
}) => {
  const navigate = useNavigate();
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(route)}
      className="flex items-center p-4 rounded-2xl border border-gray-100 bg-white hover:bg-gray-50 hover:border-blue-200 transition-all duration-200 text-left group"
    >
      <div
        className={`p-3 rounded-xl ${color} text-white shadow-md mr-4 group-hover:scale-110 transition-transform`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <span className="text-gray-900 font-semibold text-sm">{title}</span>
          <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
        </div>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
    </motion.button>
  );
};

export default function GovernmentDashboard() {
  const { access, isSuperAdmin, isGlobalAdmin, can, canOpen } = useAccess();
  const { appName, tagline } = useBranding();
  const canViewSummary = can("DASH_ACCESS");
  // The payments report covers everyone's payments only with REPORT_GEN.
  const canViewTransactions =
    (isSuperAdmin || access.roles.includes("ADMIN")) && can("REPORT_GEN");
  const { data, isLoading } = useGetDashboardSummary({}, canViewSummary);
  const [isQuickAccessOpen, setIsQuickAccessOpen] = useState(false);
  const navigate = useNavigate();
  const noticePrompt = usePayerNoticePrompt();

  useEffect(() => {
    if (!canViewSummary) {
      setIsQuickAccessOpen(true);
    }
  }, [canViewSummary]);

  // Notices owed come first: the services pop-up waits for them and is not
  // stacked on top of the notice prompt.
  useEffect(() => {
    if (noticePrompt.open) setIsQuickAccessOpen(false);
  }, [noticePrompt.open]);

  const chartData = useMemo(() => {
    if (!data) return [];
    return [
      {
        name: "Land (CofO)",
        Pending: data.pendingCofO || 0,
        Approved: data.totalApprovedCofO || 0,
        Rejected: data.totalRejectedCofO || 0,
      },
      {
        name: "Commerce",
        Pending: data.pendingBusinessRegistration || 0,
        Approved: data.totalApprovedBusiness || 0,
        Rejected: data.totalRejectedBusiness || 0,
      },
      {
        name: "ASEPA",
        Pending: data.pendingEnvironmental || 0,
        Approved: data.approvedEnvironmental || 0,
        Rejected: data.totalRejectedEnvironmental || 0,
      },
      {
        name: "Health",
        Pending: data.pendingHealthFacilities || 0,
        Approved: data.approvedHealthFacilities || 0,
        Rejected: data.rejectedHealthFacilities || 0,
      },
      {
        name: "Schools",
        Pending: data.pendingSchools || 0,
        Approved: data.approvedSchools || 0,
        Rejected: data.rejectedSchools || 0,
      },
      // Older API builds have no rejected count for these two.
      {
        name: "Statutory",
        Pending: data.pendingStatutory || 0,
        Approved: data.approvedStatutory || 0,
        Rejected: data.rejectedStatutory || 0,
      },
      {
        name: "Ground Rent",
        Pending: data.pendingGroundRent || 0,
        Approved: data.approvedGroundRent || 0,
        Rejected: data.rejectedGroundRent || 0,
      },
    ];
  }, [data]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-600 font-medium animate-pulse">
            Initializing Dashboard...
          </span>
        </div>
      </div>
    );
  }

  const totals = summariseAllApplications(data);

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 lg:p-10">
      <NoticePromptDialog
        notices={noticePrompt.notices}
        open={noticePrompt.open}
        onClose={noticePrompt.close}
      />
      <Dialog
        open={isQuickAccessOpen && noticePrompt.ready && !noticePrompt.open}
        onOpenChange={setIsQuickAccessOpen}
      >
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col"
          >
            <DialogHeader className="p-8 pb-4 text-center">
              <DialogTitle className="text-2xl font-extrabold text-slate-900 leading-tight">
                Welcome to {appName} {tagline} <br />
                <span className="text-blue-600">
                  how can we help you today?
                </span>
              </DialogTitle>
            </DialogHeader>

            <div className="p-8 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {GOVERNMENT_SERVICES.filter(({ path }) => canOpen(path)).map(
                  (service) => {
                    const IconComponent =
                      (LucideIcons as any)[service.icon] ||
                      LucideIcons.HelpCircle;
                    return (
                      <motion.button
                        key={service.id}
                        whileHover={{ scale: 1.02, x: 5 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          navigate(service.path);
                          setIsQuickAccessOpen(false);
                        }}
                        className="flex items-start p-4 rounded-2xl border border-slate-100 bg-white hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 text-left group shadow-sm"
                      >
                        <div
                          className={`p-3 rounded-xl ${service.color} text-white shadow-md mr-4 group-hover:scale-110 transition-transform`}
                        >
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <span className="text-slate-900 font-bold text-sm block mb-1">
                            {service.name}
                          </span>
                          <p className="text-xs text-slate-500 leading-relaxed">
                            {service.description}
                          </p>
                        </div>
                      </motion.button>
                    );
                  },
                )}
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 text-center">
              <button
                onClick={() => setIsQuickAccessOpen(false)}
                className="text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
              >
                Maybe later
              </button>
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>

      {/* Top Section */}
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div className="flex-1">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-extrabold text-slate-900 tracking-tight"
            >
              {canViewSummary ? "Administrative Command Center" : "Dashboard"}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="text-slate-500 font-medium"
            >
              {canViewSummary
                ? "Welcome back. Here is what is happening with the state process automation."
                : "Welcome back. Apply for a service or follow your applications."}
            </motion.p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-semibold text-slate-700">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="bg-blue-600 text-white px-4 py-2 rounded-2xl shadow-md text-sm font-bold flex items-center">
              <ShieldCheck className="w-4 h-4 mr-2" />
              {roleLabels(access.roles).join(", ")}
            </div>
          </div>
        </header>

        <NoticeBanner notices={noticePrompt.notices} />

        <ProcessBanner />

        {canViewTransactions && <TransactionCards />}

        {isGlobalAdmin && <PendingApprovalsCard />}

        {/* KPI Grid */}
        {canViewSummary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <StatCard
              title="Total applications"
              value={totals.total}
              icon={Building}
              color="bg-blue-500"
              subtitle="Business, ASEPA, health and schools"
            />
            <StatCard
              title="Pending applications"
              value={totals.pending}
              icon={Clock}
              color="bg-orange-500"
              subtitle="Awaiting review"
            />
            <StatCard
              title="Approved applications"
              value={totals.approved}
              icon={CheckCircle}
              color="bg-emerald-500"
            />
            <StatCard
              title="Rejected applications"
              value={totals.rejected}
              icon={XCircle}
              color="bg-slate-500"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {!canViewSummary && (
            <div className="lg:col-span-8">
              <UserOverview />
            </div>
          )}

          {/* Analytics Center */}
          {canViewSummary && (
            <div className="lg:col-span-8 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center">
                      <LayoutDashboard className="w-6 h-6 mr-3 text-blue-600" />
                      Application Distribution
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">
                      Comparative analysis across government departments
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <div className="flex items-center space-x-1 text-xs font-medium text-slate-600">
                      <div className="w-3 h-3 bg-orange-400 rounded-sm" />
                      <span>Pending</span>
                    </div>
                    <div className="flex items-center space-x-1 text-xs font-medium text-slate-600">
                      <div className="w-3 h-3 bg-emerald-400 rounded-sm" />
                      <span>Approved</span>
                    </div>
                    <div className="flex items-center space-x-1 text-xs font-medium text-slate-600">
                      <div className="w-3 h-3 bg-slate-400 rounded-sm" />
                      <span>Rejected</span>
                    </div>
                  </div>
                </div>

                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#f1f5f9"
                      />
                      <XAxis
                        dataKey="name"
                        interval={0}
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#64748b",
                          fontSize: 11,
                          fontWeight: 500,
                        }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#64748b", fontSize: 12 }}
                      />
                      <Tooltip
                        cursor={{ fill: "#f8fafc" }}
                        contentStyle={{
                          borderRadius: "12px",
                          border: "none",
                          boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                        }}
                      />
                      <Legend
                        verticalAlign="top"
                        align="right"
                        iconType="circle"
                        wrapperStyle={{ paddingBottom: "20px" }}
                      />
                      <Bar
                        dataKey="Pending"
                        fill="#fb923c"
                        radius={[4, 4, 0, 0]}
                        barSize={40}
                      />
                      <Bar
                        dataKey="Approved"
                        fill="#34d399"
                        radius={[4, 4, 0, 0]}
                        barSize={40}
                      />
                      <Bar
                        dataKey="Rejected"
                        fill="#94a3b8"
                        radius={[4, 4, 0, 0]}
                        barSize={40}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Departmental Grid */}
              {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 hover:border-blue-200 transition-colors">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <Home className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-900">Ministry of Lands</h3>
                  </div>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                    {data?.pendingCofO + data?.totalApprovedCofO + data?.totalRejectedCofO} Total
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3 bg-slate-50 rounded-2xl text-center">
                    <p className="text-xs text-slate-500 mb-1">Pending</p>
                    <p className="text-xl font-bold text-slate-900">{data?.pendingCofO || 0}</p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-2xl text-center">
                    <p className="text-xs text-emerald-600 mb-1">Approved</p>
                    <p className="text-xl font-bold text-emerald-700">{data?.totalApprovedCofO || 0}</p>
                  </div>
                  <div className="p-3 bg-red-50 rounded-2xl text-center">
                    <p className="text-xs text-red-600 mb-1">Rejected</p>
                    <p className="text-xl font-bold text-red-700">{data?.totalRejectedCofO || 0}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 hover:border-green-200 transition-colors">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-50 rounded-lg text-green-600">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-900">Business Reg & ASEPA</h3>
                  </div>
                  <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                    {data?.pendingBusinessRegistration + data?.totalRegisteredBusiness} Total
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-2xl text-center">
                    <p className="text-xs text-slate-500 mb-1">Pending</p>
                    <p className="text-xl font-bold text-slate-900">{data?.pendingBusinessRegistration || 0}</p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-2xl text-center">
                    <p className="text-xs text-emerald-600 mb-1">Registered</p>
                    <p className="text-xl font-bold text-emerald-700">{data?.totalRegisteredBusiness || 0}</p>
                  </div>
                </div>
              </div>
            </div> */}
            </div>
          )}

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-900">
                  Quick Access
                </h3>
                <Zap className="w-5 h-5 text-amber-500" />
              </div>
              <div className="space-y-4">
                {canOpen("/BASEPA/apply-permit") && (
                  <QuickAction
                    title="Apply for Permit"
                    icon={Home}
                    route="/BASEPA/apply-permit"
                    color="bg-blue-600"
                    description="ASEPA permit application"
                  />
                )}
                {canOpen("/registered-business/registration") && (
                  <QuickAction
                    title="Register Business"
                    icon={Building}
                    route="/registered-business/registration"
                    color="bg-emerald-600"
                    description="Commerce registration"
                  />
                )}
                <QuickAction
                  title="Wap ID"
                  icon={DollarSign}
                  route="/services/abia-id"
                  color="bg-purple-600"
                  description="Identity number portal"
                />
                <QuickAction
                  title="Ministry of Health"
                  icon={Activity}
                  route="/services/health"
                  color="bg-red-600"
                  description="Facility & Research registration"
                />
                <QuickAction
                  title="Education Services"
                  icon={GraduationCap}
                  route="/services/education"
                  color="bg-indigo-600"
                  description="School & Lesson centre registration"
                />
                <QuickAction
                  title="Reports Center"
                  icon={TrendingUp}
                  route="/reports"
                  color="bg-orange-600"
                  description="Generate data analytics"
                />
              </div>
            </div>

            {canViewSummary && (
              <div className="bg-slate-900 rounded-3xl shadow-xl p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-16 -mt-16" />
                <h3 className="text-lg font-bold mb-6 flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-blue-400" />
                  System Health
                </h3>
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 border border-slate-700">
                    <span className="text-sm text-slate-400 font-medium">
                      API Gateway
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full shadow-[0_0_8px_#4ade80]" />
                      <span className="text-xs font-bold text-green-400">
                        STABLE
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 border border-slate-700">
                    <span className="text-sm text-slate-400 font-medium">
                      Core Database
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full shadow-[0_0_8px_#4ade80]" />
                      <span className="text-xs font-bold text-green-400">
                        ONLINE
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 border border-slate-700">
                    <span className="text-sm text-slate-400 font-medium">
                      Last Sync
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      2m ago
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
