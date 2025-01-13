import { useEffect, useRef } from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";

export const Service = ({
  title,
  icon,
  description,
}: {
  title: string;
  icon: any;
  description: string;
}) => {
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const maskImage = useMotionTemplate`radial-gradient(100px 100px at ${offsetX}px ${offsetY}px, black, transparent)`;
  const border = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      if (!border.current) return;
      const borderRect = border.current?.getBoundingClientRect();
      offsetX.set(e.x - borderRect.x);
      offsetY.set(e.y - borderRect.y);
    };
    window.addEventListener("mousemove", updateMousePosition);
    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
    };
  });
  return (
    <div className="flex flex-col border border-gray-400 px-5 py-10 text-center rounded-3xl sm:flex-1 relative">
      {/* <div className="border-2 border-transparent [background:linear-gradient(#FF4403,#1E324A)_padding-box,conic-gradient(from_45deg,#FF4403,#1E324A)_border-box]  px-5 py-10 text-center rounded-3xl sm:flex-1 relative"> */}
      <motion.div
        className="absolute inset-0 border-2 border-flame/50 rounded-3xl"
        style={{
          WebkitMaskImage: maskImage,
          maskImage,
        }}
        ref={border}
      ></motion.div>
      <div className="">
        <div className="flex items-center justify-center h-14 w-14 bg-deepblue rounded-full text-white">
          {icon}
        </div>
      </div>
      <h3 className="mt-6 font-jarkartaBold text-deepblue inline-flex">
        {title}
      </h3>
      <p className="mt-2 font-jarkartaRegular text-sm text-justify">
        {description}
      </p>
    </div>
  );
};

// #FF4403

// #1E324A
