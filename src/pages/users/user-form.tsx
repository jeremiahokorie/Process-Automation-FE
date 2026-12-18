import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Copy, KeyRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import useMutateRegisterByAmdin from "@/api/authentication/use-mutate-register-admin";
import useGetLgaWards from "@/api/lga/use-get-lga-wards";
import useGetLocalGovernments from "@/api/lga/use-get-local-governments";
import QueryKeys from "@/api/query-keys";
import useGetRoles from "@/api/roles/use-get-roles";
import { User } from "@/api/users/types";
import { Button } from "@/components/ui/button";
import { PasswordField, SelectField, TextField } from "@/components/ui/forms";
import { getErrorMessage } from "@/lib/api-error";
import { getTokenEmail } from "@/lib/auth-token";
import copyText from "@/lib/copy-text";
import generatePassword from "@/lib/generate-password";
import useAccess from "@/hooks/use-access";
import useAuthStore from "@/stores/user-store";
import { RequestMethod } from "@/types/enum";
import {
  createUserSchema,
  EditUserSchema,
  NO_LGA,
  UserInputs,
} from "@/validations/user-schema";
import { NewAccount } from "./account-created";
import {
  getUserFormValues,
  toCreatePayload,
  toUpdatePayload,
} from "./user-payload";

const toOptions = (items: { id: string | number; name: string }[] = []) =>
  items.map(({ id, name }) => ({ value: String(id), label: name }));

interface IProps {
  /** The user to edit; without one the form creates an account. */
  user?: User;
  /** Only when creating. */
  onCreated?: (account: NewAccount) => void;
  onClose: () => void;
}

