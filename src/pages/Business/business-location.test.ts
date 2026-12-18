import { describe, expect, it } from "vitest";
import {
  formatCategory,
  formatLocation,
  NOT_RECORDED,
  toSortedOptions,
} from "./business-location";

describe("formatLocation", () => {
  it("shows ward and LGA", () => {
    expect(
      formatLocation({ wardName: "Ward 3", localGovernmentName: "Aba South" }),
    ).toBe("Ward 3, Aba South");
  });

  it("shows the LGA alone when no ward was recorded", () => {
    expect(formatLocation({ localGovernmentName: "Ohafia" })).toBe("Ohafia");
  });

  it("says Not recorded for older businesses", () => {
    expect(formatLocation({ wardName: null, localGovernmentName: null })).toBe(
      NOT_RECORDED,
    );
    expect(formatLocation(undefined)).toBe(NOT_RECORDED);
  });
});

describe("formatCategory", () => {
  it("shows the category or Not recorded", () => {
    expect(formatCategory({ businessTypeName: "Retail" })).toBe("Retail");
    expect(formatCategory({ businessTypeName: null })).toBe(NOT_RECORDED);
  });
});

describe("toSortedOptions", () => {
  it("sorts by name and makes ids strings", () => {
    expect(
      toSortedOptions([
        { id: 2, name: "Umuahia North" },
        { id: 1, name: "Aba South" },
      ]),
    ).toEqual([
      { value: "1", label: "Aba South" },
      { value: "2", label: "Umuahia North" },
    ]);
  });
});
