import { LucideIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

interface ICardContent {
  title: string;
  description: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
}

export default function SummaryCardContent({
  title,
  description,
  icon: Icon,
  iconColor = "text-gray-500",
  iconBgColor = "bg-gray-100",
}: ICardContent) {
  return (
    <Card className="col-span-1 rounded-md">
      <CardHeader className="m-0 flex w-full flex-row items-center justify-between px-3 pt-3">
        <div className="text-base font-medium">{title}</div>
        <div className={`rounded-full p-2 ${iconBgColor}`}>
          <Icon className={`${iconColor}`} size={20} />
        </div>
      </CardHeader>
      <CardContent className="px-3 pt-0">
        <CardDescription className="my-0 text-2xl font-bold text-black">
          {description}
        </CardDescription>
      </CardContent>
    </Card>
  );
}
