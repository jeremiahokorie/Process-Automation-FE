import imageTes from "../../assets/memoji.svg";
import { Fragment } from "react/jsx-runtime";
import { FaStar } from "react-icons/fa";

const testimonials = [
  {
    avatar: imageTes,
    name: "Sophie More",
    position: "CTO of Lambda",
    message:
      "I love how user-friendly this app is! It's so easy to add events and set reminders, and it's made my life so much more organized",
  },
  {
    avatar: imageTes,
    name: "Sophie More",
    position: "CTO of Lambda",
    message:
      "I love how user-friendly this app is! It's so easy to add events and set reminders, and it's made my life so much more organized",
  },
  {
    avatar: imageTes,
    name: "Sophie More",
    position: "CTO of Lambda",
    message:
      "I love how user-friendly this app is! It's so easy to add events and set reminders, and it's made my life so much more organized",
  },
  {
    avatar: imageTes,
    name: "Sophie More",
    position: "CTO of Lambda",
    message:
      "I love how user-friendly this app is! It's so easy to add events and set reminders, and it's made my life so much more organized",
  },
];

const Testimonial = () => {
  return (
    <section id="testimonial">
      <div className="md:px-10 px-5">
        <div className="py-10 lg:py-24">
          {/* add container here */}
          <p className="text-center text-sm">
            They already love our services
            <span className="relative">
              <span className="absolute animate-ping-large"> 😍 </span>😍
            </span>
          </p>
          <h3 className="text-center pt-0 font-extrabold md:text-2xl md:leading-7 tracking-[-5%] text-xl leading-5">
            See what our clients say about us
          </h3>
          <div className="mt-12 lg:mt-6 flex overflow-x-clip [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,trasparent)]">
            <div className="flex gap-6 flex-none animate-move-left [animation-duration:60s] hover:[animation-play-state:paused]">
              {[...new Array(2)].fill(0).map((_, index) => (
                <Fragment key={index}>
                  {testimonials.map((testimonial) => (
                    <div
                      key={testimonial.name}
                      className="border rounded-3xl p-6 max-w-xs md:max-w-md md:p-7 hover:-rotate-3 transition duration-300"
                    >
                      <div className="flex gap-1 pb-2">
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                      </div>
                      <div className="text-sm md:text-base">
                        {testimonial.message}
                      </div>
                      <div className="flex gap-2 md:justify-between items-center mt-4 md:mt-6">
                        <div className="flex gap-2 items-center">
                          <div className="size-8 bg-gray-700 inline-flex items-center justify-center rounded-full flex-shrink-0">
                            <img
                              src={testimonial.avatar}
                              alt={testimonial.name}
                              className="max-h-full"
                            />
                          </div>
                          <div className="text-sm font-jarkartaBold">
                            {testimonial.name}
                          </div>
                        </div>
                        <div className="text-sm font-jarkartaRegular text-gray-400 ">
                          {testimonial.position}
                        </div>
                      </div>
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
          <div className="mt-2 flex overflow-x-clip [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,trasparent)]">
            <div className="flex gap-6 flex-none animate-move-right [animation-duration:60s] hover:[animation-play-state:paused]">
              {[...new Array(2)].fill(0).map((_, index) => (
                <Fragment key={index}>
                  {testimonials.map((testimonial) => (
                    <div
                      key={testimonial.name}
                      className="border rounded-3xl p-6 max-w-xs md:max-w-md md:p-7 hover:-rotate-3 transition duration-300"
                    >
                      <div className="flex gap-1 pb-2">
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                      </div>
                      <div className="text-sm md:text-base">
                        {testimonial.message}
                      </div>
                      <div className="flex gap-2 md:justify-between items-center mt-4 md:mt-6">
                        <div className="flex gap-2 items-center">
                          <div className="size-8 bg-gray-700 inline-flex items-center justify-center rounded-full flex-shrink-0">
                            <img
                              src={testimonial.avatar}
                              alt={testimonial.name}
                              className="max-h-full"
                            />
                          </div>
                          <div className="text-sm font-jarkartaBold">
                            {testimonial.name}
                          </div>
                        </div>
                        <div className="text-sm font-jarkartaRegular text-gray-400 ">
                          {testimonial.position}
                        </div>
                      </div>
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
          <div className="mt-2 flex overflow-x-clip [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,trasparent)]">
            <div className="flex gap-6 flex-none animate-move-left [animation-duration:60s] hover:[animation-play-state:paused]">
              {[...new Array(2)].fill(0).map((_, index) => (
                <Fragment key={index}>
                  {testimonials.map((testimonial) => (
                    <div
                      key={testimonial.name}
                      className="border rounded-3xl p-6 max-w-xs md:max-w-md md:p-7 hover:-rotate-3 transition duration-300"
                    >
                      <div className="flex gap-1 pb-2">
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                        <FaStar color="#FFD700" />
                      </div>
                      <div className="text-sm md:text-base">
                        {testimonial.message}
                      </div>
                      <div className="flex gap-2 md:justify-between items-center mt-4 md:mt-6">
                        <div className="flex gap-2 items-center">
                          <div className="size-8 bg-gray-700 inline-flex items-center justify-center rounded-full flex-shrink-0">
                            <img
                              src={testimonial.avatar}
                              alt={testimonial.name}
                              className="max-h-full"
                            />
                          </div>
                          <div className="text-sm font-jarkartaBold">
                            {testimonial.name}
                          </div>
                        </div>
                        <div className="text-sm font-jarkartaRegular text-gray-400 ">
                          {testimonial.position}
                        </div>
                      </div>
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonial;
