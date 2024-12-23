import { createPortal } from "react-dom";
import { Bars as Circles } from "react-loader-spinner";
import { cn } from "@/lib/utils";

interface IProps {
  bgColor?: string;
  className?: string;
}

export default function LoadingSpinner({
  bgColor = "bg-black",
  className = "",
}: IProps) {
  return createPortal(
    <div
      className={cn(
        `fixed inset-0 z-[1000] flex h-full w-screen flex-col items-center justify-center bg-opacity-70`,
        bgColor,
        className,
      )}
    >
      <Circles
        height="50"
        width="50"
        color="#1e40af"
        ariaLabel="circles-loading"
        wrapperStyle={{}}
        wrapperClass=""
        visible
      />
      <span className="animate-pulse text-white">Please wait...</span>
    </div>,
    document.getElementById("spinner")!,
  );
}
