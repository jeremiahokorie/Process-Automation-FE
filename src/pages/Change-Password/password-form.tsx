import { useState } from "react";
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

import { getErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import useChangePassword from "@/api/authentication/useChangePassword";
import {
  ChangePasswordInputs,
  ChangePasswordSchema,
} from "@/validations/change-password-schema";

interface IProps {
  title?: string;
  description?: string;
  currentLabel?: string;
  onSuccess: () => void;
  /** Without it there is no way out of the form. */
  onCancel?: () => void;
}

export default function PasswordForm({
  title = "Change Password",
  description = "Enter your current password and new password to change your password",
  currentLabel = "Current Password",
  onSuccess,
  onCancel,
}: IProps) {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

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
    setError("");
    try {
      // The response has no body.
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success("Password changed");
      onSuccess();
    } catch (err) {
      setError(getErrorMessage(err, "Could not change your password."));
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
              {title}
            </CardTitle>
            <CardDescription className="text-center text-base">
              {description}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div>
              <PasswordField
                label={currentLabel}
                name="currentPassword"
                control={control}
                showPassword={showPassword.currentPassword}
                placeholder="Enter the password you use now"
                autoComplete="current-password"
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
                autoComplete="new-password"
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
                autoComplete="new-password"
                type={showPassword.confirmPassword ? "text" : "password"}
                onIconClick={() => handleShowPassword("confirmPassword")}
                className="text-sm"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
          </CardContent>
          <CardFooter className="flex items-center justify-between">
            {onCancel && (
              <Button
                type="button"
                label="Cancel"
                onClick={onCancel}
                className="w-2/5 border-[1px] border-[#C1C1C1] bg-[#F4F4F4] text-black shadow-lg hover:bg-white"
              />
            )}
            <Button
              type="submit"
              label="Submit"
              isLoading={isPending}
              disabled={isPending}
              className={cn(
                "text-white bg-green-600 hover:bg-green-800",
                onCancel ? "w-2/5" : "w-full",
              )}
            />
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
