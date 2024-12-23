import { Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
// import SuccessAlert from "@/components/ui/alert-dialog/success-alert";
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

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { control, handleSubmit } = useForm<LoginInputs>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  //   const { mutate: loginUser, isPending, isError, error } = useLoginUser();

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const processForm: SubmitHandler<LoginInputs> = async (data) => {
    // loginUser(data);
    console.log({ data });
    navigate("/dashboard");
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gray-100/50">
      <form className="m-auto w-full p-4 sm:max-w-lg">
        <Card>
          <CardHeader className="space-y-1">
            {/* TODO: extract below to a reusable component */}
            {/* <div className="flex justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200 bg-gray-50">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white">
                  <CircleUserRound size={18} color="black" />
                </div>
              </div>
            </div> */}
            <CardTitle className="text-center text-2xl font-medium text-gray-700">
              Login
            </CardTitle>
            {/* <CardDescription className="text-center text-lg">
              Enter your email and password to login
            </CardDescription> */}
          </CardHeader>
          <CardContent className="grid gap-4">
            <div>
              <TextField
                label="Email"
                name="email"
                control={control}
                icon={<Mail size={18} />}
                iconPosition="left"
                placeholder="Enter your email address"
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
            <div className="flex w-full items-center justify-between">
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
            </div>
            <Button
              className="w-full text-white hover:bg-flame"
              type="submit"
              onClick={handleSubmit(processForm)}
            >
              Sign In
            </Button>

            <p>
              Don't have an account?{" "}
              <span
                className="text-flame underliner cursor-pointer"
                onClick={() => navigate("/register")}
              >
                Sign up
              </span>
            </p>
          </CardFooter>
          {/* <CardFooter className="flex flex-col space-y-4">
            <div className="flex items-center space-x-2">
              <input type="checkbox" />
              <span>Remember me</span>
            </div>
            <Button
              className="w-full"
              type="submit"
              label="Sign In"
              onClick={handleSubmit(processForm)}
              //   isLoading={isPending}
            />
          </CardFooter> */}
        </Card>
      </form>
    </div>
  );
}
