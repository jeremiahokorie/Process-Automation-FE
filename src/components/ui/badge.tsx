import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        primary:
          "border-transparent bg-grafana-badge-primary text-grafana-badge-primary-foreground",
        success:
          // "border-transparent bg-success text-success-foreground hover:bg-success/80",
          "border-transparent bg-green-500 text-white",
        warning:
          // "border-transparent bg-warning text-warning-foreground hover:bg-warning/80",
          "border-transparent bg-grafana-badge-warning text-grafana-badge-warning-foreground hover:bg-grafana-badge-warning/80",
        // danger: "border-transparent bg-danger text-danger-foreground hover:bg-danger/80",
        danger:
          "border-transparent bg-red-500 text-white hover:bg-grafana-badge-danger/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        secondary:
          "border-transparebt bg-secondary text-secondary-foreground hover:bg-secondary/80",

        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "success",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
