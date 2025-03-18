import { useState } from "react";
import { ErrorMessage } from "@hookform/error-message";
import { Control, Controller } from "react-hook-form";
import Select, { MenuPlacement, Props as SelectProps } from "react-select";
import { cn } from "@/lib/utils";

interface InputProps extends SelectProps {
  label?: string;
  className?: string;
  name: string;
  options: any[];
  control: Control<any>;
  isDisabled?: boolean;
  isLoading?: boolean;
  placeholder?: string;
  menuPlacement?: MenuPlacement;
  asterik?: boolean;
}

export default function FloatingReactSelectField({
  name,
  className = "",
  label = "",
  isDisabled = false,
  isLoading = false,
  options,
  placeholder = "",
  control,
  menuPlacement = "auto",
  asterik = false,
  ...others
}: InputProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({
        field,
        formState: { errors },
        // fieldState: { isTouched },
      }) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const [isFocused, setIsFocused] = useState(false);
        const isFloating =
          isFocused ||
          (field.value &&
            (typeof field.value === "object"
              ? Array.isArray(field.value)
                ? field.value.length > 0
                : field.value !== null
              : field.value !== ""));

        // Determine colors based on state
        const borderColor = errors[name]?.message
          ? "#ef4444" // red-500
          : isFocused
            ? "#22c55e"
            : "#d1d5db"; // blue-500 : gray-300

        const labelColor = errors[name]?.message
          ? "#ef4444" // red-500
          : isFocused
            ? "#22c55e"
            : "#6b7280"; // blue-500 : gray-500

        // Define custom styles for react-select
        const customStyles = {
          control: (provided: any, state: any) => ({
            ...provided,
            boxShadow: "none",
            borderColor: borderColor,
            borderWidth: "2px",
            borderRadius: "0.375rem",
            minHeight: "50px",
            padding: "0.5rem 0.25rem",
            backgroundColor: "transparent",
            "&:hover": {
              borderColor: state.isFocused ? "#3b82f6" : borderColor,
            },
          }),
          valueContainer: (provided: any) => ({
            ...provided,
            padding: "0 0.75rem",
          }),
          input: (provided: any) => ({
            ...provided,
            margin: "0",
            padding: "0",
          }),
          indicatorsContainer: (provided: any) => ({
            ...provided,
            height: "24px",
          }),
          menu: (provided: any) => ({
            ...provided,
            zIndex: 9999,
          }),
          menuPortal: (base: any) => ({
            ...base,
            zIndex: 9999,
          }),
        };

        return (
          <div className="mb-4">
            <div className="relative">
              <Select
                options={options}
                styles={customStyles}
                className={cn("react-select-container", className)}
                classNamePrefix="react-select"
                isClearable
                isDisabled={isDisabled}
                isLoading={isLoading}
                placeholder=""
                isSearchable
                menuPortalTarget={document.body}
                menuPosition="absolute"
                menuPlacement={menuPlacement}
                maxMenuHeight={350}
                onFocus={() => setIsFocused(true)}
                // onBlur={() => setIsFocused(false)}
                {...field}
                {...others}
              />

              {label && (
                <label
                  htmlFor={name}
                  className={cn(
                    "absolute px-1 transition-all duration-200 pointer-events-none",
                    {
                      "text-xs -top-2 left-3 bg-white": isFloating,
                      "text-base top-1/2 left-3 -translate-y-1/2": !isFloating,
                    },
                  )}
                  style={{ color: labelColor }}
                >
                  <span className="px-1 bg-white">
                    {asterik && (
                      <span style={{ color: "#ef4444", marginRight: "4px" }}>
                        *
                      </span>
                    )}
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

FloatingReactSelectField.defaultProps = {};
