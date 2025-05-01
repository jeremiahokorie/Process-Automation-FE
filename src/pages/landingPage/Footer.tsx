import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import logo from "../../../public/logo.jpeg";

const Footer = () => {
  return (
    <footer id="contact" className="bg-deepblue py-10">
      <div className="container text-white">
        <div className="flex flex-col sm:flex-row items-center sm:justify-between">
          <h3 className="font-jarkartaBold text-3xl py-5 max-w-sm">
            Let’s help make your delivery faster 💪
          </h3>
          <Link to="/contact">
            <Button className="inline-flex items-center justify-center px-6 py-1 rounded-full hover:bg-flame font-medium tracking-tight text-white">
              Contact Us
            </Button>
          </Link>
        </div>
        <div className="border-t-2 mt-6"></div>
        <div className="flex flex-col sm:flex-row sm:justify-between">
          <div className="py-4 max-w-md">
            <div className="flex gap-5 items-center pb-3">
              <img src={logo} alt="logo" className="h-10 w-16 rounded-sm" />
              <h3 className="text-base font-jarkartaBold font-bold py-4">
                About GoWheel
              </h3>
            </div>
            <p className="text-sm font-jarkartaLight font-light text-justify">
              GoWheel is a reliable and efficient courier service platform
              designed to simplify deliveries for businesses and individuals.
              With seamless booking, real-time tracking, and secure handling, we
              ensure fast, safe, and hassle-free transportation of packages.
              Whether it's same-day delivery or scheduled shipments, GoWheel is
              your trusted courier partner.
            </p>
          </div>
          <div className="flex justify-between lg:flex-row lg:gap-32 md:gap-20 py-6">
            <div>
              <h3 className="text-base font-jarkartaBold font-bold py-3">
                Ship Now
              </h3>

              <div className="flex flex-col gap-2">
                <div className="hover:text-flame">
                  <Link to="/nation-delivery">
                    <p className="font-jarkartaRegular text-sm font-light">
                      Nationwide Delivery
                    </p>
                  </Link>
                </div>
                <div className="hover:text-flame">
                  <Link to="/same-day-delivery">
                    <p className="font-jarkartaRegular text-sm font-light">
                      Same Day Delivery
                    </p>
                  </Link>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-base font-jarkartaBold font-bold py-3">
                Help
              </h3>
              <div className="flex flex-col gap-2">
                <p className="font-jarkartaRegular text-sm font-light">
                  Customer Support
                </p>
                <p className="font-jarkartaRegular text-sm font-light">
                  Delivery Details
                </p>
                <p className="font-jarkartaRegular text-sm font-light">
                  Terms & Conditions
                </p>
                <p className="font-jarkartaRegular text-sm font-light">
                  Privacy Policy
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
