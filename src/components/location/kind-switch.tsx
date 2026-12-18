import { cn } from "@/lib/utils";

interface IProps<K extends string> {
  /** What the choice is about, for screen readers. */
  label: string;
  value: K;
  options: Record<K, { label: string }>;
  onChange: (value: K) => void;
}

/** Buttons that pick which kind of application a list shows. */
export default function KindSwitch<K extends string>({
  label,
  value,
  options,
  onChange,
}: IProps<K>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-lg border border-gray-200 bg-white p-1"
    >
      {(Object.keys(options) as K[]).map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === value}
          onClick={() => onChange(key)}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium",
            key === value
              ? "bg-green-600 text-white"
              : "text-gray-600 hover:bg-gray-100",
          )}
        >
          {options[key].label}
        </button>
      ))}
    </div>
  );
}
