import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer id="contact" className="bg-deepblue py-10">
      <div className="container text-white">
        <div className="flex flex-col sm:flex-row items-center sm:justify-between">
          <h3 className="font-jarkartaBold text-3xl py-5 max-w-sm">
            Let’s help make your delivery faster 💪
          </h3>
          <Button className="inline-flex items-center justify-center px-6 py-1 rounded-full hover:bg-flame font-medium tracking-tight text-white">
            Contact Us
          </Button>
        </div>
        <div className="border-t-2 mt-6"></div>
        <div className="flex flex-col sm:flex-row sm:justify-between">
          <div className="py-4 max-w-md">
            <h3 className="text-base font-jarkartaBold font-bold py-4">
              About Click and Ship
            </h3>
            <p className="text-sm font-jarkartaLight font-light">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam
              dictum aliquet accumsan porta lectus ridiculus in mattis. Netus
              sodales in volutpat ullamcorper amet adipiscing fermentum.
            </p>
          </div>
          <div className="flex justify-between lg:flex-row lg:gap-32 md:gap-20 py-6">
            <div>
              <h3 className="text-base font-jarkartaBold font-bold py-3">
                Company
              </h3>
              <p className="font-jarkartaRegular text-sm font-light">About</p>
              <Link to="/nation-delivery">
                <p className="font-jarkartaRegular text-sm font-light">
                  NationWide Delivery
                </p>
              </Link>
              <Link to="/same-day-delivery">
                <p className="font-jarkartaRegular text-sm font-light">
                  Same Day Delivery
                </p>
              </Link>
            </div>
            <div>
              <h3 className="text-base font-jarkartaBold font-bold py-3">
                Help
              </h3>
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
    </footer>
  );
};

export default Footer;
