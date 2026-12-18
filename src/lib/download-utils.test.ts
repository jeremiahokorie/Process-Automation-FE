import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getBlobErrorMessage } from "./api-error";
import { downloadFile, getHeaderFileName, openFile } from "./download-utils";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/lib/http-client", () => ({ default: { get } }));

const link = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
const tab = { closed: false, close: vi.fn(), location: { href: "" } };
const open = vi.fn();
const createObjectURL = vi.fn(() => "blob:file");
const revokeObjectURL = vi.fn();

const answer = (disposition?: string) => ({
  data: new Blob(["file"]),
  headers: { "content-disposition": disposition },
});
const refusal = {
  response: {
    status: 404,
    data: new Blob([JSON.stringify({ message: "No permit yet" })]),
  },
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  tab.location.href = "";
  open.mockReturnValue(tab);
  vi.stubGlobal("window", { open });
  vi.stubGlobal("document", {
    createElement: () => link,
    body: { appendChild: vi.fn() },
  });
  Object.assign(URL, { createObjectURL, revokeObjectURL });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("getHeaderFileName", () => {
  it.each([
    ['attachment; filename="report.pdf"', "report.pdf"],
    ["attachment; filename=report.csv; size=3", "report.csv"],
    [
      "attachment; filename=\"x.pdf\"; filename*=UTF-8''my%20report.pdf",
      "my report.pdf",
    ],
    ["attachment; filename=\"x.pdf\"; filename*=UTF-8''%E0%A4%A", "x.pdf"],
    ["inline", undefined],
    [undefined, undefined],
  ])("%s -> %s", (header, name) => {
    expect(getHeaderFileName(header)).toBe(name);
  });
});

describe("downloadFile", () => {
  it("uses the header's name and revokes the URL only after a delay", async () => {
    get.mockResolvedValue(answer('attachment; filename="a.xlsx"'));
    await downloadFile("/x", {
      params: { format: "EXCEL" },
      fallbackName: "b",
    });
    expect(get).toHaveBeenCalledWith("/x", {
      params: { format: "EXCEL" },
      responseType: "blob",
    });
    expect(link.download).toBe("a.xlsx");
    expect(link.click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:file");
  });

  it("prefers an explicit name, and falls back when there is no header", async () => {
    get.mockResolvedValue(answer('attachment; filename="a.pdf"'));
    await downloadFile("/x", { fileName: "TRK-1.pdf" });
    expect(link.download).toBe("TRK-1.pdf");
    get.mockResolvedValue(answer());
    await downloadFile("/x", { fallbackName: "b.pdf" });
    expect(link.download).toBe("b.pdf");
  });

  it("saves nothing on failure and leaves the API's message readable", async () => {
    get.mockRejectedValue(refusal);
    const error = await downloadFile("/x").catch((e) => e);
    expect(link.click).not.toHaveBeenCalled();
    expect(await getBlobErrorMessage(error)).toBe("No permit yet");
  });
});

describe("openFile", () => {
  it("opens the tab before the request finishes", async () => {
    get.mockResolvedValue(answer());
    const done = openFile("/x");
    expect(open).toHaveBeenCalledOnce();
    expect(tab.location.href).toBe("");
    await done;
    expect(tab.location.href).toBe("blob:file");
  });

  it("closes the tab on failure", async () => {
    get.mockRejectedValue(refusal);
    await expect(openFile("/x")).rejects.toBe(refusal);
    expect(tab.close).toHaveBeenCalledOnce();
  });

  it("saves the file when the browser blocks the tab", async () => {
    open.mockReturnValue(null);
    get.mockResolvedValue(answer());
    await openFile("/x", { fileName: "TRK-1.pdf" });
    expect(link.download).toBe("TRK-1.pdf");
    expect(link.click).toHaveBeenCalledOnce();
  });
});
