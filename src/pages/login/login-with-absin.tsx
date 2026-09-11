import { zodResolver } from "@hookform/resolvers/zod";
import { SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import {
  LoginWithBirsInputs,
  LoginWithBIRSSchema,
} from "@/validations/login-schema";
import { ArrowLeft, Mail } from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
// import useLoginUser from "@/api/authentication/use-login-user";
// import axios from "axios";

export default function LoginWithBIRS() {
  // const year = new Date().getFullYear()
  const stateName = "Abia State";
  const navigate = useNavigate();
  const { control, handleSubmit } = useForm<LoginWithBirsInputs>({
    resolver: zodResolver(LoginWithBIRSSchema),
    defaultValues: {
      birsNumber: "",
    },
  });

  //   const { mutate: loginUser, isPending } = useLoginUser();

  const processForm: SubmitHandler<LoginWithBirsInputs> = async (data) => {
    // loginUser(data);

    console.log({ data });

    if (data) {
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 z-0"></div>

      <div className="absolute opacity-5 w-full h-full flex items-center justify-center pointer-events-none z-0">
        <div
          className="w-3/4 h-3/4 bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/abia_logo.png')" }}
        ></div>
      </div>

      <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden z-10">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 p-6">
          <div className="flex items-center space-x-3">
            <div
              className="h-12 w-12 bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: "url('/abia_logo.png')" }}
            ></div>
            <div>
              <h1 className="text-xl font-bold text-white">{stateName}</h1>
              <p className="text-green-100 text-sm">
                Process Automation Portal
              </p>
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

          <div>
            {/* Email field */}
            <div className="mb-4">
              <div>
                <TextField
                  label="ABSIN Number"
                  name="birsNumber"
                  control={control}
                  icon={<Mail size={18} />}
                  iconPosition="left"
                  placeholder="Enter your ABSIN Number"
                  className="text-black"
                />
              </div>
            </div>
            {/* Submit button */}
            <Button
              className="w-full text-white bg-green-600 hover:bg-green-700"
              type="submit"
              label="Sign In"
              onClick={handleSubmit(processForm)}
              //   isLoading={isPending}
            />
          </div>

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
              © {new Date().getFullYear()} {stateName}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
