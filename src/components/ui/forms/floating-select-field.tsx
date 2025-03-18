import React, { useState } from "react";
import { ErrorMessage } from "@hookform/error-message";
import { Control, Controller, UseControllerProps } from "react-hook-form";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface InputProps
  extends UseControllerProps,
    Omit<
      React.SelectHTMLAttributes<HTMLSelectElement>,
      "name" | "defaultValue"
    > {
  label?: string;
  asterik?: boolean;
  icon?: JSX.Element;
  className?: string;
  options?: any[];
  optionTitle?: string;
  optionValue?: string | any;
  optionLabel?: string | any;
  control: Control<any>;
  placeholder?: string;
}

export default function FloatingSelectField(props: InputProps) {
  const {
    name,
    label = "",
    asterik = false,
    icon = "",
    className = "",
    optionTitle = "",
    optionValue = "value",
    optionLabel = "label",
    options,
    control,
    placeholder = "",
  } = props;

  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange, value },
        formState: { errors },
        // fieldState: { isTouched },
      }) => {
        // Create a state to track focus within the Controller render function
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const [isFocused, setIsFocused] = useState(false);

        // Determine if the label should be floating
        const isFloating = isFocused || !!value;

        // Determine label and border colors based on state
        const borderColor = isFocused
          ? "border-green-500"
          : errors[name]?.message
            ? "border-red-500"
            : "border-gray-300";

        const labelColor = isFocused
          ? "text-green-500"
          : errors[name]?.message
            ? "text-red-500"
            : "text-gray-500";

        const baseClass = cn(
          "w-full border-2 rounded-md transition-all duration-200 py-6 px-3 bg-transparent ring-0 focus:ring-0 focus:ring-offset-0",
          borderColor,
          icon && "pl-10",
          className,
        );

        return (
          <div className="mb-4">
            <div className="relative">
              {icon && (
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center z-10">
                  {icon}
                </div>
              )}

              <Select
                value={value}
                onValueChange={onChange}
                onOpenChange={(open) => {
                  // When the select opens, consider it focused
                  setIsFocused(open);
                }}
              >
                <SelectTrigger className={baseClass}>
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {optionTitle && <SelectLabel>{optionTitle}</SelectLabel>}
                    {options?.map((data: any) => (
                      <SelectItem
                        key={data[optionValue]}
                        value={data[optionValue]}
                      >
                        {data[optionLabel]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              {label && (
                <label
                  htmlFor={name}
                  className={cn(
                    "absolute px-1 transition-all duration-200 pointer-events-none",
                    labelColor,
                    {
                      "text-xs -top-2 left-3 bg-white": isFloating,
                      "text-base top-1/2 left-3 -translate-y-1/2": !isFloating,
                    },
                    icon && !isFloating && "left-10",
                  )}
                >
                  <span className="px-1 bg-white">
                    {asterik && <span className="text-red-500 mr-1">*</span>}
                    {label}
                  </span>
                </label>
              )}

              {!isFloating && placeholder && (
                <div className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400 pointer-events-none">
                  {placeholder}
                </div>
              )}
            </div>

            <ErrorMessage
              errors={errors}
              name={name}
              render={({ message }) => (
                <p className="mt-1 text-sm text-red-500">{message}</p>
              )}
            />
          </div>
        );
      }}
    />
  );
}
