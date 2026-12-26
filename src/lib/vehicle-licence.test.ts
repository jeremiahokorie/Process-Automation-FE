import { describe, expect, it } from "vitest";
import {
  categoryLabel,
  checkDocument,
  expiryState,
  isAlreadyLicensed,
  licenceActions,
  normalisePlate,
  serverErrorFields,
  toMultipart,
  withoutBlanks,
} from "./vehicle-licence";

const MB = 1024 * 1024;

describe("checkDocument", () => {
  it("accepts a PDF, JPG or PNG of 1 MB or less", () => {
    expect(
      checkDocument(
        { name: "a.pdf", type: "application/pdf", size: MB },
        "Proof of ownership",
      ),
    ).toBeNull();
    expect(
      checkDocument({ name: "a.png", type: "image/png", size: 10 }, "X"),
    ).toBeNull();
  });
  it("refuses other types with the API's message", () => {
    expect(
      checkDocument(
        { name: "a.docx", type: "application/msword", size: 10 },
        "Proof of ownership",
      ),
    ).toBe("Proof of ownership must be a PDF, JPG or PNG file.");
  });
  it("refuses a file over 1 MB", () => {
    expect(
      checkDocument(
        { name: "a.pdf", type: "application/pdf", size: MB + 1 },
        "Insurance certificate",
      ),
    ).toBe("Insurance certificate must be 1 MB or smaller.");
  });
  it("goes by the name when the browser gives no type", () => {
    expect(
      checkDocument({ name: "scan.JPEG", type: "", size: 10 }, "X"),
    ).toBeNull();
    expect(
      checkDocument({ name: "scan.heic", type: "", size: 10 }, "X"),
    ).not.toBeNull();
  });
});

describe("expiryState", () => {
  const today = new Date("2026-12-26T12:00:00");
  it("uses the API's expired flag", () => {
    expect(expiryState({ status: "APPROVED", expired: true }, today)).toBe(
      "expired",
    );
  });
  it("marks one expiring within 30 days", () => {
    expect(
      expiryState(
        { status: "APPROVED", expiresAt: "2027-01-20T00:00:00" },
        today,
      ),
    ).toBe("soon");
    expect(
      expiryState(
        { status: "APPROVED", expiresAt: "2027-02-20T00:00:00" },
        today,
      ),
    ).toBeNull();
  });
  it("ignores licences that are not approved", () => {
    expect(
      expiryState(
        { status: "PENDING", expiresAt: "2027-01-01T00:00:00" },
        today,
      ),
    ).toBeNull();
  });
});

describe("serverErrorFields", () => {
  it("finds the field a message names", () => {
    expect(serverErrorFields("Enter the plate number")).toEqual([
      "plateNumber",
    ]);
    expect(serverErrorFields("Choose the vehicle category")).toEqual([
      "vehicleCategory",
    ]);
    expect(
      serverErrorFields("Enter the year of manufacture, between 1950 and 2027"),
    ).toEqual(["yearOfManufacture"]);
    expect(
      serverErrorFields("The seating capacity must be between 1 and 100"),
    ).toEqual(["seatingCapacity"]);
  });
  it("finds every document a missing-documents message lists", () => {
    expect(
      serverErrorFields(
        "Upload the insurance certificate, owner's passport photograph.",
      ),
    ).toEqual(["insuranceCertificate", "passportPhoto"]);
  });
  it("finds the document a file message is about", () => {
    expect(
      serverErrorFields("Proof of ownership must be a PDF, JPG or PNG file."),
    ).toEqual(["proofOfOwnership"]);
  });
  it("returns nothing for other messages", () => {
    expect(
      serverErrorFields(
        "Confirm the declaration and indemnity before you submit",
      ),
    ).toEqual([]);
  });
});

describe("licenceActions", () => {
  const citizen = {
    canWrite: true,
    isOfficer: false,
    canReject: false,
    isSuperAdmin: false,
    isOwnerView: true,
  };
  const officer = {
    canWrite: true,
    isOfficer: true,
    canReject: true,
    isSuperAdmin: false,
    isOwnerView: false,
  };
  const superAdmin = { ...officer, isSuperAdmin: true };

  it("offers Pay only while unpaid and pending", () => {
    expect(
      licenceActions({ status: "PENDING", isPayed: false }, citizen).pay,
    ).toBe(true);
    expect(
      licenceActions({ status: "PENDING", isPayed: true }, citizen).pay,
    ).toBe(false);
  });
  it("offers Renew when approved, urgent when expiring", () => {
    const a = licenceActions(
      {
        status: "APPROVED",
        isPayed: true,
        licenceNumber: "MOT-CVL-1",
        expired: true,
      },
      citizen,
    );
    expect(a.renew && a.renewUrgent && a.download).toBe(true);
  });
  it("keeps the download while a renewal waits", () => {
    expect(
      licenceActions(
        { status: "PENDING", isPayed: true, licenceNumber: "MOT-CVL-1" },
        citizen,
      ).download,
    ).toBe(true);
    expect(
      licenceActions({ status: "PENDING", isPayed: true }, citizen).download,
    ).toBe(false);
  });
  it("offers Apply again after a rejection", () => {
    expect(licenceActions({ status: "REJECTED" }, citizen).applyAgain).toBe(
      true,
    );
  });
  it("lets officers review a paid pending licence, and only super admins approve a reviewed one", () => {
    expect(
      licenceActions({ status: "PENDING", isPayed: true }, officer).review,
    ).toBe(true);
    expect(
      licenceActions({ status: "PENDING", isPayed: false }, officer).review,
    ).toBe(false);
    expect(
      licenceActions({ status: "REVIEWED", isPayed: true }, officer).approve,
    ).toBe(false);
    expect(
      licenceActions({ status: "REVIEWED", isPayed: true }, superAdmin).approve,
    ).toBe(true);
  });
  it("gives staff no owner actions and lets TRN_A reject undecided licences", () => {
    const a = licenceActions({ status: "REJECTED" }, officer);
    expect(a.applyAgain || a.pay || a.renew).toBe(false);
    expect(licenceActions({ status: "UNDER_REVIEW" }, officer).reject).toBe(
      true,
    );
    expect(licenceActions({ status: "APPROVED" }, officer).reject).toBe(false);
  });
});

describe("helpers", () => {
  it("normalises plates as the API stores them", () => {
    expect(normalisePlate(" abc 123 xy ")).toBe("ABC123XY");
  });
  it("labels categories", () => {
    expect(categoryLabel("TRICYCLE")).toBe("Tricycle (keke)");
  });
  it("recognises the already-licensed conflict", () => {
    expect(
      isAlreadyLicensed(
        "This vehicle is already licensed (MOT-CVL-000012). Renew the licence instead",
      ),
    ).toBe(true);
  });
  it("drops blank optional values", () => {
    expect(withoutBlanks({ a: " x ", b: "  ", c: undefined, d: 3 })).toEqual({
      a: "x",
      d: 3,
    });
  });
  it("sends the form as a JSON data part and one part per document", async () => {
    const file = new File(["x"], "i.pdf", { type: "application/pdf" });
    const body = toMultipart(
      { plateNumber: "ABC" },
      { insuranceCertificate: file, passportPhoto: undefined },
    );
    const data = body.get("data") as Blob;
    expect(data.type).toBe("application/json");
    expect(JSON.parse(await data.text())).toEqual({ plateNumber: "ABC" });
    expect((body.get("insuranceCertificate") as File).name).toBe("i.pdf");
    expect(body.has("passportPhoto")).toBe(false);
  });
});
