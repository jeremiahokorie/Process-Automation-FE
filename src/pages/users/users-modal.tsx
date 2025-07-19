import useMutateRegisterByAmdin from "@/api/authentication/use-mutate-register-admin";
import QueryKeys from "@/api/query-keys";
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
import { useQueryClient } from "@tanstack/react-query";
import { Mail, PhoneCall, User2 } from "lucide-react";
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
  const queryClient = useQueryClient();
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
        firstName: formData?.firstName,
        lastName: formData?.lastName,
        phoneNumber: formData?.phoneNumber,
        address: formData?.address,
        email: formData?.email,
        street: formData?.street,
        city: formData?.city,
        state: formData?.state,
        zip: formData?.zip,
        nin: formData?.nin,
        roleId: formData?.roleId,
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
      {
        requestMethod: isEdit ? RequestMethod.PUT : RequestMethod.POST,
        requestPayload,
        id: formData?.id,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Register User", { description: res?.data?.message });
          queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_USERS] });
          onModalClose();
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
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div>
                    <TextField
                      label="First Name"
                      name="firstName"
                      control={control}
                      icon={<User2 size={18} />}
                      iconPosition="left"
                      placeholder="Enter your first name"
                      className="text-black"
                    />
                  </div>
                </div>
                <div>
                  <div>
                    <TextField
                      label="Last Name"
                      name="lastName"
                      control={control}
                      icon={<User2 size={18} />}
                      iconPosition="left"
                      placeholder="Enter your last name"
                      className="text-black"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                <div>
                  <TextField
                    label="Phone Number"
                    name="phoneNumber"
                    control={control}
                    icon={<PhoneCall size={18} />}
                    iconPosition="left"
                    placeholder="Enter your Phone number"
                    className="text-black"
                  />
                </div>
                {!isEdit && (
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
                )}

                <div>
                  <TextField
                    label="Street"
                    name="street"
                    control={control}
                    icon={<PhoneCall size={18} />}
                    iconPosition="left"
                    placeholder="Enter your Street"
                    className="text-black"
                  />
                </div>
                <div>
                  <TextField
                    label="City"
                    name="city"
                    control={control}
                    icon={<PhoneCall size={18} />}
                    iconPosition="left"
                    placeholder="Enter your city"
                    className="text-black"
                  />
                </div>
                <div>
                  <TextField
                    label="State"
                    name="state"
                    control={control}
                    icon={<PhoneCall size={18} />}
                    iconPosition="left"
                    placeholder="Enter your state"
                    className="text-black"
                  />
                </div>
                <div>
                  <TextField
                    label="Zip"
                    name="zip"
                    control={control}
                    icon={<PhoneCall size={18} />}
                    iconPosition="left"
                    placeholder="Enter your zip"
                    className="text-black"
                  />
                </div>
                <div>
                  <TextField
                    label="NIN"
                    name="nin"
                    control={control}
                    icon={<PhoneCall size={18} />}
                    iconPosition="left"
                    placeholder="Enter your nin"
                    className="text-black"
                  />
                </div>
              </div>
              <div>
                <div>
                  <TextField
                    label="Address"
                    name="address"
                    control={control}
                    icon={<PhoneCall size={18} />}
                    iconPosition="left"
                    placeholder="Enter your address"
                    className="text-black"
                  />
                </div>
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
