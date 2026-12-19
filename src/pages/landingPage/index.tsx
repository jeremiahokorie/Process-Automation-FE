import { useState } from "react";
import { LogIn, UserPlus, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useBranding from "@/hooks/use-branding";
import { cssUrl } from "@/lib/branding";

export default function LandingPage() {
  const navigate = useNavigate();
  const [hoveredButton, setHoveredButton] = useState(null);

  const { appName, tagline, logoUrl } = useBranding();

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-gradient-to-br">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 z-0"></div>

      {/* State seal/logo watermark */}
      <div className="absolute opacity-5 w-full h-full flex items-center justify-center pointer-events-none z-0">
        <div
          className="w-3/4 h-3/4 bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: cssUrl(logoUrl) }}
        ></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col h-screen">
        {/* Header with logo */}
        <header className="pt-8 px-12 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div
              className="h-16 w-16 bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: cssUrl(logoUrl) }}
            ></div>
            <div>
              <h2 className="text-lg font-semibold text-green-800">
                {appName}
              </h2>
              <p className="text-sm text-green-600">
                Official Government Portal
              </p>
            </div>
          </div>

          {/* Quick links */}
          {/* <div className="hidden md:flex space-x-6 text-sm">
            <a
              href="#"
              className="text-green-700 hover:text-green-900 transition"
            >
              About
            </a>
            <a
              href="#"
              className="text-green-700 hover:text-green-900 transition"
            >
              Services
            </a>
            <a
              href="#"
              className="text-green-700 hover:text-green-900 transition"
            >
              Contact
            </a>
            <a
              href="#"
              className="text-green-700 hover:text-green-900 transition"
            >
              Help
            </a>
          </div> */}
        </header>

        {/* Main content area */}
        <main className="flex-1 flex items-center">
          <div className="w-full flex flex-col md:flex-row">
            {/* Left side - welcome message */}
            <div className="w-full md:w-1/2 p-12 flex flex-col justify-center">
              <h1 className="text-4xl md:text-5xl font-bold text-green-900 mb-4">
                Welcome to {appName} {tagline}
              </h1>
              <p className="text-xl text-green-700 mb-8 max-w-lg">
                Streamlining government services for citizens and businesses
                with modern digital solutions.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <button
                  className={`flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg transition duration-200 ${
                    hoveredButton === "login"
                      ? "bg-green-700 shadow-lg"
                      : "hover:bg-green-700"
                  }`}
                  onClick={() => navigate("/login")}
                  //   onMouseEnter={() => setHoveredButton("login")}
                  onMouseLeave={() => setHoveredButton(null)}
                >
                  <LogIn className="mr-2 h-5 w-5" />
                  Login
                  <ChevronRight className="ml-2 h-4 w-4" />
                </button>
                {/* <button
                  className={`flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg transition duration-200 ${
                    hoveredButton === "login"
                      ? "bg-green-700 shadow-lg"
                      : "hover:bg-green-700"
                  }`}
                  onClick={() => navigate("login-with-absin")}
                  //   onMouseEnter={() => setHoveredButton("login")}
                  onMouseLeave={() => setHoveredButton(null)}
                >
                  <LogIn className="mr-2 h-5 w-5" />
                  Login with ABSIN
                  <ChevronRight className="ml-2 h-4 w-4" />
                </button> */}

                <button
                  className={`flex items-center justify-center px-6 py-3 bg-white border border-blue-600 text-blue-600 rounded-lg transition duration-200 ${
                    hoveredButton === "register"
                      ? "bg-blue-50 shadow-lg"
                      : "hover:bg-blue-50"
                  }`}
                  onClick={() => navigate("/register")}
                  //   onMouseEnter={() => setHoveredButton("register")}
                  onMouseLeave={() => setHoveredButton(null)}
                >
                  <UserPlus className="mr-2 h-5 w-5" />
                  Register
                  <ChevronRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right side - illustration */}
            <div className="hidden md:block md:w-1/2 p-12">
              <div className="h-full w-full flex items-center justify-center">
                <div className="relative w-full max-w-md">
                  {/* Main illustration */}
                  <div
                    className="w-full h-64 bg-contain bg-center bg-no-repeat"
                    style={{
                      backgroundImage: "url('/illustration.avif')",
                    }}
                  ></div>

                  {/* Floating elements */}
                  <div className="absolute top-0 right-0 p-4 bg-white rounded-lg shadow-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span className="text-sm font-medium">
                        Services Online
                      </span>
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 p-4 bg-green-700 text-white rounded-lg shadow-lg">
                    <div className="text-sm">
                      <div className="font-semibold">Quick Access</div>
                      <div className="text-xs opacity-80">
                        Digital Forms • Licenses • Permits
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="p-4 text-center text-sm text-green-700">
          <p>
            © {new Date().getFullYear()} {appName} • All Rights Reserved
          </p>
        </footer>
      </div>
    </div>
  );
}

// CSS to be added in global style
const styleTag = document.createElement("style");
styleTag.textContent = `
  .bg-grid-pattern {
    background-image: 
      linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px);
    background-size: 20px 20px;
  }
`;
document.head.appendChild(styleTag);
