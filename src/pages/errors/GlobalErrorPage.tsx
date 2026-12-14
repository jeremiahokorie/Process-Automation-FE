import React from "react";
import { useRouteError, useNavigate, isRouteErrorResponse } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCcw, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const GlobalErrorPage = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  // Determine error message and status
  let errorMessage = "An unexpected error occurred. Please try again later.";
  let errorTitle = "Something went wrong";
  let status = 500;

  if (isRouteErrorResponse(error)) {
    status = error.status;
    if (status === 404) {
      errorTitle = "Page Not Found";
      errorMessage = "The page you are looking for doesn't exist or has been moved.";
    } else if (status === 401) {
      errorTitle = "Unauthorized";
      errorMessage = "You do not have permission to access this page.";
    } else if (status === 403) {
      errorTitle = "Forbidden";
      errorMessage = "Access to this resource is forbidden.";
    } else {
      errorMessage = error.data?.message || errorMessage;
    }
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="p-6 bg-red-100 rounded-full text-red-600 animate-bounce">
            <AlertCircle size={64} />
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            {errorTitle}
          </h1>
          <p className="text-lg text-slate-600 max-w-md mx-auto leading-relaxed">
            {errorMessage}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto gap-2"
          >
            <RefreshCcw size={18} />
            Refresh Page
          </Button>
          <Button
            onClick={() => navigate("/")}
            className="w-full sm:w-auto gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Home size={18} />
            Go Back Home
          </Button>
        </div>

        {import.meta.env.MODE === "development" && (
          <div className="mt-12 text-left">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Developer Debug Info
            </h3>
            <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap">
                {JSON.stringify(error, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalErrorPage;
