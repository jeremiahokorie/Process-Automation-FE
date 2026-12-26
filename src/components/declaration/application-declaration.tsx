import { AlertCircle, ChevronDown, Loader2, RotateCw } from "lucide-react";
import { useId, useState } from "react";
import { Control, useController } from "react-hook-form";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { declarationParagraphs, DESCRIPTION_MAX } from "@/lib/declaration";
import { cn } from "@/lib/utils";

interface Props {
  /** The form's control; the form needs `description` and `declarationAccepted`. */
  control: Control<any>;
  className?: string;
}

const errorText = "mt-1 text-sm text-red-500";

/**
 * The description and the declaration and indemnity, at the end of every
 * application form, above its submit button. The text comes from the API;
 * while it is missing the checkbox is not offered, so nobody can submit.
 */
export default function ApplicationDeclaration({ control, className }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError, error, refetch, isFetching } =
    useGetDeclaration();
  const description = useController({ control, name: "description" });
  const accepted = useController({ control, name: "declarationAccepted" });

  const max = data?.maxDescriptionLength ?? DESCRIPTION_MAX;
  const text: string = description.field.value ?? "";
  const descriptionError = description.fieldState.error?.message;
  const acceptedError = accepted.fieldState.error?.message;
  const ids = {
    description: `${id}-description`,
    help: `${id}-description-help`,
    descriptionError: `${id}-description-error`,
    accepted: `${id}-accepted`,
    acceptedError: `${id}-accepted-error`,
    text: `${id}-declaration-text`,
  };

  return (
    <section
      aria-label="Description and declaration"
      className={cn(
        "space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm",
        className,
      )}
    >
      <div>
        <label
          htmlFor={ids.description}
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          <span className="mr-[6px] text-[#DB1813]">*</span>
          Description of what you are applying for
        </label>
        <p id={ids.help} className="mb-2 text-sm text-gray-500">
          Explain what you are applying for and what you want to achieve.
        </p>
        <textarea
          id={ids.description}
          ref={description.field.ref}
          name={description.field.name}
          value={text}
          onChange={description.field.onChange}
          onBlur={description.field.onBlur}
          rows={4}
          maxLength={max}
          aria-invalid={!!descriptionError}
          aria-describedby={cn(
            ids.help,
            descriptionError && ids.descriptionError,
          )}
          className={cn(
            "pl-3 text-sm",
            descriptionError &&
              "border-none ring-1 ring-red-600 focus:ring-1 focus:ring-red-500",
          )}
        />
        <div className="mt-1 flex items-start justify-between gap-4">
          {descriptionError ? (
            <p id={ids.descriptionError} className={cn(errorText, "mt-0")}>
              {descriptionError}
            </p>
          ) : (
            <span />
          )}
          <span className="shrink-0 text-xs text-gray-500" aria-live="polite">
            {text.length} / {max}
          </span>
        </div>
      </div>

      {isLoading ? (
        <p className="flex items-center gap-2 text-sm text-gray-500">
          <Loader2 size={16} className="animate-spin" />
          Loading the declaration and indemnity…
        </p>
      ) : isError || !data ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>
              The declaration and indemnity could not be loaded, so the
              application cannot be submitted yet. {getErrorMessage(error, "")}
            </span>
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            label="Try again"
            icon={RotateCw}
            isLoading={isFetching}
            disabled={isFetching}
            onClick={() => refetch()}
          />
        </div>
      ) : (
        <div>
          <div className="flex items-start gap-3">
            <input
              id={ids.accepted}
              ref={accepted.field.ref}
              name={accepted.field.name}
              type="checkbox"
              checked={accepted.field.value === true}
              onChange={(event) =>
                accepted.field.onChange(event.target.checked)
              }
              onBlur={accepted.field.onBlur}
              aria-invalid={!!acceptedError}
              aria-describedby={acceptedError ? ids.acceptedError : undefined}
              className="mt-0.5 shrink-0"
            />
            <label htmlFor={ids.accepted} className="text-sm text-gray-800">
              {data.confirmationLabel}
            </label>
          </div>
          {acceptedError && (
            <p id={ids.acceptedError} className={errorText}>
              {acceptedError}
            </p>
          )}

          <button
            type="button"
            aria-expanded={open}
            aria-controls={ids.text}
            onClick={() => setOpen((value) => !value)}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-blue-600 underline-offset-2 hover:text-blue-800 hover:underline"
          >
            Read the declaration and indemnity
            <ChevronDown
              size={16}
              className={cn("transition-transform", open && "rotate-180")}
            />
          </button>
          <div
            id={ids.text}
            hidden={!open}
            className="mt-2 max-h-64 overflow-y-auto rounded-md border border-gray-300 bg-gray-50 p-4 text-sm text-gray-700"
          >
            <h4 className="mb-2 font-semibold text-gray-900">{data.title}</h4>
            <div className="space-y-2">
              {declarationParagraphs(data.text).map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
