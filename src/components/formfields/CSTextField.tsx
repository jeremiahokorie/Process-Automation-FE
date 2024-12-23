import * as React from "react";
import { ErrorMessage } from "@hookform/error-message";
import { Control, useController, UseControllerProps } from "react-hook-form";
import { cn } from "@/lib/utils";

interface InputProps
  extends UseControllerProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "defaultValue"> {
  label?: string;
  type?: string;
  className?: string;
  control: Control<any>;
  // placeholder: string;
}

const CSTextField = React.forwardRef<HTMLInputElement, InputProps>(
  (props, ref) => {
    const {
      field: { onChange, onBlur, value },
      fieldState: { isTouched },
      formState: { errors },
    } = useController(props);

    const {
      type = "text",
      name,
      label = "",
      className = "",
      ...others
    } = props;

    const baseClass = cn(
      `input-control`,
      "placeholder:text-sm placeholder:text-gray-400 placeholder:font-light",
      {
        "ring-1 ring-red-500 border-none focus:ring-1 focus:ring-red-500":
          isTouched && !!errors[name]?.message,
        "ring-1 ring-red-600 border-none focus:ring-1 focus:ring-red-500":
          !!errors[name]?.message,
      },
      className,
    );

    return (
      <>
        {label && (
          <label
            htmlFor={label}
            className="input-label font-geist text-sm font-medium"
          >
            {label}
          </label>
        )}
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          className={baseClass}
          ref={ref}
          // autoComplete="off"
          {...others}
        />
        <ErrorMessage
          errors={errors}
          name={name}
          render={({ message }) => (
            <p className="font-geist mt-1 text-xs font-light text-red-500">
              {message}
            </p>
          )}
        />
      </>
    );
  },
);

CSTextField.displayName = "CSTextField";

export default CSTextField;
