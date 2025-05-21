import { RefreshCw, UserPlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const RegisteredBusiness = () => {
  const [hoveredCard, setHoveredCard] = useState(null);

  const navigate = useNavigate();

  const handleRegistration = () => {
    navigate("/registered-business/registration");
  };

  const handleRenewal = () => {
    navigate("/registered-business/renewal");
  };
  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <h2 className="text-2xl font-bold mb-8 text-gray-800">
          Select an Option
        </h2>
        <div className="flex flex-col md:flex-row gap-6 px-4">
          {/* Registration Card */}
          <div
            className={`flex-1 cursor-pointer rounded-lg shadow-md transition-all duration-300 ${
              hoveredCard === "registration" ? "transform -translate-y-2" : ""
            }`}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={handleRegistration}
          >
            <div className="flex flex-col items-center p-8 rounded-lg border-2 border-teal-500 bg-white h-full">
              <div className="bg-teal-100 p-4 rounded-full mb-4">
                <UserPlus size={32} className="text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-teal-700 mb-2">
                Registration
              </h3>
              <p className="text-gray-600 text-center">
                Complete your initial registration process for state services
              </p>
              <button
                onClick={handleRegistration}
                className="mt-6 bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-6 rounded-md transition-colors cursor-pointer"
              >
                Start Registration
              </button>
            </div>
          </div>
          <div
            className={`flex-1 cursor-pointer rounded-lg shadow-md transition-all duration-300 ${
              hoveredCard === "renewal" ? "transform -translate-y-2" : ""
            }`}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={handleRenewal}
          >
            <div className="flex flex-col items-center p-8 rounded-lg border-2 border-blue-500 bg-white h-full">
              <div className="bg-blue-100 p-4 rounded-full mb-4">
                <RefreshCw size={32} className="text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-blue-700 mb-2">Renewal</h3>
              <p className="text-gray-600 text-center">
                Renew your existing registration or services
              </p>
              <button
                onClick={handleRenewal}
                className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors cursor-pointer"
              >
                Start Renewal
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RegisteredBusiness;
