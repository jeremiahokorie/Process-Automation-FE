import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./index";

// import { ScrollArea, ScrollBar } from "../scroll-area";

const sizeVariants = cva(
  `w-full transform overflow-hidden rounded-xl bg-white text-left align-middle shadow-xl transition-all`,
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
        "2xl": "max-w-2xl",
        "3xl": "max-w-3xl",
        "4xl": "max-w-4xl",
        full: "max-w-7xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface IModal extends VariantProps<typeof sizeVariants> {
  open: boolean;
  handleClose?: () => void;
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
  backdrop?: boolean;
  showCloseButton?: boolean;
}

export default function Modal({
  open = false,
  handleClose,
  className = "",
  backdrop = false,
  showCloseButton = true,
  title,
  description = "",
  size = "md",
  children,
}: IModal) {
  return (
    <Dialog open={open} onOpenChange={handleClose} defaultOpen={false}>
      <DialogContent
        className={cn("", sizeVariants({ size }), className)}
        onInteractOutside={(e) => {
          if (!backdrop) e.preventDefault();
        }}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="px-0">
          <DialogTitle className={!showCloseButton ? "text-center" : ""}>
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
