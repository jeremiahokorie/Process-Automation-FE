import { describe, expect, it } from "vitest";
import { Permission, Role } from "@/api/roles/types";
import {
  missingFrom,
  permissionsOf,
  rolesWith,
  userPermission,
} from "./role-permissions";

const p = (id: number, name: string): Permission => ({
  id,
  name,
  value: name.toUpperCase(),
  description: null,
});
const PERMS = [p(1, "Read inspections"), p(2, "Approve"), p(3, "Create users")];
const r = (
  id: number,
  value: string,
  permissionIds: number[] | null,
): Role => ({
  id,
  name: value,
  value,
  description: null,
  permissionIds,
});
const STAFF = r(1, "STAFF", [1]);
const OFFICER = r(2, "OFFICER", [1, 2]);
const USER = r(3, "USER", null);
const SUPER = r(4, "SUPERADMIN", []);
const GLOBAL = r(5, "GLOBALADMIN", null);
const ROLES = [STAFF, OFFICER, USER, SUPER, GLOBAL];

describe("permissionsOf and missingFrom", () => {
  it("lists a role's permissions by name, and the rest", () => {
    expect(permissionsOf(OFFICER, PERMS).map(({ id }) => id)).toEqual([2, 1]);
    expect(missingFrom(OFFICER, PERMS).map(({ id }) => id)).toEqual([3]);
    expect(permissionsOf(USER, PERMS)).toEqual([]);
    expect(missingFrom(USER, PERMS)).toHaveLength(3);
  });

  it("gives top roles every permission and nothing to add", () => {
    for (const role of [SUPER, GLOBAL]) {
      expect(permissionsOf(role, PERMS)).toHaveLength(3);
      expect(missingFrom(role, PERMS)).toEqual([]);
    }
  });
});

describe("rolesWith", () => {
  it("finds the roles holding a permission, top roles included", () => {
    expect(rolesWith(2, ROLES).map(({ value }) => value)).toEqual([
      "OFFICER",
      "SUPERADMIN",
      "GLOBALADMIN",
    ]);
  });
});

describe("userPermission", () => {
  it("says which of the user's roles give it", () => {
    const result = userPermission(["staff", "OFFICER"], 1, ROLES);
    expect(result.grantedBy.map(({ value }) => value)).toEqual([
      "STAFF",
      "OFFICER",
    ]);
    expect(result.canBeGrantedBy).toEqual([]);
  });

  it("offers roles that would give it, never a top role", () => {
    const result = userPermission(["USER"], 2, ROLES);
    expect(result.grantedBy).toEqual([]);
    expect(result.canBeGrantedBy.map(({ value }) => value)).toEqual([
      "OFFICER",
    ]);
  });

  it("counts a top role as giving everything", () => {
    expect(
      userPermission(["SUPERADMIN"], 3, ROLES).grantedBy.map(
        ({ value }) => value,
      ),
    ).toEqual(["SUPERADMIN"]);
  });

  it("offers nothing when no role has the permission", () => {
    expect(userPermission(["USER"], 3, ROLES).canBeGrantedBy).toEqual([]);
  });
});
