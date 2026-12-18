import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  formatLocation,
  isLocationError,
  NO_LOCATION,
  optionalLocation,
  requiredLocation,
  requireWardWithLga,
  withOptionalLocation,
} from "./location";

const messages = (result: z.SafeParseReturnType<any, any>) =>
  result.success ? [] : result.error.issues.map(({ message }) => message);

describe("formatLocation", () => {
  it("shows ward and LGA", () => {
    expect(
      formatLocation({
        wardName: "Ariaria Market",
        localGovernmentName: "Aba North",
      }),
    ).toBe("Ariaria Market, Aba North");
  });

  it("shows a dash, never null, for older applications", () => {
    expect(
      formatLocation({
        localGovernmentId: null,
        localGovernmentName: null,
        wardId: null,
        wardName: null,
      }),
    ).toBe(NO_LOCATION);
    expect(formatLocation(undefined)).toBe(NO_LOCATION);
    expect(formatLocation({}, "Not recorded")).toBe("Not recorded");
  });
});

describe("requiredLocation", () => {
  const schema = z.object(requiredLocation("the school"));

  it("asks for both", () => {
    expect(messages(schema.safeParse({}))).toEqual([
      "Select the local government area of the school",
      "Select the ward of the school",
    ]);
    expect(
      messages(schema.safeParse({ localGovernmentId: "", wardId: "" })),
    ).toEqual([
      "Select the local government area of the school",
      "Select the ward of the school",
    ]);
  });

  it("accepts both", () => {
    expect(
      schema.safeParse({ localGovernmentId: "1", wardId: "2" }).success,
    ).toBe(true);
  });
});

describe("optional location", () => {
  const schema = z
    .object(optionalLocation)
    .superRefine(requireWardWithLga("the research site"));

  it("may be left out", () => {
    expect(schema.safeParse({}).success).toBe(true);
    expect(
      schema.safeParse({ localGovernmentId: "", wardId: "" }).success,
    ).toBe(true);
  });

  it("needs the ward once an LGA is chosen", () => {
    expect(messages(schema.safeParse({ localGovernmentId: "1" }))).toEqual([
      "Select the ward of the research site",
    ]);
  });

  it("sends both ids or neither", () => {
    expect(
      withOptionalLocation({ title: "A", localGovernmentId: "", wardId: "" }),
    ).toEqual({ title: "A" });
    expect(
      withOptionalLocation({ title: "A", localGovernmentId: "1", wardId: "2" }),
    ).toEqual({ title: "A", localGovernmentId: "1", wardId: "2" });
  });
});

describe("isLocationError", () => {
  it("recognises the API's location messages", () => {
    expect(isLocationError("The selected ward is not in Aba North")).toBe(true);
    expect(
      isLocationError("The selected local government area does not exist"),
    ).toBe(true);
    expect(isLocationError("Invalid email address")).toBe(false);
  });
});
