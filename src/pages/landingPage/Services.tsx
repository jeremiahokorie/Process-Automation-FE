import { Button } from "@/components/ui/button";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { motion } from "framer-motion";
import gre from "../../assets/gre.png";
import { Service } from "./Service";

const services = [
  {
    icon: <HiOutlineMenuAlt3 />,
    title: "Transparent Pricing",
    description:
      "Why you have to use our services, because you will get a very satisfying service and goods are guaranteed safe",
  },
  {
    icon: <HiOutlineMenuAlt3 />,
    title: "Safety for Package",
    description:
      "Why you have to use our services, because you will get a very satisfying service and goods are guaranteed safe",
  },
  {
    icon: <HiOutlineMenuAlt3 />,
    title: "Customer Service 24/7",
    description:
      "Why you have to use our services, because you will get a very satisfying service and goods are guaranteed safe",
  },
];

const Services = () => {
  return (
    <section className="">
      <div className="md:px-10 px-5 bg-[#FAE1BA80]">
        <div className="container py-16">
          <h3 className="text-center pt-0 md:text-2xl text-xl font-jarkartaBold">
            Why should you use our services?
          </h3>
          <div className="max-w-xl mx-auto">
            <p className="md:text-[14px] text-sm text-center font-light pt-3 font-jarkartaRegular">
              Why you have to use our services, because you will get a very
              satisfying service and goods are guaranteed safe
            </p>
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
              {/* <motion.img
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
                src={serveImage}
                alt=""
                className="absolute"
              /> */}
            </div>
            <div className="max-w-xl flex flex-col items-center justify-center">
              <div>
                <h3 className="pt-0 font-extrabold md:text-2xl md:leading-7 tracking-[-5%] text-xl leading-5">
                  Click and Ship Service at your door
                </h3>
                <div className="max-w-xl mx-auto">
                  <p className="md:text-base text-sm font-jarkartaLight font-light py-3">
                    Lorem Ipsum adalah contoh teks atau dummy dalam industri
                    percetakan dan penataan huruf atau typesetting. Lorem Ipsum
                    telah menjadi standar contoh teks sejak tahun 1500an, saat
                    seorang tukang cetak yang tidak dikenal mengambil sebuah
                    kumpulan teks dan mengacaknya untuk menjadi sebuah
                  </p>
                  <Button className="px-6 py-1 rounded-full text-white hover:bg-deepblue font-medium inline-flex items-center justify-center tracking-tight">
                    Learn more
                  </Button>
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
