import { expect, it } from "vitest";
import { User } from "@/api/users/types";
import { createUserSchema, EditUserSchema } from "@/validations/user-schema";
import {
  getUserFormValues,
  toCreatePayload,
  toUpdatePayload,
} from "./user-payload";

const user: User = {
  id: 7,
  firstName: "Ada",
  lastName: "Obi",
  email: "ada@abia.gov.ng",
  phoneNumber: "0803",
  address: null,
  street: "1 Aba Rd",
  city: null,
  state: "Abia State",
  zip: null,
  nin: "123",
  roleName: "Staff",
  roles: ["STAFF"],
};
const values = getUserFormValues(user);
const account = { ...values, password: "Passw0rd!", roleId: "3" };

it("sends every profile field when editing, and never a password or role", () => {
  expect(toUpdatePayload(values)).toEqual({
    firstName: "Ada",
    lastName: "Obi",
    email: "ada@abia.gov.ng",
    phoneNumber: "0803",
    address: "",
    street: "1 Aba Rd",
    city: "",
    zip: "",
    nin: "123",
  });
});

it("leaves blank fields and the ward out when creating", () => {
  expect(toCreatePayload(account)).toEqual({
    firstName: "Ada",
    lastName: "Obi",
    email: "ada@abia.gov.ng",
    phoneNumber: "0803",
    street: "1 Aba Rd",
    nin: "123",
    password: "Passw0rd!",
    roleId: 3,
  });
  const withWard = { ...account, localGovernmentId: "1", wardId: "2" };
  expect(toCreatePayload(withWard)).toMatchObject({
    localGovernmentId: "1",
    wardId: "2",
  });
});

it("needs a ward with a local government, and both for a ward leader", () => {
  const schema = createUserSchema("9");
  const isValid = (data: object) => schema.safeParse(data).success;
  expect(isValid(account)).toBe(true);
  expect(isValid({ ...account, localGovernmentId: "1" })).toBe(false);
  expect(isValid({ ...account, roleId: "9" })).toBe(false);
  expect(
    isValid({ ...account, roleId: "9", localGovernmentId: "1", wardId: "2" }),
  ).toBe(true);
  expect(isValid({ ...account, password: "short" })).toBe(false);
});

it("edits a user without asking for a password or role", () => {
  expect(EditUserSchema.safeParse(values).success).toBe(true);
});

it("sends a locked ward as it is, whatever the form holds", () => {
  const moved = { ...values, localGovernmentId: "lg2", wardId: "w2" };
  const ward = { localGovernmentId: "lg1", wardId: "w1" };
  expect(toUpdatePayload(moved, ward)).toMatchObject(ward);
  const none = toUpdatePayload(moved, { localGovernmentId: "", wardId: "" });
  expect(none).not.toHaveProperty("wardId");
  expect(none).not.toHaveProperty("localGovernmentId");
});
