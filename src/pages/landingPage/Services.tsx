import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import gre from "../../assets/group.png";
import { Service } from "./Service";
import { FaHandHoldingUsd } from "react-icons/fa";
import { ShieldCheck } from "lucide-react";
import { BiSupport } from "react-icons/bi";
import { Link } from "react-router-dom";

const services = [
  {
    icon: <FaHandHoldingUsd className="size-7" />,
    title: "Transparent Pricing",
    description:
      "No hidden fees or surprises; you get clear, upfront pricing for every delivery.",
  },
  {
    icon: <ShieldCheck className="size-7" />,
    title: "Safety for Packages",
    description:
      "We handle every package with care, ensuring secure and timely deliveries",
  },
  {
    // icon: <Headphones className="size-7" />,
    icon: <BiSupport className="size-7" />,
    title: "24/7 Customer Service",
    description:
      "Our dedicated support team is always available to assist you anytime, anywhere.",
  },
];

const Services = () => {
  return (
    <section id="services" className="overflow-hidden">
      <div className="md:px-10 px-5 bg-[#FAE1BA80]">
        <div className="container py-16">
          <div className="flex flex-col items-center">
            <div className="w-[390px] px-14 md:px-0">
              <h3 className="text-center pt-0 md:text-4xl text-xl font-jarkartaBold text-deepblue">
                Why should you use our services?
              </h3>
            </div>
            <div className="max-w-xl mx-auto md:w-[500px]">
              <p className="md:text-[14px] text-sm text-center font-light pt-3 font-jarkartaRegular">
                With GoWheel, you are guaranteed a prioritize efficiency,
                security, and customer satisfaction to ensure a seamless
                delivery experience
              </p>
            </div>
          </div>

          <div className="mt-16 flex flex-col sm:flex-row gap-4">
            {services.map(({ title, description, icon }) => (
              <Service
                title={title}
                description={description}
                icon={icon}
                key={title}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="md:px-10 px-5">
        <div className="container py-10">
          <div className="mt-16 flex flex-col justify-around sm:flex-row gap-10">
            <div>
              <motion.img
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
                src={gre}
                alt=""
                className=""
              />
            </div>
            <div className="max-w-xl flex flex-col items-center justify-center">
              <div className="lg:w-[478px]">
                <h3 className="pt-0 font-extrabold lg:text-4xl md:text-2xl lg:leading-10 text-xl leading-5 text-deepblue">
                  Delivery Service at your door
                </h3>
                <div className="max-w-xl mx-auto">
                  <p className="md:text-base text-sm font-jarkartaLight font-light lg:py-7 py-4">
                    We’re excited to bring convenience right to your doorstep
                    with our ever progressive solution. Whether it’s a package,
                    document, or gift, we make last-mile delivery effortless for
                    you..
                  </p>
                  <div className="flex gap-4">
                    <Link to="/nation-delivery">
                      <Button className="inline-flex items-center justify-center px-6 py-1 rounded-full hover:bg-flame font-medium tracking-tight text-white">
                        Nationwide Delivery
                      </Button>
                    </Link>
                    <Link to="/same-day-delivery">
                      <Button className="inline-flex items-center justify-center px-6 py-1 rounded-full hover:bg-flame font-medium tracking-tight text-white">
                        Same Day Delivery
                      </Button>
                    </Link>
                  </div>

                  {/* <Button className="px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium inline-flex items-center justify-center tracking-tight">
                    Learn more
                  </Button> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;
