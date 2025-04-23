import Courier from "./Courier";
import Footer from "./Footer";
import Hero from "./Hero";
import How from "./How";
import Services from "./Services";
// import Testimonial from "./Testimonial";

const LandingPage = () => {
  //   const navigate = useNavigate();
  //   #1e3348

  return (
    <>
      {/* <Hero2 /> */}
      <div className="min-h-screen flex flex-col justify-between bg-gray-50">
        <div>
          <Hero />
          <Services />
          <How />
          <Courier />
          {/* <Testimonial /> */}
          <Footer />
        </div>
      </div>
    </>
  );
};

export default LandingPage;
