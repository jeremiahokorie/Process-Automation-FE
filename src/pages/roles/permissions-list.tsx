import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Permission, Role } from "@/api/roles/types";
import useMutatePermission from "@/api/roles/use-mutate-permission";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import { getErrorMessage } from "@/lib/api-error";
import { groupPermissions } from "./permission-groups";
import { rolesWith } from "./role-permissions";

type PermissionForm = {
  name: string;
  value: string;
  description: string;
};

interface Props {
  roles: Role[];
  permissions: Permission[];
  isLoading: boolean;
  onCreated: () => void;
}

/** Every permission and the roles that hold it, and a form to create one. */
export default function PermissionsList({
  roles,
  permissions,
  isLoading,
  onCreated,
}: Props) {
  const [search, setSearch] = useState("");
  const { mutateAsync: mutatePermission, isPending } = useMutatePermission();
  const form = useForm<PermissionForm>({
    defaultValues: { name: "", value: "", description: "" },
  });

  const onCreate = form.handleSubmit(async (values) => {
    try {
      await mutatePermission(values);
      toast.success("Permission created successfully");
      form.reset();
      onCreated();
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to create permission"));
    }
  });

  const groups = useMemo(() => {
    const term = search.trim().toLowerCase();
    const matching = term
      ? permissions.filter((permission) =>
          [permission.name, permission.value, permission.description].some(
            (text) => text?.toLowerCase().includes(term),
          ),
        )
      : permissions;
    return groupPermissions(
      [...matching].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "")),
    );
  }, [permissions, search]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="space-y-3 rounded border bg-white p-4 lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">
            All permissions ({permissions.length})
          </h3>
          <label className="relative w-full sm:w-64">
            <span className="sr-only">Search permissions</span>
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search permissions"
              className="pl-9 text-sm"
            />
          </label>
        </div>
        {isLoading && (
          <p className="text-sm text-slate-500">Loading permissions...</p>
        )}
        {!isLoading && groups.length === 0 && (
          <p className="text-sm text-slate-500">No permission matches.</p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2 pr-3">Permission</th>
                <th className="py-2 pr-3">Description</th>
                <th className="py-2">Roles with it</th>
              </tr>
            </thead>
            {groups.map(({ title, permissions: group }) => (
              <tbody key={title} className="divide-y">
                <tr>
                  <th
                    colSpan={3}
                    className="bg-slate-50 px-2 py-1 text-xs font-semibold uppercase text-slate-500"
                  >
                    {title}
                  </th>
                </tr>
                {group.map((permission) => (
                  <tr key={permission.id} className="align-top">
                    <td className="py-2 pr-3">
                      <p className="font-medium text-slate-900">
                        {permission.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {permission.value}
                      </p>
                    </td>
                    <td className="py-2 pr-3 text-slate-600">
                      {permission.description || "—"}
                    </td>
                    <td className="py-2">
                      <ul className="flex flex-wrap gap-1">
                        {rolesWith(permission.id, roles).map((role) => (
                          <li
                            key={role.id}
                            className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-800"
                          >
                            {role.name}
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>

      <form
        onSubmit={onCreate}
        className="h-fit space-y-3 rounded border bg-white p-4"
      >
        <h3 className="text-lg font-semibold">Create New Permission</h3>
        <TextField
          label="Name"
          name="name"
          control={form.control}
          placeholder="Permission name"
        />
        <TextField
          label="Value"
          name="value"
          control={form.control}
          placeholder="Permission value"
        />
        <TextField
          label="Description"
          name="description"
          control={form.control}
          placeholder="Permission description"
        />
        <p className="text-xs text-slate-500">
          A new permission does nothing until it is added to a role and the
          portal checks for it.
        </p>
        <Button
          type="submit"
          label="Create Permission"
          isLoading={isPending}
          className="bg-blue-700 text-white hover:bg-blue-700"
        />
      </form>
    </div>
  );
}
