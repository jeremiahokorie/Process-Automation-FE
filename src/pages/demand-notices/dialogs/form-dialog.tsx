import { FormEventHandler, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";

interface IProps {
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
  isPending?: boolean;
  /** The API's message, shown above the buttons. */
  error?: string;
  /** Red confirm button, for refusals and enforcement. */
  danger?: boolean;
  disabled?: boolean;
  size?: "lg" | "xl" | "2xl" | "3xl";
}

/** The shared frame of every demand notice dialog. */
export default function FormDialog({
  title,
  description,
  children,
  confirmLabel,
  onSubmit,
  onClose,
  isPending,
  error,
  danger,
  disabled,
  size = "xl",
}: IProps) {
  return (
    <Modal title={title} open handleClose={onClose} size={size}>
      <form onSubmit={onSubmit} noValidate>
        <section className="max-h-[70vh] space-y-4 overflow-y-auto p-4">
          {description && (
            <div className="space-y-2 text-sm text-gray-600">{description}</div>
          )}
          {children}
          {error && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}
        </section>
        <div className="flex items-center justify-between gap-4 p-4">
          <Button
            label="Close"
            variant="outline"
            size="lg"
            type="button"
            disabled={isPending}
            onClick={onClose}
          />
          <Button
            label={confirmLabel}
            type="submit"
            size="lg"
            isLoading={isPending}
            disabled={isPending || disabled}
            className={
              danger
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-green-700 text-white hover:bg-green-800"
            }
          />
        </div>
      </form>
    </Modal>
  );
}
