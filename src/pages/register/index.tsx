import { Mail } from "lucide-react";
import { CiUser } from "react-icons/ci";
import { MdOutlinePhone } from "react-icons/md";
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
import { Button } from "@/components/ui/button";
import { RegisterInputs, RegisterSchema } from "@/validations/register-schema";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { control, handleSubmit } = useForm<RegisterInputs>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      password: "",
      userName: "",
      mobileNo: "",
    },
  });

  //   const { mutate: loginUser, isPending, isError, error } = useLoginUser();

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const processForm: SubmitHandler<RegisterInputs> = async (data) => {
    // loginUser(data);
    console.log({ data });
    navigate("/dashboard");
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gray-100/50">
      <form className="m-auto w-full p-4 sm:max-w-lg">
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-center text-2xl font-medium text-gray-700">
              Create account
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex gap-3">
              <div>
                <TextField
                  // label="Username"
                  name="firstName"
                  control={control}
                  icon={<CiUser size={18} />}
                  iconPosition="left"
                  placeholder="First Name"
                />
              </div>
              <div>
                <TextField
                  // label="Username"
                  name="lastName"
                  control={control}
                  icon={<CiUser size={18} />}
                  iconPosition="left"
                  placeholder="Last Name"
                />
              </div>
            </div>
            <div>
              <TextField
                // label="Username"
                name="userName"
                control={control}
                icon={<Mail size={18} />}
                iconPosition="left"
                placeholder="Username"
              />
            </div>
            <div>
              <TextField
                // label="Username"
                name="mobileNo"
                control={control}
                icon={<MdOutlinePhone size={18} />}
                iconPosition="left"
                placeholder="Mobile Number"
              />
            </div>
            {/* <div>
              <TextField
                label="Email"
                name="email"
                control={control}
                icon={<Mail size={18} />}
                iconPosition="left"
                placeholder="Enter your email address"
              />
            </div> */}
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
            <Button
              className="w-full text-white hover:bg-flame"
              type="submit"
              onClick={handleSubmit(processForm)}
            >
              Sign In
            </Button>

            <p>
              Already have an account?{" "}
              <span
                className="text-flame underliner cursor-pointer"
                onClick={() => navigate("/login")}
              >
                Sign in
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
