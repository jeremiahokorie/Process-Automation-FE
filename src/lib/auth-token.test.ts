import { expect, it } from "vitest";
import { getTokenPermissions } from "./auth-token";

const token = (claims: object) => `x.${btoa(JSON.stringify(claims))}.x`;

it("reads permissions, and finds none in an older or broken token", () => {
  expect(getTokenPermissions(token({ permissions: ["INSP_R"] }))).toEqual([
    "INSP_R",
  ]);
  expect(getTokenPermissions(token({ roles: ["USER"] }))).toEqual([]);
  expect(getTokenPermissions("not a token")).toEqual([]);
});
