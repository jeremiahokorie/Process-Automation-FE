import { useId } from "react";
import { Control, useController } from "react-hook-form";
import { FileCheck2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FILE_ACCEPT, fileSize } from "@/lib/vehicle-licence";

interface Props {
  control: Control<any>;
  /** The document's id, which is also the form field and the upload part's name. */
  name: string;
  label: string;
  required: boolean;
  /** For example "Replaces the one on file". */
  hint?: string;
}

/**
 * One document upload. The chosen file stays in the form, so it is kept when
 * the API refuses the application.
 */
export default function DocumentInput({
  control,
  name,
  label,
  required,
  hint,
}: Props) {
  const id = useId();
  const { field, fieldState } = useController({ control, name });
  const file: File | undefined =
    field.value instanceof File ? field.value : undefined;
  const error = fieldState.error?.message;

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-900">
          {label}
        </label>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-semibold",
            required ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600",
          )}
        >
          {required ? "Required" : "Optional"}
        </span>
      </div>
      <Input
        id={id}
        ref={field.ref}
        type="file"
        accept={FILE_ACCEPT}
        aria-invalid={!!error}
        aria-describedby={`${id}-help`}
        className={cn(error && "border-red-500")}
        onChange={(event) => {
          field.onChange(event.target.files?.[0] ?? undefined);
          field.onBlur();
        }}
      />
      <p id={`${id}-help`} className="text-xs text-slate-500">
        {file ? (
          <span className="inline-flex items-center gap-1 text-green-700">
            <FileCheck2 size={14} />
            {file.name} · {fileSize(file.size)}
          </span>
        ) : (
          (hint ?? "PDF, JPG or PNG, 1 MB or smaller")
        )}
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
