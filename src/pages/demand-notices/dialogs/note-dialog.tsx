import { zodResolver } from "@hookform/resolvers/zod";
import { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { TextArea } from "@/components/ui/forms";
import { NoteInputs, noteSchema } from "@/validations/demand-notice-schema";
import FormDialog from "./form-dialog";

interface IProps {
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  /** Rejections need a note of 10 to `max` characters; approvals may have one. */
  required: boolean;
  max?: number;
  label?: string;
  danger?: boolean;
  isPending: boolean;
  error: string;
  onSubmit: (note: string) => void;
  onClose: () => void;
}

/** Approve or reject a notice or a request, with a note. */
export default function NoteDialog({
  title,
  description,
  confirmLabel,
  required,
  max = 500,
  label,
  danger,
  isPending,
  error,
  onSubmit,
  onClose,
}: IProps) {
  const { control, handleSubmit } = useForm<NoteInputs>({
    resolver: zodResolver(noteSchema(required, 10, max)),
    defaultValues: { note: "" },
  });
  return (
    <FormDialog
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      danger={danger}
      isPending={isPending}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit(({ note }) => onSubmit(note.trim()))}
    >
      <TextArea
        name="note"
        control={control}
        rows={4}
        label={label ?? (required ? "Note (required)" : "Note (optional)")}
        asterik={required}
      />
    </FormDialog>
  );
}
