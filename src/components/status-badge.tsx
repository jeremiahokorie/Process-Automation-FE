import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const AMBER = "bg-amber-100 text-amber-700 border-amber-200";
const BLUE = "bg-blue-100 text-blue-700 border-blue-200";
const GREEN = "bg-green-100 text-green-700 border-green-200";
const RED = "bg-red-100 text-red-700 border-red-200";
const SLATE = "bg-slate-100 text-slate-700 border-slate-200";

const STYLES: Record<string, string> = {
  PENDING: AMBER,
  UNPAID: AMBER,
  ACTION_REQUIRED: AMBER,
  NEEDS_ATTENTION: AMBER,
  IN_REVIEW: BLUE,
  UNDER_REVIEW: BLUE,
  REVIEWED: BLUE,
  VERIFIED: BLUE,
  ONGOING: BLUE,
  APPROVED: GREEN,
  COMPLETED: GREEN,
  SUCCESS: GREEN,
  PAID: GREEN,
  REJECTED: RED,
  FAILED: RED,
  CANCELLED: SLATE,
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-bold px-2 py-0", STYLES[status] ?? AMBER)}
    >
      {status}
    </Badge>
  );
}
