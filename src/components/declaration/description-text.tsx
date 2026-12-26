import { cn } from "@/lib/utils";

interface Props {
  /** Null on applications made before descriptions were asked for. */
  value?: string | null;
  /** One line, cut off with an ellipsis; the full text is in the tooltip. */
  truncate?: boolean;
  className?: string;
}

/** An application's description as plain text, with its line breaks kept. */
export default function DescriptionText({ value, truncate, className }: Props) {
  const text = value?.trim();
  if (!text) {
    return (
      <span className={cn("text-sm italic text-slate-400", className)}>
        Not provided
      </span>
    );
  }
  return (
    <p
      title={truncate ? text : undefined}
      className={cn(
        "text-sm text-slate-700",
        truncate ? "truncate" : "whitespace-pre-line break-words",
        className,
      )}
    >
      {text}
    </p>
  );
}
