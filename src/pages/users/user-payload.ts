import { User, UserPayload } from "@/api/users/types";
import { NO_LGA, UserInputs } from "@/validations/user-schema";

const PROFILE_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "phoneNumber",
  "address",
  "street",
  "city",
  "zip",
  "nin",
] as const;

export const getUserFormValues = (user?: User): UserInputs => ({
  ...(Object.fromEntries(
    PROFILE_FIELDS.map((field) => [field, user?.[field] ?? ""]),
  ) as Pick<UserInputs, (typeof PROFILE_FIELDS)[number]>),
  // The user list does not say which ward someone has.
  localGovernmentId: NO_LGA,
  wardId: "",
  password: "",
  roleId: "",
});

const getWard = ({ localGovernmentId, wardId }: UserInputs) =>
  localGovernmentId === NO_LGA ? {} : { localGovernmentId, wardId };

/** A ward the user may not change, sent as it is. */
export interface LockedWard {
  localGovernmentId: string;
  wardId: string;
}

/** Every profile field, blank ones included: the API saves what it gets. */
export const toUpdatePayload = (
  data: UserInputs,
  lockedWard?: LockedWard,
): UserPayload => ({
  ...(Object.fromEntries(
    PROFILE_FIELDS.map((field) => [field, data[field]]),
  ) as unknown as UserPayload),
  ...(lockedWard
    ? lockedWard.localGovernmentId && lockedWard.wardId
      ? {
          localGovernmentId: lockedWard.localGovernmentId,
          wardId: lockedWard.wardId,
        }
      : {}
    : getWard(data)),
});

/** Blank optional fields are left out. */
export const toCreatePayload = (data: UserInputs): UserPayload => ({
  ...(Object.fromEntries(
    PROFILE_FIELDS.filter((field) => data[field]).map((field) => [
      field,
      data[field],
    ]),
  ) as unknown as UserPayload),
  ...getWard(data),
  password: data.password,
  roleId: Number(data.roleId),
});
