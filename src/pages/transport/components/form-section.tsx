import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** A numbered part of a long form, as on the other application forms. */
export default function FormSection({
  step,
  title,
  icon: Icon,
  description,
  children,
}: {
  step?: number;
  title: string;
  icon: LucideIcon;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-700">
          {step && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-600 text-sm text-white">
              {step}
            </span>
          )}
          <Icon className="h-5 w-5" />
          {title}
        </CardTitle>
        {description && <p className="text-sm text-slate-600">{description}</p>}
      </CardHeader>
      <CardContent className="space-y-6">{children}</CardContent>
    </Card>
  );
}
