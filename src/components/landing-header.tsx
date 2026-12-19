import { useState } from "react";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { FaTimes } from "react-icons/fa";
import { Button } from "./ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import useBranding from "@/hooks/use-branding";

const LandingHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { logoUrl } = useBranding();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 backdrop-blur-lg z-30">
      <div className="lg:mt-10 md:mt-4 mt-10">
        <div className="container border rounded-3xl py-4 px-14 bg-gray-50">
          <div className="flex items-center justify-between">
            <img
              src={logoUrl}
              alt="logo"
              className="h-16 w-24 object-contain"
            />

            {/* Mobile Menu Icon */}
            <div
              onClick={toggleMenu}
              className="cursor-pointer pr-4 z-10 text-gray-500 lg:hidden"
            >
              {isMenuOpen ? (
                <FaTimes className="text-white" size={30} />
              ) : (
                <HiOutlineMenuAlt3 size={30} />
              )}
            </div>

            {/* Navigation Links for Desktop */}
            <nav className="hidden lg:flex md:hidden gap-6 text-deepblue items-center font-jarkartaMedium font-bold">
              <a onClick={closeMenu} href="#home" className="hover:text-flame">
                About us
              </a>
              <a href="#services" className="hover:text-flame">
                Services
              </a>
              {/* <a href="#how">How</a> */}
              <a href="#solutions" className="hover:text-flame">
                Solutions
              </a>
              {/* <a href="#testimonial">Testimonials</a> */}
              <Link to="/contact" className="hover:text-flame">
                Contact us
              </Link>
              <section className="cursor-pointer">
                <HoverCard>
                  <HoverCardTrigger className="px-6 py-2 bg-flame rounded-full text-white hover:bg-deepblue font-medium inline-flex items-center justify-center tracking-tight">
                    Ship Now
                  </HoverCardTrigger>
                  <HoverCardContent>
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="hover:bg-deepblue hover:text-white px-4 py-1 rounded-md">
                        <Link to="/nation-delivery">Nation Wide Delivery</Link>
                      </div>
                      <div className="hover:bg-deepblue hover:text-white px-4 py-1 rounded-md">
                        <Link to="/same-day-delivery">Same Day Delivery</Link>
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              </section>
              <Button
                icon={<Mail size={24} />}
                iconPosition="start"
                onClick={() => navigate("/login")}
                className="px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium inline-flex items-center justify-center tracking-tight"
              >
                Merchants Login
              </Button>
              {/* <Button
                // icon={<HiOutlineMenuAlt3 size={30}/>}
                label="Signup"
                onClick={() => navigate("/register")}
                className="px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium inline-flex items-center justify-center tracking-tight"
              /> */}
            </nav>

            {/* Mobile Navigation Menu */}
            {isMenuOpen && (
              <ul className="flex flex-col justify-center items-center absolute -top-3 left-0 w-full h-screen bg-gradient-to-b from-[#FF4403] to-[#1E324A] text-white">
                <div className="flex flex-col gap-6 items-center uppercase">
                  <a onClick={closeMenu} href="#home">
                    About us
                  </a>
                  <a onClick={closeMenu} href="#services">
                    Services
                  </a>
                  {/* <a onClick={closeMenu} href="#how">
                    How
                  </a> */}
                  <a onClick={closeMenu} href="#solutions">
                    Solutions
                  </a>
                  {/* <a onClick={closeMenu} href="#testimonial">
                    Testimonials
                  </a> */}
                  <a onClick={closeMenu} href="#contact">
                    Contact us
                  </a>
                  <Link to="/nation-delivery">Nation Wide Delivery</Link>
                  <Link to="/same-day-delivery">Same Day Delivery</Link>
                </div>

                <div className="flex gap-4 pt-10">
                  <Button
                    icon={<Mail size={24} />}
                    iconPosition="start"
                    onClick={() => navigate("/login")}
                    className=" px-6 py-1 rounded-full text-black bg-white hover:bg-flame font-medium inline-flex items-center justify-center tracking-tight"
                  >
                    Login
                  </Button>
                  {/* <Button
                    onClick={() => navigate("/register")}
                    className=" px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium inline-flex items-center justify-center tracking-tight"
                  >
                    Signup
                  </Button> */}
                </div>
              </ul>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
