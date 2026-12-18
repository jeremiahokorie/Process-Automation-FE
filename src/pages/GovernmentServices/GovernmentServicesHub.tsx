import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutGrid, Search, FileText, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ServiceCard from "./components/ServiceCard";
import { GOVERNMENT_SERVICES } from "./constants/services-config";
import { cn } from "@/lib/utils";
import useAccess from "@/hooks/use-access";
import VerificationService from "./components/VerificationService";

// type HubTab = "Apply" | "Pay" | "Track" | "Report" | "Verify";
type HubTab = "Apply" | "Pay" | "Track" | "Report" | "Verify";

const HubNavigation = ({
  activeTab,
  setActiveTab,
}: {
  activeTab: HubTab;
  setActiveTab: (tab: HubTab) => void;
}) => {
  const tabs: { id: HubTab; label: string; icon: any }[] = [
    { id: "Apply", label: "Apply", icon: LayoutGrid },
    // { id: "Pay", label: "Pay", icon: CreditCard },
    { id: "Track", label: "Track", icon: Search },
    { id: "Report", label: "Report", icon: FileText },
    { id: "Verify", label: "Verify", icon: CheckCircle2 },
  ];

  return (
    <div className="flex flex-wrap justify-center gap-2 mb-12 p-2 bg-slate-100 rounded-2xl w-fit mx-auto">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-200",
            activeTab === tab.id
              ? "bg-white text-blue-600 shadow-sm scale-105"
              : "text-slate-500 hover:text-slate-700 hover:bg-slate-200",
          )}
        >
          <tab.icon size={18} />
          {tab.label}
        </button>
      ))}
    </div>
  );
};

const HubPlaceholder = ({
  title,
  description,
  actionText,
  onAction,
}: {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}) => (
  <div className="flex flex-col items-center justify-center text-center py-20 px-4 max-w-2xl mx-auto space-y-6">
    <div className="p-6 bg-blue-50 rounded-full text-blue-600 mb-4">
      <Search size={48} />
    </div>
    <h2 className="text-3xl font-bold text-slate-900">{title}</h2>
    <p className="text-slate-500 leading-relaxed">{description}</p>
    {actionText && (
      <Button
        onClick={onAction}
        className="bg-blue-600 text-white hover:bg-blue-700 px-8 py-6 rounded-xl font-bold text-lg"
      >
        {actionText}
      </Button>
    )}
  </div>
);

const GovernmentServicesHub = () => {
  const [activeTab, setActiveTab] = useState<HubTab>("Apply");
  const navigate = useNavigate();
  const { canOpen } = useAccess();

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold text-slate-900 mb-4"
          >
            Government Services Portal
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 text-lg max-w-2xl mx-auto"
          >
            Access all state government services in one place. Apply for
            permits, track your applications, and make secure payments.
          </motion.p>
        </div>

        {/* Navigation Tabs */}
        <HubNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Content Area */}
        <div className="mt-10">
          <AnimatePresence mode="wait">
            {activeTab === "Apply" && (
              <motion.div
                key="apply"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {GOVERNMENT_SERVICES.filter(({ path }) => canOpen(path)).map(
                  (service) => (
                    <ServiceCard key={service.id} service={service} />
                  ),
                )}
              </motion.div>
            )}

            {/* {activeTab === "Pay" && (
              <motion.div
                key="pay"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <HubPlaceholder
                  title="Payment Portal"
                  description="Secure payment gateway for all state government fees and charges. Your payment history and pending invoices will appear here."
                  actionText="Go to Payments"
                  onAction={() => navigate("/revenue")}
                />
              </motion.div>
            )} */}

            {activeTab === "Track" && (
              <motion.div
                key="track"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <HubPlaceholder
                  title="Application Tracking"
                  description="Track the progress of your applications in real-time. Enter your application reference number to check current status."
                  actionText="View My Applications"
                  onAction={() => navigate("/tracking")}
                />
              </motion.div>
            )}

            {activeTab === "Report" && (
              <motion.div
                key="report"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <HubPlaceholder
                  title="Reporting & Complaints"
                  description="Submit activity reports, feedback, or lodge complaints regarding government services."
                  actionText="Open Reporting Center"
                  onAction={() => navigate("/reports")}
                />
              </motion.div>
            )}

            {activeTab === "Verify" && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <VerificationService />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default GovernmentServicesHub;
