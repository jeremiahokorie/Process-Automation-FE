import { Mail } from "lucide-react";
// import { useNavigate } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PasswordField, TextField } from "@/components/ui/forms";
import { LoginInputs, LoginSchema } from "@/validations/login-schema";
import { Button } from "@/components/ui/button";
import useLoginUser from "@/api/authentication/use-login-user";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  // const navigate = useNavigate();
  const { control, handleSubmit } = useForm<LoginInputs>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      userName: "",
      password: "",
    },
  });

  const { mutate: loginUser, isPending } = useLoginUser();

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const processForm: SubmitHandler<LoginInputs> = async (data) => {
    loginUser(data);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gray-100/50">
      <form className="m-auto w-full p-4 sm:max-w-lg">
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-center text-2xl font-medium text-gray-700">
              Login
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div>
              <TextField
                label="User Name"
                name="userName"
                control={control}
                icon={<Mail size={18} />}
                iconPosition="left"
                placeholder="Enter your username"
              />
            </div>
            <div>
              <PasswordField
                label="Password"
                name="password"
                control={control}
                showPassword={showPassword}
                placeholder="Enter your password"
                onIconClick={() => handleShowPassword()}
                type={showPassword ? "text" : "password"}
                showLeftIcon={false}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            {/* <div className="flex w-full items-center justify-between">
              <div className="flex items-center space-x-2">
                <input type="checkbox" />
                <span>Remember me</span>
              </div>
              <Button
                type="button"
                onClick={() => navigate("/forgot-password")}
                variant="link"
                className="text-gray-700"
              >
                Forget Password?
              </Button>
            </div> */}
            <Button
              className="w-full text-white hover:bg-flame"
              type="submit"
              label="Sign In"
              onClick={handleSubmit(processForm)}
              isLoading={isPending}
            />
            {/* <p>
              Don't have an account?{" "}
              <span
                className="text-flame underliner cursor-pointer"
                onClick={() => navigate("/register")}
              >
                Sign up
              </span>
            </p> */}
          </CardFooter>
        </Card>
        {/* {isError && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <AlertCircle size={20} color="red" />
            <span className="text-red-500">{error?.response?.data?.title as any}</span>
          </div>
        )} */}
      </form>
    </div>
  );
}
