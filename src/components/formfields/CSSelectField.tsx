import { ErrorMessage } from "@hookform/error-message";
import { Control, useController, UseControllerProps } from "react-hook-form";
import { cn } from "@/lib/utils";

interface InputProps
  extends UseControllerProps,
    Omit<
      React.SelectHTMLAttributes<HTMLSelectElement>,
      "name" | "defaultValue"
    > {
  label?: string;
  className?: string;
  options: any[];
  optionTitle?: string;
  optionValue?: string | any;
  optionLabel?: string | any;
  control: Control<any>;
}

export default function CSSelectField(props: InputProps) {
  const {
    field: { onChange, onBlur, value },
    fieldState: { isTouched },
    formState: { errors },
  } = useController(props);

  const {
    name,
    label = "",
    className = "",
    optionTitle = "",
    optionValue = "value",
    optionLabel = "label",
    options,
    ...others
  } = props;

  const baseClass = cn(className, {
    "ring-1 ring-red-500 border-none focus:ring-1 focus:ring-red-500":
      isTouched && !!errors[name]?.message,
    "ring-1 ring-red-600 border-none focus:ring-1 focus:ring-red-500":
      !!errors[name]?.message,
  });

  return (
    <>
      {label && (
        <label htmlFor={label} className="input-label">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          className={baseClass}
          value={value}
          onBlur={onBlur}
          onChange={onChange}
          {...others}
        >
          <option value="">{optionTitle}</option>
          {options?.map((data: any) => (
            <option key={data[optionValue]} value={data[optionValue]}>
              {data[optionLabel]}
            </option>
          ))}
        </select>
      </div>
      <ErrorMessage
        errors={errors}
        name={name}
        render={({ message }) => (
          <p className="mt-1 text-sm text-red-500">{message}</p>
        )}
      />
    </>
  );
}
