import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALL, StatusOption } from "@/lib/client-filter";

interface IProps {
  value: string;
  onChange: (value: string) => void;
  options: StatusOption[];
  label?: string;
  allLabel?: string;
}

export default function StatusFilter({
  value,
  onChange,
  options,
  label = "Filter by status",
  allLabel = "All statuses",
}: IProps) {
  return (
    <div className="w-44">
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{allLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
