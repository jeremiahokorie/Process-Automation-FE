import { expect, it } from "vitest";
import { canOpen, getVisibleMenu } from "./access";
import SIDENAV_ITEMS from "./menu-list";

const CITIZEN = [
  "BUS_REG_R",
  "BUS_REG_W",
  "COO_R",
  "COO_W",
  "CUST_ALLOC_R",
  "CUST_ALLOC_W",
  "STAT_ALLOC_R",
  "STAT_ALLOC_W",
  "ENV_R",
  "ENV_W",
  "GR_R",
  "SVC_R",
];
const CITIZEN_MENU = [
  "Dashboard",
  "Government Services",
  "My Payments",
  "My reports",
];

const user = (permissions: string[], ...roles: string[]) => ({
  roles: roles.length ? roles : ["USER"],
  permissions,
});
const menu = (permissions: string[], ...roles: string[]) =>
  getVisibleMenu(SIDENAV_ITEMS, user(permissions, ...roles)).flatMap(
    ({ menuList }) => menuList.map(({ title }) => title),
  );

it("gives a citizen no staff menus, although they can read their own records", () => {
  expect(menu(CITIZEN)).toEqual(CITIZEN_MENU);
});

it.each([
  ["INSP_R", ["Inspection"]],
  ["INSP_W", ["Permits & Licences"]],
  ["MDA_R", ["Manage MDA"]],
  ["SYS_CFG", ["LGA and Wards", "Business Categories"]],
  ["USER_R", ["Manage Users"]],
])("%s opens %s, whatever the role is called", (permission, titles) => {
  expect(menu([permission], "ANYTHING")).toEqual([...CITIZEN_MENU, ...titles]);
});

it("needs both permissions for a list of everyone's records", () => {
  expect(menu(["INSP_R", "ENV_R"])).toContain("Manage ASEPA");
  expect(menu(["ENV_R"])).not.toContain("Manage ASEPA");
  expect(menu(["INSP_R"])).not.toContain("Manage ASEPA");
});

it("offers one kind of report", () => {
  expect(menu(["REPORT_GEN"])).toContain("Reports");
  expect(menu(["REPORT_GEN"])).not.toContain("My reports");
});

it("does not decide by role name, except for super admins", () => {
  expect(menu([], "ADMIN")).toEqual([...CITIZEN_MENU, "Ward Dashboard"]);
  expect(menu([], "SUPERADMIN")).toHaveLength(17);
  expect(canOpen(user(["USER_R", "ROLE_R"], "ADMIN"), "/roles")).toBe(false);
  expect(canOpen(user(["SYS_CFG"], "ADMIN"), "/revenue")).toBe(false);
  expect(canOpen(user([], "SUPERADMIN"), "/revenue")).toBe(true);
});

it("opens system settings to super admins only", () => {
  const everything = ["SYS_CFG", "USER_R", "USER_W", "ROLE_R", "INSP_A"];
  expect(canOpen(user(everything, "ADMIN"), "/system-settings")).toBe(false);
  expect(canOpen(user([]), "/System-Settings")).toBe(false);
  expect(canOpen(user([], "SUPERADMIN"), "/system-settings")).toBe(true);
  expect(menu(everything, "ADMIN")).not.toContain("System Settings");
  expect(menu([], "SUPERADMIN")).toContain("System Settings");
});

it("uses the rule of the most specific page", () => {
  const reader = user(["BUS_REG_R"]);
  expect(canOpen(reader, "/registered-business")).toBe(true);
  expect(canOpen(reader, "/registered-business/registration")).toBe(false);
});

it("guards sub-paths and other spellings, but not look-alikes", () => {
  expect(canOpen(user([]), "/admin/health/applications")).toBe(false);
  expect(canOpen(user([]), "/MDA/")).toBe(false);
  expect(canOpen(user([]), "/BASEPA/apply-permit")).toBe(false);
  expect(canOpen(user([]), "/users-guide")).toBe(true);
});
