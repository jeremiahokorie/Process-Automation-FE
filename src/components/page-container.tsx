import React from "react";
import { cn } from "@/lib/utils";

export default function PageContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={cn("m-4", className)}>{children}</section>;
}
