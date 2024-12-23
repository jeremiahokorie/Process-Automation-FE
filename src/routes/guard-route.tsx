import { redirect } from "react-router-dom";
import useAuthStore from "@/stores/user-store";

interface IGuardRoute {
  authorities?: string[];
}

export default function guardRoute({ authorities }: IGuardRoute) {
  // Get the authorities from the store
  const { authorities: sessionAuthorities }: { authorities: string[] } =
    useAuthStore.getState();

  // Check if authorities are provided for the route
  const areAuthoritiesRequired = !!authorities?.length;

  // Check if the user has any of the required authorities
  const permissionMatch = areAuthoritiesRequired
    ? authorities.some((perm) => sessionAuthorities.includes(perm))
    : true;

  // If the roles don't match, redirect
  if (!permissionMatch) {
    throw redirect("/dashboard");
  }
}
