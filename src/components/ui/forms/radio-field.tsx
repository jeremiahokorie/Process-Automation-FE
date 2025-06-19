import { ErrorMessage } from "@hookform/error-message";
import { Control, Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface IRadioField {
  name: string;
  control: Control<any>;
  className?: string;
  data: {
    label: string;
    value: string | boolean;
  }[];
}

export default function RadioField({
  name,
  className = "",
  data,
  control,
}: IRadioField) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, formState: { errors } }) => {
        return (
          <>
            <RadioGroup
              className={className}
              onValueChange={field.onChange}
              value={field.value}
            >
              {data?.map((item) => {
                return (
                  <div key={item.label} className="flex items-center space-x-2">
                    <RadioGroupItem
                      className="text-lg"
                      value={item.value as any}
                      id={item.label}
                    />
                    <Label
                      htmlFor={name}
                      className="text-base text-muted-foreground"
                    >
                      {item.label}
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
            <ErrorMessage
              errors={errors}
              name={name}
              render={({ message }) => (
                <p className="mt-1 text-sm text-red-500">{message}</p>
              )}
            />
          </>
        );
      }}
    />
  );
}
