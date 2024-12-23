import Courier from "./Courier";
import Hero from "./Hero";
import Services from "./Services";
import Testimonial from "./Testimonial";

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
          <Courier />
          <Testimonial />
        </div>

        {/* Footer */}
        <footer className="bg-gray-800 text-gray-300 py-6">
          <div className="container mx-auto text-center">
            <p className="text-sm">
              &copy; {new Date().getFullYear()} Click Ship Company. All rights
              reserved.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default LandingPage;
