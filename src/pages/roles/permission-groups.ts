import { Permission } from "@/api/roles/types";

const GROUPS: [title: string, prefixes: string[]][] = [
  ["Business", ["BUS_REG"]],
  ["Environment", ["ENV"]],
  ["Land", ["COO", "CUST_ALLOC", "STAT_ALLOC", "GR"]],
  ["Inspections", ["INSP"]],
  ["Ministries", ["MDA", "SVC"]],
  ["Users", ["USER", "ROLE"]],
  ["System", ["SYS_CFG", "DASH_ACCESS", "REPORT_GEN", "AUDIT_LOGS"]],
];
const OTHER = "Other";

const getTitle = (value: string | null) =>
  GROUPS.find(([, prefixes]) =>
    prefixes.some(
      (prefix) => value === prefix || value?.startsWith(`${prefix}_`),
    ),
  )?.[0] ?? OTHER;

/** Permissions by area, from the start of their value. Empty groups are left out. */
export const groupPermissions = (permissions: Permission[]) =>
  [...GROUPS.map(([title]) => title), OTHER]
    .map((title) => ({
      title,
      permissions: permissions.filter(({ value }) => getTitle(value) === title),
    }))
    .filter((group) => group.permissions.length > 0);
