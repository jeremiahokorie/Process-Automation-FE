import { expect, it } from "vitest";
import { canOpen, findActivePath, getVisibleMenu } from "./access";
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
  "My Demand Notices",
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

it("opens vehicle licences by TRN_ permissions", () => {
  const citizen = user([...CITIZEN, "TRN_R", "TRN_W"]);
  expect(canOpen(citizen, "/vehicle-licence")).toBe(true);
  expect(canOpen(citizen, "/vehicle-licence/apply")).toBe(true);
  expect(canOpen(citizen, "/vehicle-licence/renew/4")).toBe(true);
  expect(canOpen(citizen, "/vehicle-licence/4")).toBe(true);
  // Everyone's licences are for staff only.
  expect(canOpen(citizen, "/vehicle-licences")).toBe(false);
  expect(menu([...CITIZEN, "TRN_R", "TRN_W"])).toEqual(CITIZEN_MENU);

  const readOnly = user(["TRN_R"]);
  expect(canOpen(readOnly, "/vehicle-licence")).toBe(true);
  expect(canOpen(readOnly, "/vehicle-licence/apply")).toBe(false);
  expect(canOpen(readOnly, "/vehicle-licence/renew/4")).toBe(false);
  expect(canOpen(user(CITIZEN), "/vehicle-licence")).toBe(false);

  expect(menu(["INSP_R", "TRN_R"])).toContain("Vehicle Licences");
  expect(menu(["TRN_R"])).not.toContain("Vehicle Licences");
});

it("offers one kind of report", () => {
  expect(menu(["REPORT_GEN"])).toContain("Reports");
  expect(menu(["REPORT_GEN"])).not.toContain("My reports");
});

it("does not decide by role name, except for super admins", () => {
  expect(menu([], "ADMIN")).toEqual([...CITIZEN_MENU, "Ward Dashboard"]);
  expect(menu([], "SUPERADMIN")).toHaveLength(21);
  expect(menu([], "GLOBALADMIN")).toHaveLength(24);
  expect(canOpen(user(["USER_R", "ROLE_R"], "ADMIN"), "/roles")).toBe(false);
  expect(canOpen(user(["SYS_CFG"], "ADMIN"), "/revenue")).toBe(false);
  expect(canOpen(user([], "SUPERADMIN"), "/revenue")).toBe(true);
});

it("opens system settings and roles to global admins only", () => {
  const everything = [
    "SYS_CFG",
    "USER_R",
    "USER_W",
    "ROLE_R",
    "ROLE_W",
    "INSP_A",
  ];
  for (const path of ["/system-settings", "/roles", "/approvals/pending"]) {
    expect(canOpen(user(everything, "ADMIN"), path)).toBe(false);
    expect(canOpen(user(everything, "SUPERADMIN"), path)).toBe(false);
    expect(canOpen(user([], "GLOBALADMIN"), path)).toBe(true);
    expect(canOpen(user([], "GLOBALADMIN", "SUPERADMIN"), path)).toBe(true);
  }
  expect(canOpen(user([]), "/System-Settings")).toBe(false);
  expect(menu([], "SUPERADMIN")).not.toContain("System Settings");
  expect(menu([], "SUPERADMIN")).not.toContain("Roles and Permission");
  expect(menu([], "GLOBALADMIN")).toContain("System Settings");
  expect(menu([], "GLOBALADMIN")).toContain("Roles and Permission");
  // Pending approvals: global admins only, though other approvals are for super admins.
  expect(menu([], "SUPERADMIN")).not.toContain("Pending approvals");
  expect(menu(everything, "OFFICER")).not.toContain("Pending approvals");
  expect(menu([], "GLOBALADMIN")).toContain("Pending approvals");
  expect(canOpen(user([], "SUPERADMIN"), "/approvals/demand-notices")).toBe(
    true,
  );
  expect(canOpen(user(everything, "OFFICER"), "/approvals/pending")).toBe(
    false,
  );
});

it("lets a global admin alone open every super-admin page", () => {
  const globalOnly = user([], "GLOBALADMIN");
  for (const path of [
    "/revenue",
    "/users",
    "/inspection",
    "/permits",
    "/wards/dashboard",
    "/lga-wards",
    "/mda",
  ]) {
    expect(canOpen(globalOnly, path)).toBe(true);
  }
  expect(menu([], "GLOBALADMIN")).toEqual(
    menu([], "SUPERADMIN", "GLOBALADMIN"),
  );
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

it("opens demand notices to staff with DN_R or DN_W, and preparing them to DN_W only", () => {
  const reader = user(["DN_R"], "OFFICER");
  const writer = user(["DN_W"], "OFFICER");
  expect(menu(["DN_R"], "OFFICER")).toEqual([
    ...CITIZEN_MENU,
    "Notices Dashboard",
    "All Notices",
  ]);
  expect(menu(["DN_W"], "OFFICER")).toContain("New Notice");
  expect(canOpen(reader, "/demand-notices/12")).toBe(true);
  expect(canOpen(reader, "/demand-notices/12/edit")).toBe(true);
  expect(canOpen(reader, "/demand-notices/new")).toBe(false);
  expect(canOpen(writer, "/demand-notices/new")).toBe(true);
  // Officers prepare notices but never approve them.
  expect(canOpen(writer, "/approvals/demand-notices")).toBe(false);
  expect(menu(["DN_W"], "OFFICER")).not.toContain("Demand Notice Approvals");
});

it("keeps citizens out of the staff demand notice pages, but not their own", () => {
  const citizen = user(CITIZEN);
  expect(canOpen(citizen, "/demand-notices")).toBe(false);
  expect(canOpen(citizen, "/demand-notices/dashboard")).toBe(false);
  expect(canOpen(citizen, "/approvals/demand-notices")).toBe(false);
  expect(canOpen(citizen, "/my-demand-notices")).toBe(true);
  expect(canOpen(citizen, "/my-demand-notices/CDN-2026-000001")).toBe(true);
});

it("opens demand notice approvals to super admins and global admins", () => {
  for (const role of ["SUPERADMIN", "GLOBALADMIN"]) {
    expect(canOpen(user([], role), "/approvals/demand-notices")).toBe(true);
    expect(menu([], role)).toContain("Demand Notice Approvals");
  }
});

it("hides menu entries it is asked to", () => {
  expect(
    getVisibleMenu(SIDENAV_ITEMS, user(CITIZEN), [
      "/my-demand-notices",
    ]).flatMap(({ menuList }) => menuList.map(({ title }) => title)),
  ).not.toContain("My Demand Notices");
});

it("highlights the most specific menu entry", () => {
  const paths = [
    "/dashboard",
    "/demand-notices",
    "/demand-notices/new",
    "/demand-notices/dashboard",
    "/my-demand-notices",
    "/approvals/demand-notices",
    "/wards/dashboard",
  ];
  expect(findActivePath("/demand-notices/new", paths)).toBe(
    "/demand-notices/new",
  );
  expect(findActivePath("/demand-notices/12/edit", paths)).toBe(
    "/demand-notices",
  );
  expect(findActivePath("/my-demand-notices/DN-2026-000001", paths)).toBe(
    "/my-demand-notices",
  );
  expect(findActivePath("/approvals/demand-notices", paths)).toBe(
    "/approvals/demand-notices",
  );
  expect(findActivePath("/wards/dashboard", paths)).toBe("/wards/dashboard");
  expect(findActivePath("/tracking/TRK-1", paths)).toBeUndefined();
});
