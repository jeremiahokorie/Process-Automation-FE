import { Access, can, isGlobalAdmin, isSuperAdmin } from "@/lib/access";
import { SideNavItemGroup } from "@/types/type";

type Rule = (access: Access) => boolean;

const anyOf =
  (...permissions: string[]): Rule =>
  (access) =>
    can(access, ...permissions);

/**
 * Staff pages list everyone's records. Citizens hold the `_R` permissions too,
 * for their own records, so those alone must not open these pages.
 */
const staffWith =
  (permission: string): Rule =>
  (access) =>
    can(access, "INSP_R") && can(access, permission);

/** The API has no permission for ward activity: it checks the role itself. See `pages/wards/ward-scope.ts` for whose reports each role sees. */
const wardActivity: Rule = (access) =>
  isSuperAdmin(access) ||
  ["ADMIN", "WARD_LEADER", "REPRESENTATIVE"].some((role) =>
    access.roles.includes(role),
  );

/**
 * Who may open each page, in lower case. The longest match decides, and a page
 * not listed is open to everyone signed in. Keep this in step with the API, or
 * the page opens to errors.
 */
const PAGE_ACCESS: Record<string, Rule> = {
  "/registered-business": anyOf("BUS_REG_R", "BUS_REG_W"),
  "/registered-business/registration": anyOf("BUS_REG_W"),
  "/registered-business/renewal": anyOf("BUS_REG_W"),
  "/basepa": anyOf("ENV_R", "ENV_W"),
  "/basepa/apply-permit": anyOf("ENV_W"),
  "/basepa/renew-permit": anyOf("ENV_W"),
  "/apply-land": anyOf("CUST_ALLOC_R", "CUST_ALLOC_W", "COO_W"),
  "/apply-land/customary": anyOf("CUST_ALLOC_W"),
  "/apply-land/certificate-of-occupancy": anyOf("COO_W"),
  "/apply-land/statutory-allocation": anyOf("STAT_ALLOC_W"),
  "/apply-land/grand-rent": anyOf("GR_W"),
  // Ministry of Transportation. Citizens see their own licences, staff
  // everyone's on /vehicle-licences; only super admins approve.
  "/vehicle-licence": anyOf("TRN_R"),
  "/vehicle-licence/apply": anyOf("TRN_W"),
  "/vehicle-licence/renew": anyOf("TRN_W"),
  "/vehicle-licences": staffWith("TRN_R"),
  "/all-business": staffWith("BUS_REG_R"),
  "/asepa-table": staffWith("ENV_R"),
  "/ministries/cof0": staffWith("COO_R"),
  "/ministries/statutory": staffWith("STAT_ALLOC_R"),
  // Despite its path, this page lists customary applications.
  "/ministries/rent": staffWith("CUST_ALLOC_R"),
  "/inspection": anyOf("INSP_R"),
  // Officers and admins flag permits here; only super admins suspend or revoke.
  "/permits": anyOf("INSP_W", "INSP_A"),
  "/admin": anyOf("INSP_R"),
  "/wards": wardActivity,
  "/mda": anyOf("MDA_R", "MDA_W", "MDA_D"),
  "/lga-wards": anyOf("SYS_CFG"),
  "/business-categories": anyOf("SYS_CFG"),
  // Fees decide what applicants pay, so only super admins change them.
  "/revenue": isSuperAdmin,
  "/users": anyOf("USER_R"),
  // Demand notices: staff read with DN_R and prepare, issue and serve with DN_W.
  // Payers see their own on /my-demand-notices, which is open to everyone.
  "/demand-notices": anyOf("DN_R", "DN_W"),
  "/demand-notices/new": anyOf("DN_W"),
  // Approving notices, reductions and enforcement, and deciding objections.
  "/approvals": isSuperAdmin,
  // Paid applications waiting for a decision, and the one-step override.
  "/approvals/pending": isGlobalAdmin,
  // Creating and changing roles and permissions, and branding and the payment
  // provider's keys, are for global admins only.
  "/roles": isGlobalAdmin,
  "/system-settings": isGlobalAdmin,
};

export function canOpen(access: Access, pathname: string): boolean {
  // The router ignores case, so "/MDA" opens the same page.
  const path = pathname.toLowerCase();
  const [page] = Object.keys(PAGE_ACCESS)
    .filter((key) => path === key || path.startsWith(`${key}/`))
    .sort((a, b) => b.length - a.length);
  return !page || PAGE_ACCESS[page](access);
}

/**
 * The menu groups with only the pages this user may open. `hide` leaves out
 * pages that are open but not worth showing, such as an empty list.
 */
export function getVisibleMenu(
  groups: SideNavItemGroup[],
  access: Access,
  hide: string[] = [],
): SideNavItemGroup[] {
  return groups
    .map((group) => ({
      ...group,
      menuList: group.menuList.filter(({ path }) =>
        hide.includes(path)
          ? false
          : path === "/reports"
            ? // "My reports" for applicants, "Reports" for those who see everyone's.
              (group.title === "Users") !== can(access, "REPORT_GEN")
            : canOpen(access, path),
      ),
    }))
    .filter(({ menuList }) => menuList.length > 0);
}

/**
 * The menu path to highlight: the longest one that is the page or a folder
 * above it, so "/demand-notices/new" lights "New Notice", not "All Notices".
 */
export function findActivePath(
  pathname: string,
  paths: string[],
): string | undefined {
  const path = pathname.toLowerCase();
  return paths
    .filter((menuPath) => {
      const key = menuPath.toLowerCase();
      return path === key || path.startsWith(`${key}/`);
    })
    .sort((a, b) => b.length - a.length)[0];
}
