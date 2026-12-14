import React, { useState } from "react";
import { ErrorMessage } from "@hookform/error-message";
import { Control, useController, UseControllerProps } from "react-hook-form";
import { cn } from "@/lib/utils";

interface InputProps
  extends UseControllerProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "defaultValue"> {
  label?: string;
  type?: string;
  icon?: JSX.Element;
  className?: string;
  placeholder?: string;
  control: Control<any>;
  iconPosition?: "left" | "right";
}

export default function TextField(props: InputProps) {
  // Use a conditional check for useController to avoid crashes when control is not provided
  const controller = props.control ? useController(props) : null;

  const {
    onChange = (e: any) => props.onChange?.(e),
    onBlur = (e: any) => props.onBlur?.(e),
    value = props.value,
  } = controller?.field || {};

  const errors = controller?.formState?.errors || {};

  const {
    type = "text",
    name,
    label = "",
    icon = "",
    className = "",
    iconPosition = "left",
    placeholder = "",
    ...others
  } = props;

  // Track if the field is focused
  const [isFocused, setIsFocused] = useState(false);

  // Determine if the label should be floating
  const isFloating = isFocused || (value && value.toString().length > 0);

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

  const inputBaseClass = cn(
    "w-full px-3 py-3 bg-transparent border-2 rounded-md outline-none transition-all duration-200",
    borderColor,
    {
      "ring-0 focus:ring-0": true, // Remove default focus ring to use custom styling
    },
    className,
  );

  return (
    <div className="mb-4">
      <div className="relative">
        {icon && (
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 flex items-center",
              iconPosition === "left" ? "left-3" : "right-3",
              "z-10",
            )}
          >
            {icon}
          </div>
        )}

        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={() => {
            setIsFocused(false);
            if (onBlur) onBlur();
          }}
          onFocus={() => setIsFocused(true)}
          className={cn(
            inputBaseClass,
            icon && iconPosition === "left" && "pl-10",
            icon && iconPosition === "right" && "pr-10",
          )}
          placeholder={isFloating ? placeholder : ""}
          {...others}
        />

        {label && (
          <label
            htmlFor={name}
            className={cn(
              "absolute px-1 transition-all duration-200 pointer-events-none",
              labelColor,
              {
                "text-xs -top-2 left-3 bg-white rounded-lg": isFloating,
                "text-base top-1/2 left-3 -translate-y-1/2": !isFloating,
              },
              icon && iconPosition === "left" && !isFloating && "left-10",
            )}
          >
            <span className="px-1  rounded-lg">{label}</span>
          </label>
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
}
