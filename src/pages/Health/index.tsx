import { Button } from "@/components/ui/button";
import { Stethoscope, FileText, Menu, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import HealthCards from "./health-cards/HealthCards";
import UserHealthTable from "./health-cards/user-health-table";

const HealthPage = () => {
  return (
    <>
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Stethoscope className="h-8 w-8 text-red-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Ministry of Health</h1>
                  <p className="text-sm text-gray-500">
                    Health Services Portal
                  </p>
                </div>
              </div>
            </div>

            <nav className="hidden md:flex items-center space-x-4">
              <Link to="/services/health/register-facility">
                <Button
                  variant="outline"
                  className="flex items-center space-x-2 border-red-600 text-red-600 hover:bg-red-50"
                >
                  <FileText className="h-4 w-4" />
                  <span>Health Facility Registration</span>
                </Button>
              </Link>
              <Link to="/services/health/register-research">
                <Button
                  variant="outline"
                  className="flex items-center space-x-2 border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  <ClipboardList className="h-4 w-4" />
                  <span>Research Ethical Approval</span>
                </Button>
              </Link>
            </nav>

            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <p className="text-gray-600">
            Manage health facility registrations and ethical approvals efficiently
          </p>
        </div>
        <HealthCards />
        <div className="md:mt-4">
          <UserHealthTable />
        </div>
      </main>
    </>
  );
};

export default HealthPage;
