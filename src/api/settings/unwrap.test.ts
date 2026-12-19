import { expect, it } from "vitest";
import { unwrap } from "./unwrap";

it("takes data out of the API's response wrapper", () => {
  const branding = { appName: "Abia Digital", tagline: null };
  expect(
    unwrap({
      status: 200,
      message: null,
      data: branding,
      execTime: 0,
      error: [],
    }),
  ).toBe(branding);
});

it("keeps a body that isn't wrapped", () => {
  const branding = { appName: "Abia Digital", tagline: null };
  expect(unwrap(branding)).toBe(branding);
  expect(unwrap({ ok: true, message: "Connected", mode: "TEST" })).toEqual({
    ok: true,
    message: "Connected",
    mode: "TEST",
  });
  expect(unwrap(null)).toBeNull();
});
