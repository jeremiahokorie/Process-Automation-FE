import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { BiSolidLockOpen } from "react-icons/bi";
import { SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PasswordField } from "@/components/ui/forms";

import useChangePassword from "@/api/authentication/useChangePassword";
import {
  ChangePasswordInputs,
  ChangePasswordSchema,
} from "@/validations/change-password-schema";

export default function PasswordForm() {
  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const navigate = useNavigate();
  const { control, handleSubmit } = useForm<ChangePasswordInputs>({
    resolver: zodResolver(ChangePasswordSchema),
    mode: "all",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  const { mutateAsync: changePassword, isPending } = useChangePassword();

  const handleShowPassword = (field: keyof typeof showPassword) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const processForm: SubmitHandler<ChangePasswordInputs> = async (data) => {
    try {
      const { confirmPassword, ...newPayload } = data;
      console.log({ confirmPassword });
      const res = (await changePassword(newPayload)) as any;
      console.log({ res });

      if (res.status !== 200) {
        toast.error(res?.data?.message);
      } else {
        toast.success(res?.data?.message);
        navigate("/dashboard");
      }
    } catch (error: any) {
      console.log({ error });

      const { message } = error.response.data;
      toast.error(message);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
      <form
        className="m-auto w-full p-4 sm:max-w-lg"
        onSubmit={handleSubmit(processForm)}
      >
        <Card>
          <CardHeader className="flex items-center justify-center space-y-1">
            <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#00000025] text-center">
              <BiSolidLockOpen className="text-4xl" />
            </div>
            <CardTitle className="text-center text-xl font-medium text-gray-700">
              Change Password
            </CardTitle>
            <CardDescription className="text-center text-base">
              Enter your current password and new password to change your
              password
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div>
              <PasswordField
                label="Current Password"
                name="currentPassword"
                control={control}
                showPassword={showPassword.currentPassword}
                placeholder="Enter your current password"
                type={showPassword.currentPassword ? "text" : "password"}
                onIconClick={() => handleShowPassword("currentPassword")}
              />
            </div>
            <div>
              <PasswordField
                label="New Password"
                name="newPassword"
                control={control}
                showPassword={showPassword.newPassword}
                placeholder="Enter your new password"
                type={showPassword.newPassword ? "text" : "password"}
                onIconClick={() => handleShowPassword("newPassword")}
                className="text-sm"
              />
            </div>
            <div>
              <PasswordField
                label="Confirm Password"
                name="confirmPassword"
                control={control}
                showPassword={showPassword.confirmPassword}
                placeholder="Confirm password"
                type={showPassword.confirmPassword ? "text" : "password"}
                onIconClick={() => handleShowPassword("confirmPassword")}
                className="text-sm"
              />
            </div>
          </CardContent>
          <CardFooter className="flex items-center justify-between">
            <Button
              type="button"
              label="Cancel"
              onClick={() => navigate(-1)}
              className="w-2/5 border-[1px] border-[#C1C1C1] bg-[#F4F4F4] text-black shadow-lg hover:bg-white"
            />
            <Button
              type="submit"
              label="Submit"
              isLoading={isPending}
              className="w-2/5 text-white bg-green-600 hover:bg-green-800"
            />
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
