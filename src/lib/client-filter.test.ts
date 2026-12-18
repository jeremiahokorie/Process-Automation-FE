import { describe, expect, it } from "vitest";
import { matchesSearch, paginate } from "./client-filter";

type Row = { name: string; status: string; ref?: string | null };
const fields = [(r: Row) => r.name, (r: Row) => r.status, (r: Row) => r.ref];
const row: Row = { name: "Green Farms Ltd", status: "UNDER_REVIEW", ref: null };

describe("matchesSearch", () => {
  it("matches every row when the search is blank", () => {
    expect(matchesSearch(row, "   ", fields)).toBe(true);
  });

  it("ignores case and extra spaces", () => {
    expect(matchesSearch(row, "  green   FARMS ", fields)).toBe(true);
  });

  it("needs every word, in any field", () => {
    expect(matchesSearch(row, "farms review", fields)).toBe(true);
    expect(matchesSearch(row, "farms approved", fields)).toBe(false);
  });

  it("treats underscores as spaces and skips empty fields", () => {
    expect(matchesSearch(row, "under review", fields)).toBe(true);
    expect(matchesSearch(row, "null", fields)).toBe(false);
  });
});

describe("paginate", () => {
  it("returns one page", () => {
    expect(paginate([1, 2, 3, 4, 5], 1, 2)).toEqual([3, 4]);
    expect(paginate([1, 2, 3], 2, 2)).toEqual([]);
  });
});
