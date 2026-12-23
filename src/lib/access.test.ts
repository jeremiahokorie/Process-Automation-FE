import { describe, expect, it } from "vitest";
import {
  can,
  canManageAccount,
  canManageRole,
  isGlobalAdmin,
  isSuperAdmin,
  roleLabels,
} from "./access";

const as = (...roles: string[]) => ({ roles, permissions: [] as string[] });
const globalOnly = as("GLOBALADMIN");
const globalAndSuper = as("GLOBALADMIN", "SUPERADMIN");
const superAdmin = as("SUPERADMIN");
const admin = { roles: ["ADMIN"], permissions: ["USER_R", "USER_W", "ROLE_R"] };

describe("isSuperAdmin and can", () => {
  it("let a global admin pass every super admin check, with or without SUPERADMIN", () => {
    for (const access of [globalOnly, globalAndSuper]) {
      expect(isGlobalAdmin(access)).toBe(true);
      expect(isSuperAdmin(access)).toBe(true);
      expect(can(access, "ANY_PERMISSION")).toBe(true);
    }
  });

  it("do not make a super admin a global admin", () => {
    expect(isSuperAdmin(superAdmin)).toBe(true);
    expect(isGlobalAdmin(superAdmin)).toBe(false);
    expect(isSuperAdmin(admin)).toBe(false);
    expect(can(admin, "USER_W")).toBe(true);
    expect(can(admin, "SYS_CFG")).toBe(false);
  });
});

describe("canManageRole", () => {
  it("leaves the top roles to global admins", () => {
    for (const role of ["GLOBALADMIN", "SUPERADMIN"]) {
      expect(canManageRole(globalOnly, role)).toBe(true);
      expect(canManageRole(superAdmin, role)).toBe(false);
      expect(canManageRole(admin, role)).toBe(false);
    }
  });

  it("lets super admins manage every other role, and nobody else", () => {
    expect(canManageRole(superAdmin, "ADMIN")).toBe(true);
    expect(canManageRole(globalOnly, "STAFF")).toBe(true);
    expect(canManageRole(admin, "STAFF")).toBe(false);
  });
});

describe("canManageAccount", () => {
  const top = { roles: ["SUPERADMIN"] };
  const globalTarget = { roles: ["GLOBALADMIN", "SUPERADMIN"] };
  const staff = { roles: ["STAFF"] };

  it("leaves top admin accounts to global admins", () => {
    expect(canManageAccount(superAdmin, top, false)).toBe(false);
    expect(canManageAccount(superAdmin, globalTarget, false)).toBe(false);
    expect(canManageAccount(globalOnly, top, false)).toBe(true);
    expect(canManageAccount(globalAndSuper, globalTarget, false)).toBe(true);
  });

  it("lets super admins manage other accounts, and anyone their own", () => {
    expect(canManageAccount(superAdmin, staff, false)).toBe(true);
    expect(canManageAccount(superAdmin, { roles: null }, false)).toBe(true);
    expect(canManageAccount(superAdmin, top, true)).toBe(true);
    expect(canManageAccount(admin, staff, false)).toBe(false);
    expect(canManageAccount(admin, staff, true)).toBe(true);
  });
});

describe("roleLabels", () => {
  it("shows a global admin who keeps SUPERADMIN as Global Admin only", () => {
    expect(roleLabels(["SUPERADMIN", "GLOBALADMIN"])).toEqual(["Global Admin"]);
    expect(roleLabels(["GLOBALADMIN"])).toEqual(["Global Admin"]);
  });

  it("puts top roles first and names the rest readably", () => {
    expect(roleLabels(["STAFF", "SUPERADMIN"])).toEqual([
      "Super Admin",
      "Staff",
    ]);
    expect(roleLabels(["WARD_LEADER", "FIELD_OFFICER"])).toEqual([
      "Ward Leader",
      "Field Officer",
    ]);
    expect(roleLabels(["ADMIN", "ADMIN"])).toEqual(["Admin"]);
  });
});
