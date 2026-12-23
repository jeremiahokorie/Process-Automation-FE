import { ShieldCheck, X } from "lucide-react";
import { Role } from "@/api/roles/types";
import { User } from "@/api/users/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface IProps {
  user: User;
  /** Every role, for a super admin. Without them the chips cannot be removed. */
  roles?: Role[];
  isOwnAccount: boolean;
  /** Whether the signed-in user may remove this role. */
  canManageRole: (roleValue: string) => boolean;
  onRemove: (role: Role) => void;
}

const CHIP_STYLES: Record<string, string> = {
  GLOBALADMIN: "border-purple-300 bg-purple-100 text-purple-800",
  SUPERADMIN: "border-amber-300 bg-amber-100 text-amber-800",
};

export default function RoleChips({
  user,
  roles,
  isOwnAccount,
  canManageRole,
  onRemove,
}: IProps) {
  const values = user.roles ?? [];
  if (!values.length) return "N/A";

  // The API lists the names in the same order as the values.
  const names = user.roleName?.split(", ") ?? [];
  return (
    <div className="flex flex-wrap gap-1">
      {values.map((value, index) => {
        const role = roles?.find((item) => item.value === value);
        const name = role?.name ?? names[index] ?? value;
        // The API refuses removing your own top role, and gives USER back after the last one.
        const isFixed =
          (isOwnAccount &&
            (value === "SUPERADMIN" || value === "GLOBALADMIN")) ||
          (value === "USER" && values.length === 1) ||
          !canManageRole(value);
        const style = CHIP_STYLES[value];
        return (
          <Badge
            key={value}
            variant="outline"
            className={cn(
              "gap-1 whitespace-nowrap",
              style ?? "border-blue-200 bg-blue-100 text-blue-700",
            )}
          >
            {style && <ShieldCheck size={12} aria-hidden />}
            {name}
            {role && !isFixed && (
              <button
                type="button"
                title="Remove role"
                aria-label={`Remove ${name} from ${user.email}`}
                onClick={() => onRemove(role)}
              >
                <X size={12} />
              </button>
            )}
          </Badge>
        );
      })}
    </div>
  );
}
