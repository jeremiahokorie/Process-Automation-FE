import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  FileCheck,
  Loader2,
  Download,
  Edit3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetTrackingDetails } from "@/api/tracking/use-get-tracking-details";
import { ApplicationProgressSteps } from "@/components/tracking/application-progress";
import { applicationProgress } from "@/lib/application-progress";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import DescriptionText from "@/components/declaration/description-text";
import PermitActions from "@/components/tracking/permit-actions";
import UnpaidActions from "@/components/payment/unpaid-actions";
import useAutoConfirmPayment from "@/hooks/use-auto-confirm-payment";

const TrackingDetailsPage = () => {
  const { trackingReference } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useGetTrackingDetails(trackingReference);
  useAutoConfirmPayment(trackingReference, data?.paymentStatus === "UNPAID");

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="animate-spin text-blue-600" size={48} />
        <p className="text-slate-500">Fetching application details...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center">
        <AlertCircle size={48} className="text-red-500" />
        <h2 className="text-2xl font-bold">Application Not Found</h2>
        <p className="text-slate-500">
          We couldn't find any application with the reference{" "}
          {trackingReference}.
        </p>
        <Button onClick={() => navigate("/tracking")}>
          Back to My Applications
        </Button>
      </div>
    );
  }

  const {
    serviceName,
    trackingReference: ref,
    mdaName,
    status,
    submittedAt,
    lastUpdatedAt,
    actionRequired,
    actionType,
    actionMessage,
    paymentStatus,
    permitAvailable,
  } = data;
  const progress = applicationProgress(data);
  const isUnpaid = paymentStatus === "UNPAID";
  const unpaidMessage =
    "Pay the application fee so that your application can be reviewed.";
  const getNextStep = () => {
    if (data.permitStatus === "REVOKED")
      return `Your permit was revoked${data.permitStatusReason ? `: ${data.permitStatusReason}` : "."} It is no longer valid.`;
    if (data.permitStatus === "SUSPENDED")
      return `Your permit is suspended${data.permitStatusReason ? `: ${data.permitStatusReason}` : "."} It is not valid until it is reinstated.`;
    if (permitAvailable)
      return "Your application is approved. You can view, print or download your permit.";
    if (isUnpaid) return actionMessage || unpaidMessage;
    if (actionRequired)
      return actionMessage || "Your application requires further attention.";
    if (status === "REJECTED") return "Your application was rejected.";
    return "Your application is currently being processed. No further action is required from you at this time.";
  };
  const nextStep = getNextStep();

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8 p-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => navigate("/tracking")}
          className="gap-2 text-slate-600"
        >
          <ArrowLeft size={18} />
          Back to Applications
        </Button>
        <div className="flex items-center gap-2">
          <PaymentStatusBadge status={paymentStatus} />
          <Badge className="bg-blue-100 text-blue-700 border-blue-200 px-3 py-1">
            {status}
          </Badge>
        </div>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Description</CardTitle>
        </CardHeader>
        <CardContent>
          <DescriptionText value={data.description} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Summary Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="shadow-sm border-t-4 border-t-blue-600">
            <CardHeader>
              <CardTitle className="text-lg">Application Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400 uppercase">
                  Service
                </span>
                <p className="font-bold text-slate-900">{serviceName}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400 uppercase">
                  Reference
                </span>
                <p className="font-mono text-sm text-blue-600 font-bold">
                  {ref}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400 uppercase">
                  MDA
                </span>
                <p className="text-sm text-slate-700">{mdaName}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-slate-400 uppercase">
                    Submitted
                  </span>
                  <p className="text-xs text-slate-700">{submittedAt}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-medium text-slate-400 uppercase">
                    Last Update
                  </span>
                  <p className="text-xs text-slate-700">{lastUpdatedAt}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {(actionRequired || isUnpaid) && (
            <Card className="bg-red-50 border-red-200 shadow-md">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-red-600 font-bold">
                  <AlertCircle size={20} />
                  <span>Action Required</span>
                </div>
                <p className="text-sm text-red-700 leading-relaxed">
                  {actionMessage ||
                    (isUnpaid
                      ? unpaidMessage
                      : "Your application requires further attention.")}
                </p>
                {isUnpaid ? (
                  <UnpaidActions trackingReference={ref} layout="stack" />
                ) : (
                  <ActionButton type={actionType} />
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Timeline & Status */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileCheck size={20} className="text-blue-600" />
                Application Journey
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <ApplicationProgressSteps progress={progress} />
            </CardContent>
          </Card>

          <Card className="bg-blue-600 text-white shadow-lg overflow-hidden relative">
            <div className="absolute right-0 top-0 p-4 opacity-10">
              <CheckCircle2 size={120} />
            </div>
            <CardContent className="p-8 relative z-10 space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Current Status: {status}</h3>
                <p className="text-blue-100 text-lg">
                  <span className="font-bold text-white">
                    {progress.headline}
                  </span>
                </p>
              </div>
              <div className="bg-blue-700/50 p-4 rounded-xl border border-blue-400/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold uppercase text-blue-200">
                    Next Step
                  </span>
                </div>
                <p className="text-sm text-blue-50 leading-relaxed">
                  {nextStep}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2 pt-4 border-t border-blue-400/30">
                  <span className="mr-auto text-sm font-bold">Permit</span>
                  <PermitActions application={data} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const ActionButton = ({ type }: { type?: string | null }) => {
  const navigate = useNavigate();

  const actions: any = {
    UPLOAD_DOCUMENT: {
      label: "Upload Document",
      icon: <Download size={16} />,
      route: "/upload", // Simplified route
    },
    UPDATE_INFO: {
      label: "Update Information",
      icon: <Edit3 size={16} />,
      route: "/update-info", // Simplified route
    },
    RESUBMIT: {
      label: "Resubmit Application",
      icon: <FileCheck size={16} />,
      route: "/resubmit", // Simplified route
    },
  };

  const action = (type && actions[type]) || actions.UPDATE_INFO;

  return (
    <Button
      onClick={() => navigate(action.route)}
      className="w-full gap-2 bg-red-600 hover:bg-red-700 text-white"
    >
      {action.icon}
      {action.label}
    </Button>
  );
};

export default TrackingDetailsPage;
