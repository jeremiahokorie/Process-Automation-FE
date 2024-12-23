import logo from "../../public/logo.jpeg";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";

const LandingHeader = () => {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 backdrop-blur-sm z-10">
      <div className="mt-10">
        <div className="container border rounded-3xl py-4 px-14 bg-gray-100">
          <div className="flex items-center justify-between">
            <img src={logo} alt="logo" className="h-16 w-16 rounded" />
            <HiOutlineMenuAlt3 className="h-5 w-5 md:hidden" />
            <nav className="hidden md:flex gap-6 text-black/60 items-center">
              <a href="#">About us</a>
              <a href="#">Services</a>
              <a href="#">Solutions</a>
              <a href="#">Contact us</a>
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
    </header>
  );
};

export default LandingHeader;
