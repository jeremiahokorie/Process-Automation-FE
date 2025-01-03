import logo from "../../public/logo.jpeg";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { useState } from "react"; // Import useState
import { HiX } from "react-icons/hi"; // Import close (X) icon

const LandingHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Add state to manage menu visibility
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen); // Toggle menu visibility
  };

  const closeMenu = () => {
    setIsMenuOpen(false); // Close the menu
  };

  return (
    <header className="sticky top-0 backdrop-blur-lg z-30">
      <div className="lg:mt-10 md:mt-4 mt-10">
        <div className="container border rounded-3xl py-4 px-14 bg-gray-100">
          <div className="flex items-center justify-between">
            <img src={logo} alt="logo" className="h-16 w-16 rounded" />

            {/* Mobile Menu Icon */}
            <HiOutlineMenuAlt3
              className="h-5 w-5 md:hidden cursor-pointer"
              onClick={toggleMenu} // Toggle the menu when clicked
            />

            {/* Navigation Links for Desktop */}
            <nav className="hidden md:flex gap-6 text-black/60 items-center font-jarkartaRegular">
              <a href="#about">About us</a>
              <a href="#services">Services</a>
              <a href="#solutions">Solutions</a>
              <a href="#contact">Contact us</a>
              <Button
                icon={<Mail size={24} />}
                iconPosition="start"
                onClick={() => navigate("/login")}
                className=" px-6 py-1 rounded-full text-black bg-white hover:bg-flame font-medium inline-flex items-center justify-center tracking-tight"
              >
                Login
              </Button>
              <Button
                onClick={() => navigate("/register")}
                className=" px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium inline-flex items-center justify-center tracking-tight"
              >
                Signup
              </Button>
            </nav>

            {/* Mobile Navigation Menu */}
            <div
              className={`md:hidden absolute mt-20 left-0 w-full bg-gray-200 rounded-b-xl transform transition-transform z-20 ${
                isMenuOpen ? "translate-y-0" : "-translate-y-full"
              }`}
            >
              {/* Close Button */}
              <button
                className="absolute top-4 right-4 text-2xl text-black"
                onClick={closeMenu} // Close the menu
              >
                <HiX />
              </button>

              {/* Mobile Navigation Links */}
              <nav className="flex flex-col gap-4 text-black/60 items-center py-4">
                <a href="#about">About us</a>
                <a href="#services">Services</a>
                <a href="#solutions">Solutions</a>
                <a href="#contact">Contact us</a>
                <Button
                  icon={<Mail size={24} />}
                  iconPosition="start"
                  onClick={() => navigate("/login")}
                  className=" px-6 py-1 rounded-full text-black bg-white hover:bg-flame font-medium inline-flex items-center justify-center tracking-tight"
                >
                  Login
                </Button>
                <Button
                  onClick={() => navigate("/register")}
                  className=" px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium inline-flex items-center justify-center tracking-tight"
                >
                  Signup
                </Button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
