import LandingHeader from "@/components/landing-header";
import { motion } from "framer-motion";
import herobg from "../../../public/hero.svg";
import phone from "../../../public/screen1.svg";
import path from "../../../public/path24.svg";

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
  return (
    <section className="overflow-hidden">
      <LandingHeader />
      <div className="grid grid-cols-1 md:grid-cols-2 sm:min-h-[650px]">
        {/* Brand Info */}
        <div className="flex flex-col justify-center py-24 md:py-0 relative z-20">
          <div className="container text-center md:text-left lg:max-w-[520px]">
            <motion.h1
              variants={FadeUp(0.6)}
              initial="initial"
              animate="animate"
              className="text-4xl md:text-5xl lg:text-6xl font-jarkartaBold"
            >
              Your <span className="text-flame">reliable </span>, fast and
              quality
            </motion.h1>
            <motion.h1
              variants={FadeUp(0.6)}
              initial="initial"
              animate="animate"
              className="text-4xl md:text-5xl lg:text-6xl flex items-center gap-2 font-jarkartaBold"
            >
              <span className="relative text-flame p-2">courier</span> service
              <motion.img
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 1, delay: 1, ease: "easeInOut" }}
                src={path}
                alt="box"
                className="absolute sm:w-56 w-36"
              />
            </motion.h1>
            <motion.p
              variants={FadeUp(0.8)}
              initial="initial"
              animate="animate"
              className="flex mt-5 lg:text-base justify-center md:justify-start font-jarkartaRegular"
            >
              Deliver your package quickly, cheaply and easily only here, we
              prioritize the safety of your package.
            </motion.p>
          </div>
        </div>
        {/* Hero Image */}
        <div className="relative md:-mr-52 hidden md:block">
          {/* Background Image */}
          <motion.img
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
            src={herobg}
            alt=""
            className="w-screen h-screen md:-mt-40"
          />
          {/* Phone Image */}

          <motion.img
            src={phone}
            alt="phone screen"
            className="absolute top-1/4 left-10 transform -translate-x-1/2 -translate-y-1/2 w-[60%] z-20"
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
  );
};

export default Hero;
