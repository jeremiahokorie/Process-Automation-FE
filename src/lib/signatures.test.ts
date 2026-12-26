import { describe, expect, it } from "vitest";
import {
  checkSignatureImage,
  SIGNATURE_MESSAGES,
  signatoryErrorField,
  withSignatory,
  withSignature,
} from "./signatures";

describe("checkSignatureImage", () => {
  it("accepts a PNG or JPG of 512 KB or less", () => {
    expect(
      checkSignatureImage({
        name: "s.png",
        type: "image/png",
        size: 512 * 1024,
      }),
    ).toBeNull();
    expect(
      checkSignatureImage({ name: "s.jpg", type: "image/jpeg", size: 10 }),
    ).toBeNull();
  });
  it("refuses other types", () => {
    expect(
      checkSignatureImage({ name: "s.pdf", type: "application/pdf", size: 10 }),
    ).toBe(SIGNATURE_MESSAGES.type);
    expect(
      checkSignatureImage({ name: "s.webp", type: "image/webp", size: 10 }),
    ).toBe(SIGNATURE_MESSAGES.type);
  });
  it("refuses a file over 512 KB", () => {
    expect(
      checkSignatureImage({
        name: "s.png",
        type: "image/png",
        size: 512 * 1024 + 1,
      }),
    ).toBe(SIGNATURE_MESSAGES.size);
  });
  it("goes by the name when the browser gives no type", () => {
    expect(
      checkSignatureImage({ name: "S.JPEG", type: "", size: 10 }),
    ).toBeNull();
    expect(checkSignatureImage({ name: "s.gif", type: "", size: 10 })).toBe(
      SIGNATURE_MESSAGES.type,
    );
  });
});

describe("signatoryErrorField", () => {
  it("puts each API message under its field", () => {
    expect(
      signatoryErrorField("Enter the title printed under the signature"),
    ).toBe("title");
    expect(
      signatoryErrorField("The title must be 120 characters or fewer"),
    ).toBe("title");
    expect(
      signatoryErrorField("The name must be 120 characters or fewer"),
    ).toBe("name");
    expect(signatoryErrorField("Signatory not found")).toBeNull();
  });
});

describe("withSignature", () => {
  const list = [
    {
      key: "HEALTH",
      title: "Typed",
      name: null,
      signatureUrl: null,
      updatedAt: null,
      updatedBy: null,
    },
    {
      key: "LANDS",
      title: "Lands",
      name: null,
      signatureUrl: null,
      updatedAt: null,
      updatedBy: null,
    },
  ];
  it("changes only the signature part of that card", () => {
    const next = withSignature(list, {
      key: "HEALTH",
      title: "Server title",
      signatureUrl: "/s?v=2",
      updatedAt: "2026-12-26T10:00:00",
      updatedBy: "g@x.yz",
    } as never);
    expect(next?.[0]).toEqual({
      ...list[0],
      signatureUrl: "/s?v=2",
      updatedAt: "2026-12-26T10:00:00",
      updatedBy: "g@x.yz",
    });
    expect(next?.[1]).toBe(list[1]);
  });
  it("replaces the whole card after a save", () => {
    const saved = { ...list[0], title: "Saved" };
    expect(withSignatory(list, saved)?.[0]).toBe(saved);
  });
});
