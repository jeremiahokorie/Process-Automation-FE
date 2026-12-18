import { expect, it } from "vitest";
import { groupPermissions } from "./permission-groups";

it("groups by the start of the value and keeps unknown ones", () => {
  const values = ["GR_A", "ENV_R", "SYS_CFG", "USER_R", "GRANTS_R", "COO_W"];
  const groups = groupPermissions(
    values.map((value, id) => ({ id, value, name: value, description: "" })),
  );
  expect(
    groups.map(({ title, permissions }) => [
      title,
      permissions.map(({ value }) => value),
    ]),
  ).toEqual([
    ["Environment", ["ENV_R"]],
    ["Land", ["GR_A", "COO_W"]],
    ["Users", ["USER_R"]],
    ["System", ["SYS_CFG"]],
    ["Other", ["GRANTS_R"]],
  ]);
});
