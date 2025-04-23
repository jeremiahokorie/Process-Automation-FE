import LandingHeader from "@/components/landing-header";
import { motion } from "framer-motion";
import herobg from "../../../public/hero3.svg";
import phone from "../../../public/screen2.png";
import path from "../../../public/path24.svg";
import { useForm } from "react-hook-form";
import { Inputs, trackSchema } from "@/validations/track-shema";
import { yupResolver } from "@hookform/resolvers/yup";
import { TextField } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import client1 from "../../assets/11.png";
import client2 from "../../assets/22.png";
import client3 from "../../assets/33.png";
import { toast } from "sonner";

import { useState } from "react";
import { getTrackWaybillNumber } from "@/api/shipping/use-get-tracking";

export const FadeUp = (delay: any) => {
  return {
    initial: {
      opacity: 0,
      y: 50,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        duration: 0.5,
        delay: delay,
        ease: "easeInOut",
      },
    },
  };
};

const Hero = () => {
  const [loading, setLoading] = useState(false);
  const { control, watch } = useForm<Inputs>({
    resolver: yupResolver(trackSchema),
    defaultValues: {
      waybillNumber: "",
    },
  });

  const watchWayBill = watch("waybillNumber");

  const processForm = async () => {
    try {
      setLoading(true);
      const response = await getTrackWaybillNumber({
        waybillNumber: watchWayBill,
      });
      console.log({ response });
      if (response?.length > 0) {
        toast.success("Shipment Status", {
          description: response[0]?.statusDescription,
        });
      } else
        toast.error("Failed", {
          description: "Can't confirm status at the moment",
        });
      setLoading(false);
    } catch (error: any) {
      console.log({ error });
      toast.error("Failed", {
        description: "Can't confirm status at the moment",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <LandingHeader />
      <section id="home" className="overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:min-h-[650px]">
          {/* Brand Info */}
          <div className="flex flex-col lg:justify-center py-16 md:py-10 lg:py-0 relative z-20">
            <div className="container text-center md:text-left lg:max-w-[520px] lg:w-[520px] w-auto">
              <motion.h1
                variants={FadeUp(0.6)}
                initial="initial"
                animate="animate"
                className="text-4xl md:text-4xl lg:text-6xl font-jarkartaBold text-deepblue"
              >
                Your <span className="text-flame">reliable</span>, fast and
                quality
              </motion.h1>
              <motion.h1
                variants={FadeUp(0.6)}
                initial="initial"
                animate="animate"
                className="text-4xl md:text-4xl lg:text-6xl flex items-center gap-2 font-jarkartaBold text-deepblue"
              >
                <span className="relative text-flame p-2">courier</span> service
                <motion.img
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 1, delay: 1, ease: "easeInOut" }}
                  src={path}
                  alt="box"
                  className="absolute lg:w-56 w-36"
                />
              </motion.h1>
              <motion.p
                variants={FadeUp(0.8)}
                initial="initial"
                animate="animate"
                className="flex mt-7 lg:text-base justify-center md:justify-start font-jarkartaRegular"
              >
                Deliver your package quickly, cheaply and easily only here, we
                prioritize the safety of your package.
              </motion.p>
              <form>
                <div className="flex gap-3 items-center py-6">
                  <div>
                    <TextField
                      // label="From"
                      name="waybillNumber"
                      control={control}
                      // icon={<CiLocationOn size={24} />}
                      iconPosition="left"
                      placeholder="Waybill Number"
                      className="rounded-xl max-w-md"
                    />
                  </div>
                  <Button
                    className="px-6 py-1 rounded-xl text-white hover:bg-flame font-medium tracking-tight md:w-32 w-auto"
                    type="button"
                    label="Track Delivery"
                    onClick={processForm}
                    isLoading={loading}
                  />
                  {/* <Button
                    isLoading={loading}
                    type="submit"
                    onClick={handleSubmit(processForm)}
                    className=" px-6 py-1 rounded-xl text-white hover:bg-flame font-medium tracking-tight md:w-32 w-auto"
                  >
                    Check
                  </Button> */}
                </div>
              </form>
              <div className="flex gap-2 w-full px-4">
                <div>
                  <h3 className="font-jarkartaBold font-extrabold text-4xl text-deepblue">
                    2000+
                  </h3>
                  <span className="font-light">People trust us</span>
                </div>
                <div className="inline-flex relative">
                  <img
                    src={client1}
                    alt="client"
                    className="h-[46px] border-2 shadow-sm border-white rounded-full"
                  />
                  <img
                    src={client2}
                    alt="client2"
                    className="absolute left-8 h-[46px] border-2 shadow-sm border-white rounded-full"
                  />
                  <img
                    src={client3}
                    alt="client3"
                    className="absolute left-16 h-[46px] border-2 shadow-sm border-white rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>
          {/* Hero Image */}
          <div className="relative hidden md:block">
            {/* Background Image */}
            <div className="">
              <motion.img
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
                src={herobg}
                alt=""
                className="md:-mt-40 ml-auto"
              />
            </div>

            {/* Phone Image */}

            <motion.img
              src={phone}
              alt="phone screen"
              className="absolute top-1/4 left-0 transform -translate-x-1/2 -translate-y-1/2 w-[80%] z-20"
              animate={{
                translateY: [-30, 30],
              }}
              transition={{
                repeat: Infinity,
                repeatType: "mirror",
                duration: 3,
                ease: "easeInOut",
              }}
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
