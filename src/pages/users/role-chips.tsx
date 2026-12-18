import { X } from "lucide-react";
import { Role } from "@/api/roles/types";
import { User } from "@/api/users/types";
import { Badge } from "@/components/ui/badge";

interface IProps {
  user: User;
  /** Every role, for a super admin. Without them the chips cannot be removed. */
  roles?: Role[];
  isOwnAccount: boolean;
  onRemove: (role: Role) => void;
}

export default function RoleChips({
  user,
  roles,
  isOwnAccount,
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
        // The API refuses the first, and gives USER back after the second.
        const isFixed =
          (isOwnAccount && value === "SUPERADMIN") ||
          (value === "USER" && values.length === 1);
        return (
          <Badge
            key={value}
            variant="outline"
            className="gap-1 whitespace-nowrap border-blue-200 bg-blue-100 text-blue-700"
          >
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
