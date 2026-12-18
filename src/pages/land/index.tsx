import { Button } from "@/components/ui/button";
import { Building2, FileText, Menu, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import useAccess from "@/hooks/use-access";
import StatsAllocationCards from "./land-cards/StatsAllocationCards";
import LandAllocationTable from "./land-cards/land-allocations-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LandCustomaryTable from "./land-cards/land-customary-table";

const Land = () => {
  const { can, canOpen } = useAccess();
  return (
    <div>
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Building2 className="h-8 w-8 text-green-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    Ministry of Lands
                  </h1>
                  <p className="text-sm text-gray-500">
                    Statutory Allocation Portal
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center space-x-4">
              {/* <Link to="/apply-land/statutory-allocation"> */}
              {/* <Button
                  variant="outline"
                  className="flex items-center space-x-2 border-green-600 text-green-600 hover:bg-green-50"
                >
                  <FileText className="h-4 w-4" />
                  <span>Statutory Allocation</span>
                </Button> */}
              {/* </Link> */}
              {canOpen("/apply-land/certificate-of-occupancy") && (
                <Link to="/apply-land/certificate-of-occupancy">
                  <Button
                    variant="outline"
                    className="flex items-center space-x-2 border-green-600 text-green-600 hover:bg-green-50"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Certificate of Occupancy</span>
                  </Button>
                </Link>
              )}
              {canOpen("/apply-land/customary") && (
                <Link to="/apply-land/customary">
                  <Button
                    variant="outline"
                    className="flex items-center space-x-2 border-blue-600 text-blue-600 hover:bg-blue-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Customary Allocation</span>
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
        <div className="mb-8">
          {/* <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to the Ministry of Commerce Dashboard
          </h2> */}
          <p className="text-gray-600">
            Manage your business registrations and renewals efficiently
          </p>
        </div>
        <StatsAllocationCards />
        <div>
          {/* <Tabs defaultValue="account" className="w-full mt-4"> */}
          <Tabs defaultValue="password" className="w-full mt-4">
            <TabsList>
              {/* <TabsTrigger value="account">Statutory Table</TabsTrigger> */}
              <TabsTrigger value="password">Customary Table</TabsTrigger>
            </TabsList>
            <TabsContent value="account">
              <div className="md:mt-4">
                <LandAllocationTable />
              </div>
            </TabsContent>
            <TabsContent value="password">
              <div className="md:mt-4">
                {can("CUST_ALLOC_R") && <LandCustomaryTable />}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Land;
