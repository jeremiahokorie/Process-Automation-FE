import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { PasswordField, TextField } from "@/components/ui/forms";
import {
  LoginInputs,
  LoginSchema,
  LoginWithAbsinInputs,
  LoginWithAbsinSchema,
} from "@/validations/login-schema";
import { ArrowLeft, Mail, Fingerprint } from "lucide-react";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { getPostLoginPath } from "@/lib/post-login-path";
import useLoginUser from "@/api/authentication/use-login-user";
import useLoginAbsin from "@/api/authentication/use-login-absin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useBranding from "@/hooks/use-branding";
import { cssUrl } from "@/lib/branding";

export default function Login() {
  const { appName, tagline, logoUrl } = useBranding();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  // Form for Email Login
  const { control: emailControl, handleSubmit: emailHandleSubmit } =
    useForm<LoginInputs>({
      resolver: zodResolver(LoginSchema),
      defaultValues: {
        email: "",
        password: "",
      },
    });

  // Form for ABSIN Login
  const { control: absinControl, handleSubmit: absinHandleSubmit } =
    useForm<LoginWithAbsinInputs>({
      resolver: zodResolver(LoginWithAbsinSchema),
      defaultValues: {
        absin: "",
      },
    });

  const { mutate: loginUser, isPending: isEmailPending } = useLoginUser();
  const { mutate: loginAbsin, isPending: isAbsinPending } = useLoginAbsin();

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const processEmailForm: SubmitHandler<LoginInputs> = async (data) => {
    loginUser(data, {
      onSuccess: () => {
        navigate(getPostLoginPath(location), { replace: true });
      },
    });
  };

  const processAbsinForm: SubmitHandler<LoginWithAbsinInputs> = async (
    data,
  ) => {
    loginAbsin(data, {
      onSuccess: () => {
        navigate(getPostLoginPath(location), { replace: true });
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 z-0"></div>

      <div className="absolute opacity-5 w-full h-full flex items-center justify-center pointer-events-none z-0">
        <div
          className="w-3/4 h-3/4 bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: cssUrl(logoUrl) }}
        ></div>
      </div>

      <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden z-10">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 p-6">
          <div className="flex items-center space-x-3">
            <div
              className="h-12 w-12 bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: cssUrl(logoUrl) }}
            ></div>
            <div>
              <h1 className="text-xl font-bold text-white">{appName}</h1>
              <p className="text-green-100 text-sm">{tagline}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold mb-1 text-gray-800">
              Welcome Back
            </h2>
            <p className="text-gray-600">
              Sign in to access government services
            </p>
          </div>

          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="email">Email Login</TabsTrigger>
              <TabsTrigger value="absin">ABSIN Login</TabsTrigger>
            </TabsList>

            <TabsContent value="email">
              <div className="space-y-4">
                <TextField
                  label="Email"
                  name="email"
                  control={emailControl}
                  icon={<Mail size={18} />}
                  iconPosition="left"
                  placeholder="Enter your email"
                  className="text-black"
                />
                <PasswordField
                  label="Password"
                  name="password"
                  control={emailControl}
                  showPassword={showPassword}
                  placeholder="Enter your password"
                  onIconClick={() => handleShowPassword()}
                  type={showPassword ? "text" : "password"}
                  className="text-black"
                />
                <Button
                  className="w-full text-white bg-green-600 hover:bg-green-700"
                  type="submit"
                  label="Sign In"
                  onClick={emailHandleSubmit(processEmailForm)}
                  isLoading={isEmailPending}
                />
              </div>
            </TabsContent>

            <TabsContent value="absin">
              <div className="space-y-4">
                <TextField
                  label="ABSIN Number"
                  name="absin"
                  control={absinControl}
                  icon={<Fingerprint size={18} />}
                  iconPosition="left"
                  placeholder="Enter your ABSIN Number"
                  className="text-black"
                />
                <Button
                  className="w-full text-white bg-green-600 hover:bg-green-700"
                  type="submit"
                  label="Sign In"
                  onClick={absinHandleSubmit(processAbsinForm)}
                  isLoading={isAbsinPending}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-medium text-blue-600 hover:text-blue-800"
              >
                Register here
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center text-sm text-green-600 hover:text-green-800"
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to home
            </Link>
            <span className="text-xs text-gray-500">
              © {new Date().getFullYear()} {appName}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
