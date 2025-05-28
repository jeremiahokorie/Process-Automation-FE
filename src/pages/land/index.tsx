import { UserPlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Land = () => {
  const [hoveredCard, setHoveredCard] = useState(null);

  const navigate = useNavigate();

  const handleCof0 = () => {
    navigate("/apply-land/c-of-0");
  };

  const handleGrandRent = () => {
    navigate("/apply-land/grand-rent");
  };

  const handleStatutory = () => {
    navigate("/apply-land/statutory-allocation");
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <h2 className="text-2xl font-bold mb-8 text-gray-800">
        Select an Option
      </h2>
      <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-6 px-4">
        {/* Registration Card */}
        <div
          className={`flex-1 cursor-pointer rounded-lg shadow-md transition-all duration-300 
            ${hoveredCard === "statutory" ? "transform -translate-y-2" : ""}
           `}
          onMouseLeave={() => setHoveredCard(null)}
          onClick={handleStatutory}
        >
          <div className="flex flex-col items-center p-8 rounded-lg border-2 border-teal-500 bg-white h-full">
            <div className="bg-teal-100 p-4 rounded-full mb-4">
              <UserPlus size={32} className="text-teal-600" />
            </div>
            <h3 className="text-xl font-bold text-teal-700 mb-2">
              Statutory Allocation{" "}
            </h3>
            <p className="text-gray-600 text-center">
              Claim your Statutory Allocation to access government-designated
              funds for your local jurisdiction in Bauchi State.
            </p>
            <button
              onClick={handleStatutory}
              className="mt-6 bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-6 rounded-md transition-colors cursor-pointer"
            >
              Statutory Allocation Application
            </button>
          </div>
        </div>
        <div
          className={`flex-1 cursor-pointer rounded-lg shadow-md transition-all duration-300 
            ${hoveredCard === "grand" ? "transform -translate-y-2" : ""}
           `}
          onMouseLeave={() => setHoveredCard(null)}
          onClick={handleGrandRent}
        >
          <div className="flex flex-col items-center p-8 rounded-lg border-2 border-blue-500 bg-white h-full">
            <div className="bg-teal-100 p-4 rounded-full mb-4">
              <UserPlus size={32} className="text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-blue-700 mb-2">
              Ground Rent
            </h3>
            <p className="text-gray-600 text-center">
              Pay your annual Grand Rent to maintain legal occupation of
              state-owned property in Bauchi State
            </p>
            <button
              onClick={handleGrandRent}
              className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors cursor-pointer"
            >
              Ground Rent Application
            </button>
          </div>
        </div>
        <div
          className={`flex-1 cursor-pointer rounded-lg shadow-md transition-all duration-300 
            ${hoveredCard === "occupancy" ? "transform -translate-y-2" : ""}
           `}
          onMouseLeave={() => setHoveredCard(null)}
          onClick={handleCof0}
        >
          <div className="flex flex-col items-center p-8 rounded-lg border-2 border-teal-500 bg-white h-full">
            <div className="bg-teal-100 p-4 rounded-full mb-4">
              <UserPlus size={32} className="text-teal-600" />
            </div>
            <h3 className="text-xl font-bold text-teal-700 mb-2">
              Certificate of Occupancy (C of O)
            </h3>
            <p className="text-gray-600 text-center">
              Obtain your Certificate of Occupancy to establish legal right to
              occupy and develop land in Bauchi State
            </p>
            <button
              onClick={handleCof0}
              className="mt-6 bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-6 rounded-md transition-colors cursor-pointer"
            >
              (C of 0) Application
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Land;
