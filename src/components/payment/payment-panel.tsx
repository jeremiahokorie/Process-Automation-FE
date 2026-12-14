import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface IProps {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  details?: { label: string; value: ReactNode }[];
  /** Buttons. */
  children?: ReactNode;
}

/** The centred card used by the payment summary and callback pages. */
export default function PaymentPanel({
  icon,
  title,
  description,
  details = [],
  children,
}: IProps) {
  return (
    <div className="mx-auto w-full max-w-xl p-6">
      <Card className="border-t-4 border-t-green-600 shadow-sm">
        <CardContent className="space-y-6 p-8">
          <div
            className="flex flex-col items-center space-y-3 text-center"
            role="status"
          >
            {icon}
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            {description && <p className="text-slate-500">{description}</p>}
          </div>
          {details.length > 0 && (
            <dl className="divide-y rounded-lg border">
              {details.map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <dt className="text-sm text-slate-500">{label}</dt>
                  <dd className="break-all text-right font-medium text-slate-900">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {children && <div className="flex flex-col gap-3">{children}</div>}
        </CardContent>
      </Card>
    </div>
  );
}
