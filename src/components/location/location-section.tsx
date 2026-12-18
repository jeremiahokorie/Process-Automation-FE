import { MapPin } from "lucide-react";
import { Control } from "react-hook-form";
import { cn } from "@/lib/utils";
import LocationFields from "./location-fields";

interface IProps {
  control: Control<any>;
  /** The heading's colour, to match the form. */
  headingClassName?: string;
  description?: string;
  optional?: boolean;
  serverError?: string;
}

/** The "Location" part of an application form: a heading, then the LGA and ward. */
export default function LocationSection({
  control,
  headingClassName,
  description,
  optional,
  serverError,
}: IProps) {
  return (
    <section className="space-y-6" aria-labelledby="location-heading">
      <div
        className={cn(
          "flex items-center gap-2 border-b pb-2 text-lg font-bold",
          headingClassName,
        )}
      >
        <MapPin size={20} />
        <h3 id="location-heading">Location</h3>
      </div>
      {description && <p className="text-sm text-slate-600">{description}</p>}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <LocationFields
          control={control}
          optional={optional}
          serverError={serverError}
        />
      </div>
    </section>
  );
}
