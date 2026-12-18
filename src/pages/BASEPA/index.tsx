import { Button } from "@/components/ui/button";
import { Building2, FileText, Menu, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import useAccess from "@/hooks/use-access";
import BasepaCards from "./basepa-cards/BasepaCards";
import UserBasepaTable from "./basepa-cards/user-basepa-table";

const BASEPA = () => {
  const { can, canOpen } = useAccess();
  return (
    <>
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Building2 className="h-8 w-8 text-green-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">ASEPA</h1>
                  <p className="text-sm text-gray-500">
                    Abia State Environment Protection Agency
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center space-x-4">
              {canOpen("/BASEPA/apply-permit") && (
                <Link to="/BASEPA/apply-permit">
                  <Button
                    variant="outline"
                    className="flex items-center space-x-2 border-green-600 text-green-600 hover:bg-green-50"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Apply Permit</span>
                  </Button>
                </Link>
              )}
              {canOpen("/BASEPA/renew-permit") && (
                <Link to="/BASEPA/renew-permit">
                  <Button
                    variant="outline"
                    className="flex items-center space-x-2 border-blue-600 text-blue-600 hover:bg-blue-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Renew Permit</span>
                  </Button>
                </Link>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          {/* <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to the Ministry of Commerce Dashboard
          </h2> */}
          <p className="text-gray-600">
            Manage your permit registrations and renewals efficiently
          </p>
        </div>
        <BasepaCards />
        <div className="md:mt-4">{can("ENV_R") && <UserBasepaTable />}</div>
      </main>
    </>
  );
};

export default BASEPA;
