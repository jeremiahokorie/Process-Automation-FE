import { useEffect, useRef, useState } from "react";
import { IoCall } from "react-icons/io5";
import { IoMdMail } from "react-icons/io";
import AOS from "aos";
import "aos/dist/aos.css";
import { FaXTwitter } from "react-icons/fa6";
import {
  FaInstagramSquare,
  FaFacebookSquare,
  FaWhatsappSquare,
} from "react-icons/fa";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import TextField from "@/components/ui/forms/floating-input";
import Footer from "../landingPage/Footer";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { TextArea } from "@/components/ui/forms";
import { toast } from "sonner";
import emailjs from "@emailjs/browser";

const ContactUs = () => {
  const phoneNumber = "+2349062541234";
  const whatsappLink = `https://wa.me/${phoneNumber}`;
  const form = useRef<any>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { handleSubmit, control, reset } = useForm({
    mode: "all",
    defaultValues: {
      phone: "",
      message: "",
      address: "",
      name: "",
    },
  });

  const handleGoBack = () => {
    navigate(-1);
  };

  const onSubmit = async () => {
    setIsLoading(true);
    emailjs
      .sendForm(
        "service_qmj8twx",
        "template_4o6o5ki",
        form.current as any,
        "TFzu2V_nXlY98a8NX",
      )
      .then(
        (result) => {
          if (result.status === 200) {
            toast.success("Successful", {
              description:
                "Thank you for contacting us, we'll reach out shortly",
            });
            reset();
            setIsLoading(false);
          }
        },
        (error) => {
          console.log(error.text);
          toast.error("Error", { description: "Please try again later" });
          setIsLoading(false);
        },
      );
  };

  useEffect(() => {
    AOS.init({
      duration: 1500,
      offset: 0,
      anchorPlacement: "top-bottom",
    });
  }, []);
  return (
    <div>
      <nav className="relative z-10 flex items-center justify-between px-5 py-4">
        <Button
          onClick={handleGoBack}
          variant={"link"}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="size-5" />
          <span>Back</span>
        </Button>
      </nav>
      <div
        className="flex w-full min-h-screen justify-center items-center"
        id="footer"
      >
        <div className="flex flex-col md:flex-row md:space-x-6 md:space-y-0 space-y-6 bg-orange-600 w-full max-w-4xl p-8 sm:p-12 rounded-xl shadow-lg overflow-hidden">
          <div
            data-aos="fade-right"
            className="flex flex-col space-y-8 justify-between md:w-1/2"
          >
            <div className="md:text-left text-center">
              <h1 className="font-bold text-4xl font-switzer tracking-wide text-white">
                Contact Us
              </h1>
              <p className="pt-2 text-white text-sm">
                With GoWheel, you are guaranteed a prioritize efficiency,
                security, and customer satisfaction to ensure a seamless
                delivery experience
              </p>
            </div>
            <div className="flex flex-col space-y-6 items-center md:items-start">
              <div className="inline-flex items-center space-x-2 text-white">
                <IoCall className="text-xl " />
                <span>01-2715674</span>
              </div>
              <div className="inline-flex items-center space-x-2 text-white">
                <IoMdMail className="text-xl " />
                <span>e-tailing@redstarplc.com</span>
              </div>
              {/* <div className="inline-flex items-center space-x-2 text-white">
                <FaLocationDot className="text-xl " />
                <span>Address here</span>
              </div> */}
            </div>
            <div className="flex items-center justify-center md:items-start md:justify-start">
              <div className="flex space-x-4 text-lg text-white">
                <Link
                  to="https://web.facebook.com/redstarplc/?_rdc=1&_rdr#"
                  target="_blank"
                  // className=" text-[#EE3F36] rounded-full lg:text-[21px] md:text-[16px] text-[21px]"
                >
                  <FaFacebookSquare className="text-white w-10 h-6" />
                </Link>
                <Link
                  to="https://www.instagram.com/redstarplc/arplc/"
                  target="_blank"
                  // className=" text-[#EE3F36] rounded-full lg:text-[21px] md:text-[16px] text-[21px]"
                >
                  <FaInstagramSquare className="text-white w-10 h-6" />
                </Link>
                <Link
                  to="https://x.com/redstarplc"
                  target="_blank"
                  // className=" text-[#EE3F36] rounded-full lg:text-[21px] md:text-[16px] text-[21px]"
                >
                  <FaXTwitter className="text-white w-10 h-6" />
                </Link>
                <Link
                  to={whatsappLink}
                  // className="text-green-500 rounded-full lg:text-[21px] md:text-[16px] text-[21px]"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaWhatsappSquare className="text-white w-10 h-6" />
                </Link>
              </div>
            </div>
          </div>
          <div className="relative" data-aos="fade-left">
            <div
              data-aos="slide-up"
              className="absolute z-0 w-40 h-40 rounded-full bg-orange-400 -right-28 -top-28"
            ></div>
            <div
              data-aos="fade-down"
              className="absolute z-0 w-40 h-40 rounded-full bg-orange-400 -left-28 -bottom-16"
            ></div>
            <div className="relative z-10 bg-white rounded-xl shadow-lg p-8 text-gray-600 md:w-96">
              <form
                ref={form}
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col space-y-4"
              >
                <div className="grid w-full max-w-sm items-center gap-4">
                  <TextField
                    control={control}
                    label="Name"
                    name="name"
                    placeholder="Name"
                    rules={{
                      required: {
                        value: true,
                        message: "Name is required",
                      },
                      // pattern: VALIDATE_EMAIL,
                    }}
                    className="rounded-lg"
                  />
                  <TextField
                    control={control}
                    name="phone"
                    label="Phone Number"
                    placeholder="Phone Number"
                    type="number"
                    rules={{
                      required: {
                        value: true,
                        message: "Phone Number is required",
                      },
                      // pattern: VALIDATE_EMAIL,
                    }}
                    className="rounded-lg"
                  />
                  <TextField
                    control={control}
                    name="email"
                    label="Email"
                    placeholder="Email"
                    rules={{
                      required: {
                        value: true,
                        message: "Email is required",
                      },
                      pattern: {
                        value: /.{2,}@[a-zA-Z_]+?\.[a-zA-Z]{2,4}$/i,
                        message: "Please enter a valid email address",
                      },
                    }}
                    className="rounded-lg"
                  />
                  <div>
                    <TextArea
                      label="Message"
                      name="message"
                      control={control}
                      rows={3}
                    />
                  </div>
                </div>
                <Button
                  disabled={isLoading}
                  type="submit"
                  className=" text-white hover:text-flame"
                >
                  {isLoading ? "Please wait..." : "Send Message"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ContactUs;