export default function UserForm({ user, onCreated, onClose }: IProps) {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const logout = useAuthStore((state) => state.reset);
  const [showPassword, setShowPassword] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState("");
  const { access, isSuperAdmin } = useAccess();
  const ownWard = {
    localGovernmentId: useAuthStore((state) => state.localGovernmentId),
    localGovernmentName: useAuthStore((state) => state.localGovernmentName),
    wardId: useAuthStore((state) => state.wardId),
    wardName: useAuthStore((state) => state.wardName),
  };
  const isOwn = !!user && user.email.toLowerCase() === getTokenEmail(token);
  // Only a super admin may move a ward leader or representative.
  const isWardLocked =
    isOwn &&
    !isSuperAdmin &&
    access.roles.some((role) =>
      ["WARD_LEADER", "REPRESENTATIVE"].includes(role),
    );

  // Only super admins create accounts; the roles are refused to everyone else.
  const { data: roles } = useGetRoles(!user);
  const findRoleId = (value: string) => {
    const id = roles?.find((role) => role.value === value)?.id;
    return id === undefined ? undefined : String(id);
  };
  const roleOptions = useMemo(
    // Citizens register themselves.
    () => toOptions(roles?.filter(({ value }) => value !== "USER")),
    [roles],
  );

  const { control, handleSubmit, watch, setValue, getValues } =
    useForm<UserInputs>({
      resolver: zodResolver(
        user ? EditUserSchema : createUserSchema(findRoleId("WARD_LEADER")),
      ),
      defaultValues: getUserFormValues(user),
    });

  const lgaId = watch("localGovernmentId");
  const hasLga = lgaId !== NO_LGA;
  const { data: lgas } = useGetLocalGovernments();
  const { data: wards } = useGetLgaWards(hasLga ? lgaId : undefined);
  useEffect(() => {
    // A ward belongs to one local government.
    setValue("wardId", "");
  }, [lgaId, setValue]);

  const { mutate: saveUser, isPending } = useMutateRegisterByAmdin();

  const refreshUsers = () => {
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_USERS] });
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_ALL_USERS] });
  };

  const onError = (err: any) => {
    setIsConfirming(false);
    setError(getErrorMessage(err, "Could not save this user."));
  };

  const create = (data: UserInputs) =>
    saveUser(
      {
        requestMethod: RequestMethod.POST,
        requestPayload: toCreatePayload(data),
      },
      {
        onSuccess: () => {
          refreshUsers();
          onCreated?.({ email: data.email, password: data.password });
        },
        onError,
      },
    );

  const update = (id: number, data: UserInputs) =>
    saveUser(
      {
        requestMethod: RequestMethod.PUT,
        requestPayload: toUpdatePayload(
          data,
          isWardLocked ? ownWard : undefined,
        ),
        id,
      },
      {
        onSuccess: () => {
          onClose();
          if (isOwn && data.email.toLowerCase() !== getTokenEmail(token)) {
            // The token still names the old email, so the API no longer knows it.
            toast.success("Your email was changed. Sign in with the new one.");
            logout();
            return;
          }
          if (isOwn) {
            // The header reads the signed-in user's name from here.
            localStorage.setItem("firstName", data.firstName);
            localStorage.setItem("lastName", data.lastName);
          }
          toast.success("User updated");
          refreshUsers();
        },
        onError,
      },
    );

  const processForm = (data: UserInputs) => {
    setError("");
    if (user) {
      update(user.id, data);
    } else if (data.roleId === findRoleId("SUPERADMIN") && !isConfirming) {
      setIsConfirming(true);
    } else {
      create(data);
    }
  };

  const textField = (name: keyof UserInputs, label: string) => (
    <div>
      <TextField
        name={name}
        label={label}
        control={control}
        className="text-black"
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit(processForm)} className="p-5">
      {/* Hidden, not removed, so that going back keeps the values. */}
      <div className={isConfirming ? "hidden" : "space-y-4"}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {textField("firstName", "First name")}
          {textField("lastName", "Last name")}
          {textField("email", "Email")}
          {textField("phoneNumber", "Phone number (optional)")}
          {!user && (
            <>
              <div>
                <SelectField
                  name="roleId"
                  label="Role"
                  control={control}
                  options={roleOptions}
                  placeholder="Choose a role"
                />
              </div>
              <div>
                <PasswordField
                  name="password"
                  label="Default password"
                  control={control}
                  showPassword={showPassword}
                  onIconClick={() => setShowPassword(!showPassword)}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="text-black"
                />
                <div className="mt-2 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    label="Generate"
                    icon={KeyRound}
                    onClick={() =>
                      setValue("password", generatePassword(), {
                        shouldValidate: true,
                      })
                    }
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    label="Copy"
                    icon={Copy}
                    disabled={!watch("password")}
                    onClick={() =>
                      copyText(getValues("password"), "Password copied")
                    }
                  />
                </div>
              </div>
            </>
          )}
          {textField("street", "Street (optional)")}
          {textField("city", "City (optional)")}
          {textField("zip", "Zip (optional)")}
          {textField("nin", "NIN (optional)")}
          {isWardLocked ? (
            <div className="sm:col-span-2">
              <p className="text-sm font-medium">Local government and ward</p>
              <p className="text-sm text-slate-600">
                {ownWard.wardName
                  ? `${ownWard.wardName}, ${ownWard.localGovernmentName}`
                  : "None"}
                . Only a super admin can change these.
              </p>
            </div>
          ) : (
            <>
              <div>
                <SelectField
                  name="localGovernmentId"
                  label="Local government"
                  control={control}
                  options={[
                    { value: NO_LGA, label: user ? "Keep current" : "None" },
                    ...toOptions(lgas),
                  ]}
                />
              </div>
              {hasLga && (
                <div>
                  <SelectField
                    key={lgaId}
                    name="wardId"
                    label="Ward"
                    control={control}
                    options={toOptions(wards)}
                    placeholder="Choose a ward"
                  />
                </div>
              )}
            </>
          )}
        </div>
        {textField("address", "Address (optional)")}
      </div>

      {isConfirming && (
        <div role="alert" className="space-y-2">
          <p className="font-medium">Create a super admin?</p>
          <p className="text-sm text-slate-600">
            {getValues("firstName")} {getValues("lastName")} (
            {getValues("email")}) will have full control of the portal,
            including every user, role and approval.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between gap-10">
        <Button
          type="button"
          label={isConfirming ? "Back" : "Close"}
          variant="outline"
          size="lg"
          disabled={isPending}
          onClick={isConfirming ? () => setIsConfirming(false) : onClose}
        />
        <Button
          type="submit"
          label={
            isConfirming
              ? "Create super admin"
              : user
                ? "Save changes"
                : "Create account"
          }
          className="bg-green-700 px-8 text-white hover:bg-green-700"
          isLoading={isPending}
          disabled={isPending || (!user && !roles)}
        />
      </div>
    </form>
  );
}
