import { afterEach, expect, it, vi } from "vitest";
import generatePassword from "./generate-password";

afterEach(() => vi.restoreAllMocks());

it("makes a different 12-character password each time, from secure randomness", () => {
  const random = vi.spyOn(crypto, "getRandomValues");
  const passwords = Array.from({ length: 200 }, generatePassword);
  expect(new Set(passwords).size).toBe(200);
  passwords.forEach((password) => expect(password).toMatch(/^[^0O1lI\s]{12}$/));
  expect(random).toHaveBeenCalled();
});
