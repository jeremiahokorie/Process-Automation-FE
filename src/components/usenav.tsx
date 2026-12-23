import {
  DropdownMenu,
  DropdownMenuContent,
  // DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import useAuthStore from "@/stores/user-store";
import { useNavigate } from "react-router-dom";
import ProfileAvatar from "./profile-avatar";
import { roleLabels } from "@/lib/access";
// import Link from "next/link";

export default function UserNav() {
  const logout = useAuthStore((state) => state.reset);
  const navigate = useNavigate();
  const firstName = localStorage.getItem("firstName")!;
  const lastName = localStorage.getItem("lastName")!;
  const roles = useAuthStore((state) => state.roles);
  const labels = roleLabels(roles);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarImage src="/avatars/02.png" alt="" />
            <AvatarFallback>
              <ProfileAvatar size={100} className="bg-deepblue" />
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="z-[99998] w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {" "}
              {firstName?.toUpperCase()} {lastName.toUpperCase()}{" "}
            </p>
            <br />
            {/* <p className="text-xs leading-none text-muted-foreground">
              {email}
            </p> */}
            <p className="text-xs leading-none text-muted-foreground">
              {labels.length > 1 ? "Roles" : "Role"}: {labels.join(", ")}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* <DropdownMenuGroup>
          <DropdownMenuItem>
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup> */}
        <DropdownMenuItem onClick={() => navigate("/profile")}>
          My profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/my-demand-notices")}>
          My Demand Notices
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/change-password")}>
          Change Password
          <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          // onClick={() => navigate("/")}
          onClick={() => {
            logout();
            return useAuthStore.persist.clearStorage;
          }}
        >
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
