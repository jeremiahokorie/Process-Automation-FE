import { Button } from "@/components/ui/button";
import { GraduationCap, FileText, Menu, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import EducationCards from "./education-cards/EducationCards";
import UserEducationTable from "./education-cards/user-education-table";

const EducationPage = () => {
  return (
    <>
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <GraduationCap className="h-8 w-8 text-blue-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Ministry of Education</h1>
                  <p className="text-sm text-gray-500">
                    Education Services Portal
                  </p>
                </div>
              </div>
            </div>

            <nav className="hidden md:flex items-center space-x-4">
              <Link to="/services/education/register-school">
                <Button
                  variant="outline"
                  className="flex items-center space-x-2 border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  <FileText className="h-4 w-4" />
                  <span>School Registration</span>
                </Button>
              </Link>
              <Link to="/services/education/register-lesson-centre">
                <Button
                  variant="outline"
                  className="flex items-center space-x-2 border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  <ClipboardList className="h-4 w-4" />
                  <span>Lesson Center Registration</span>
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
            Manage school and lesson center registrations efficiently
          </p>
        </div>
        <EducationCards />
        <div className="md:mt-4">
          <UserEducationTable />
        </div>
      </main>
    </>
  );
};

export default EducationPage;
