import { describe, expect, it, vi } from "vitest";
import {
  appendDeclaration,
  DECLARATION_MESSAGES,
  declarationErrorField,
  declarationParagraphs,
  showDeclarationError,
} from "./declaration";
import { DeclarationSchema } from "@/validations/declaration-schema";

const firstError = (values: unknown) => {
  const result = DeclarationSchema.safeParse(values);
  if (result.success) return null;
  return Object.fromEntries(
    Object.entries(result.error.formErrors.fieldErrors).map(([k, v]) => [
      k,
      v?.[0],
    ]),
  );
};

describe("DeclarationSchema", () => {
  const ok = "I am applying to register my school in Aba.";

  it("accepts a description of 20+ characters and a ticked box, trimmed", () => {
    const result = DeclarationSchema.parse({
      description: `  ${ok}  `,
      declarationAccepted: true,
    });
    expect(result).toEqual({ description: ok, declarationAccepted: true });
  });

  it("refuses an empty or blank description with the empty message", () => {
    expect(firstError({ description: "", declarationAccepted: true })).toEqual({
      description: DECLARATION_MESSAGES.descriptionEmpty,
    });
    expect(
      firstError({ description: "    ", declarationAccepted: true }),
    ).toEqual({ description: DECLARATION_MESSAGES.descriptionEmpty });
  });

  it("counts length after trimming", () => {
    expect(
      firstError({
        description: "  short text here  ",
        declarationAccepted: true,
      }),
    ).toEqual({ description: DECLARATION_MESSAGES.descriptionShort });
    expect(DECLARATION_MESSAGES.descriptionShort).toBe(
      "Describe what you are applying for in at least 20 characters",
    );
  });

  it("refuses more than 2000 characters", () => {
    expect(
      firstError({ description: "x".repeat(2001), declarationAccepted: true }),
    ).toEqual({ description: DECLARATION_MESSAGES.descriptionLong });
    expect(
      firstError({ description: "x".repeat(2000), declarationAccepted: true }),
    ).toBeNull();
  });

  it("requires the box to be ticked", () => {
    for (const declarationAccepted of [false, undefined]) {
      expect(firstError({ description: ok, declarationAccepted })).toEqual({
        declarationAccepted:
          "Confirm the declaration and indemnity before you submit",
      });
    }
  });
});

describe("declarationParagraphs", () => {
  it("splits on blank lines and keeps single line breaks", () => {
    expect(
      declarationParagraphs("One\nstill one\n\nTwo\r\n\r\n  \n\nThree"),
    ).toEqual(["One\nstill one", "Two", "Three"]);
  });
});

describe("declarationErrorField", () => {
  it("maps each API message to its field", () => {
    expect(declarationErrorField("Describe what you are applying for")).toBe(
      "description",
    );
    expect(
      declarationErrorField(
        "Describe what you are applying for in at least 20 characters",
      ),
    ).toBe("description");
    expect(
      declarationErrorField("The description must be 2000 characters or fewer"),
    ).toBe("description");
    expect(
      declarationErrorField(
        "Confirm the declaration and indemnity before you submit",
      ),
    ).toBe("declarationAccepted");
    expect(declarationErrorField("Select the ward")).toBeNull();
  });
});

describe("showDeclarationError", () => {
  const apiError = (message: string) => ({
    response: { status: 400, data: { status: 400, message } },
  });

  it("puts the API's message under the field", () => {
    const setError = vi.fn();
    const message = "Confirm the declaration and indemnity before you submit";
    expect(showDeclarationError(apiError(message), setError)).toBe(true);
    expect(setError).toHaveBeenCalledWith(
      "declarationAccepted",
      { type: "server", message },
      { shouldFocus: true },
    );
  });

  it("leaves other errors to the form", () => {
    const setError = vi.fn();
    expect(showDeclarationError(apiError("Select the ward"), setError)).toBe(
      false,
    );
    expect(showDeclarationError(new Error("offline"), setError)).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});

describe("appendDeclaration", () => {
  it("adds both as form fields, the description trimmed", () => {
    const formData = new FormData();
    appendDeclaration(formData, {
      description: "  Planning a new house  ",
      declarationAccepted: true,
    });
    expect(formData.get("description")).toBe("Planning a new house");
    expect(formData.get("declarationAccepted")).toBe("true");
  });
});
