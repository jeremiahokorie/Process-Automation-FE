import useMutateRegisterByAmdin from "@/api/authentication/use-mutate-register-admin";
import useGetPermissions from "@/api/roles/use-get-permissions";
import useGetRoles from "@/api/roles/use-get-roles";
import { Button } from "@/components/ui/button";
import { PasswordField, SelectField, TextField } from "@/components/ui/forms";
import Modal from "@/components/ui/modal";
import useGlobalProvider from "@/hooks/use-global-provider";
import { EntityType, RequestMethod } from "@/types/enum";
import {
  UserRegisterInputs,
  UserRegisterSchema,
} from "@/validations/register-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, User2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";

const initialValues = {
  name: "",
  email: "",
  roleId: "",
  password: "",
};

const UserModal = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { data } = useGetRoles();
  const { data: permission } = useGetPermissions();
  const { isModalOpen, onModalClose, entity, isEdit, formData } =
    useGlobalProvider();
  const { control, handleSubmit, reset } = useForm<UserRegisterInputs>({
    resolver: zodResolver(UserRegisterSchema),
    defaultValues: initialValues,
  });

  const { mutateAsync: registerUserAdmin, isPending } =
    useMutateRegisterByAmdin();

  console.log({ data });
  console.log({ permission });
  console.log({ formData });

  const formatRoles = useMemo(() => {
    return data?.map((item: any) => ({
      value: String(item.id),
      label: item.name,
    }));
  }, [data]);

  useEffect(() => {
    if (isEdit) {
      reset({
        name: formData?.firstName,
        email: formData?.email,
      });
    }
  }, [isEdit, formData, reset]);

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const processForm: SubmitHandler<UserRegisterInputs> = async (payload) => {
    const requestPayload = {
      ...payload,
      roleId: Number(payload.roleId),
    };

    registerUserAdmin(
      { requestMethod: RequestMethod.POST, requestPayload },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Register User", { description: res?.data?.message });
          reset();
        },
        onError: (err: any) => {
          console.log({ err });
          const { message } = err.response.data;
          toast.error(message);
        },
      },
    );
  };

  return (
    <div>
      <Modal
        title="Create New User"
        open={isModalOpen && EntityType.USERS === entity}
        handleClose={onModalClose}
        size="lg"
      >
        <form onSubmit={handleSubmit(processForm)}>
          <div className="p-5">
            <div className="space-y-2">
              <div className="col-span-2">
                <div>
                  <div>
                    <TextField
                      label="Full Name"
                      name="name"
                      control={control}
                      icon={<User2 size={18} />}
                      iconPosition="left"
                      placeholder="Enter your full name"
                      className="text-black"
                    />
                  </div>
                </div>
              </div>
              <div className="col-span-2">
                <div>
                  <TextField
                    label="Email"
                    name="email"
                    control={control}
                    icon={<Mail size={18} />}
                    iconPosition="left"
                    placeholder="Enter your email"
                    className="text-black"
                  />
                </div>
              </div>
              <div className="">
                <PasswordField
                  label="Password"
                  name="password"
                  control={control}
                  showPassword={showPassword}
                  placeholder="Enter your password"
                  onIconClick={() => handleShowPassword()}
                  type={showPassword ? "text" : "password"}
                  className="text-black"
                />
              </div>
              <div className="col-span-2">
                <div>
                  <SelectField
                    label="Roles"
                    name="roleId"
                    options={formatRoles}
                    control={control}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-10 p-4">
            <Button
              label="Close"
              variant="outline"
              size="lg"
              disabled={isPending}
              className="px-8"
              onClick={() => {
                reset();
                onModalClose();
              }}
              type="button"
            />
            <Button
              label="Submit"
              className="px-8 bg-green-700 text-white hover:bg-green-700"
              type="submit"
              onClick={handleSubmit(processForm)}
              isLoading={isPending}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UserModal;
