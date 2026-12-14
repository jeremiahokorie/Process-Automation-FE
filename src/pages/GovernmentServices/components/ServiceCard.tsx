import React from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import * as LucideIcons from "lucide-react";
import { ServiceConfig } from "../constants/services-config";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  service: ServiceConfig;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  const navigate = useNavigate();

  // Dynamically resolve the Lucide icon from the string provided in config
  const IconComponent = (LucideIcons as any)[service.icon];

  return (
    <Card className="group hover:border-blue-400 transition-all duration-300 hover:shadow-md h-full flex flex-col">
      <CardHeader className="flex flex-col items-center text-center space-y-4">
        <div className={cn(
          "p-4 rounded-2xl text-white shadow-lg transition-transform group-hover:scale-110 duration-300",
          service.color
        )}>
          {IconComponent && <IconComponent size={32} />}
        </div>
        <CardTitle className="text-xl font-bold text-slate-900">{service.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow text-center">
        <CardDescription className="text-slate-500 text-sm leading-relaxed">
          {service.description}
        </CardDescription>
      </CardContent>
      <CardFooter className="flex justify-center pt-4 pb-6">
        <Button
          onClick={() => navigate(service.path)}
          className="w-full py-6 text-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all"
        >
          Apply Now
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ServiceCard;
