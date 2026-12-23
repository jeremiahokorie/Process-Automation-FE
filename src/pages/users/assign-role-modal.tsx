import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import useGetRoles from "@/api/roles/use-get-roles";
import { User } from "@/api/users/types";
import useAssignRole from "@/api/users/use-assign-role";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/forms";
import Modal from "@/components/ui/modal";
import useAccess from "@/hooks/use-access";
import useGlobalProvider from "@/hooks/use-global-provider";
import { getErrorMessage } from "@/lib/api-error";
import { getTokenEmail } from "@/lib/auth-token";
import { refreshAccess } from "@/lib/http-client";
import useAuthStore from "@/stores/user-store";
import { EntityType } from "@/types/enum";
import { TOP_ROLE_CONFIRMATIONS } from "./top-roles";

interface IProps {
  user: User;
  onClose: () => void;
}

function AssignRoleForm({ user, onClose }: IProps) {
  const queryClient = useQueryClient();
  const ownEmail = getTokenEmail(useAuthStore((state) => state.token));
  const { data: roles } = useGetRoles();
  const { canManageRole } = useAccess();
  const { mutate: assignRole, isPending, error } = useAssignRole();
  const { control, handleSubmit, watch } = useForm({
    defaultValues: { roleId: "" },
  });

  const options = (roles ?? [])
    .filter(({ value }) => !user.roles?.includes(value) && canManageRole(value))
    .map(({ id, name }) => ({ value: String(id), label: name }));
  const roleId = watch("roleId");
  const chosen = roles?.find(({ id }) => String(id) === roleId)?.value;
  const confirmation = chosen ? TOP_ROLE_CONFIRMATIONS[chosen] : undefined;

  // Asking again is only for the role that was chosen when they confirmed.
  const [isConfirming, setIsConfirming] = useState(false);
  useEffect(() => setIsConfirming(false), [roleId]);

  const processForm = () => {
    if (confirmation && !isConfirming) {
      setIsConfirming(true);
      return;
    }
    assignRole(
      { userId: user.id, roleId: Number(roleId) },
      {
        onSuccess: ({ roleName }) => {
          toast.success("Role assigned", {
            description: `${user.email} now has: ${roleName}.`,
          });
          queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_USERS] });
          if (user.email?.toLowerCase() === ownEmail) {
            refreshAccess().catch(() => undefined);
          }
          onClose();
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(processForm)} className="space-y-4 p-5">
      <p className="text-sm text-slate-600">
        {user.email} has: {user.roleName || "no role"}. The new role is added to
        these; it does not replace them.
      </p>
      <div>
        <SelectField
          name="roleId"
          label="Role to add"
          control={control}
          options={options}
          placeholder="Choose a role"
        />
      </div>
      {isConfirming && confirmation && (
        <p role="alert" className="text-sm text-amber-700">
          <strong>
            Make {user.email} a {confirmation.title}?
          </strong>{" "}
          {confirmation.detail}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {getErrorMessage(error, "Could not assign this role.")}
        </p>
      )}
      <div className="flex justify-between">
        <Button
          type="button"
          variant="outline"
          label="Close"
          disabled={isPending}
          onClick={onClose}
        />
        <Button
          type="submit"
          label={
            isConfirming && confirmation
              ? `Make ${confirmation.title}`
              : "Assign role"
          }
          className="bg-green-700 text-white hover:bg-green-700"
          isLoading={isPending}
          disabled={isPending || !roleId}
        />
      </div>
    </form>
  );
}

const AssignRoleModal = () => {
  const { isModalOpen, onModalClose, entity, formData } = useGlobalProvider();
  return (
    <Modal
      title="Assign role"
      open={isModalOpen && entity === EntityType.USER_ROLE}
      handleClose={onModalClose}
      size="md"
    >
      <AssignRoleForm user={formData as User} onClose={onModalClose} />
    </Modal>
  );
};

export default AssignRoleModal;
