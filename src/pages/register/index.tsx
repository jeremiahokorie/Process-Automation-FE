import { useState } from "react";
import { ArrowLeft, Mail, User2, PhoneCall } from "lucide-react";
import { Link } from "react-router-dom";
import { PasswordField, TextField } from "@/components/ui/forms";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegisterSchema, RegisterInputs } from "@/validations/register-schema";
import { Button } from "@/components/ui/button";

export default function RegistrationPage() {
  const [showPassword, setShowPassword] = useState(false);

  // State name - replace with actual state name
  const stateName = "Bauchi State";

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  // Example field for demonstration
  const { control, handleSubmit } = useForm<RegisterInputs>({
    resolver: zodResolver(RegisterSchema),
    // defaultValues: {
    //   email: "",
    //   password: "",
    // },
  });

  const processForm: SubmitHandler<RegisterInputs> = async (data: any) => {
    console.log({ data });

    // loginUser(data);
    // if (data) {
    //   navigate("/dashboard");
    // }
  };

  // {
  //   "id": 9007199254740991,
  //   "businessName": "string",
  //   "ownerName": "string",
  //   "address": "string",
  //   "phone": "string",
  //   "email": "string",
  //   "status": "string",??
  //   "dateRegistered": "2025-05-18",
  //   "businessNumber": "string",
  //   "renewal": true. ??
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 z-0"></div>

      <div className="absolute opacity-5 w-full h-full flex items-center justify-center pointer-events-none z-0">
        <div
          className="w-3/4 h-3/4 bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/logo.jpeg')" }}
        ></div>
      </div>

      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full overflow-hidden z-10">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 p-6">
          <div className="flex items-center space-x-3">
            <div
              className="h-12 w-12 bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: "url('/logo.jpeg')" }}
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
          <div className="space-y-4">
            <div className="mb-6 text-center">
              <p className="text-gray-600">Register an account</p>
            </div>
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
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div>
                  <TextField
                    label="UserName"
                    name="username"
                    control={control}
                    icon={<User2 size={18} />}
                    iconPosition="left"
                    placeholder="Enter your user name"
                    className="text-black"
                  />
                </div>
              </div>
              <div className="mt-1">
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
            </div>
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
          </div>
          <div className="pt-4">
            <Button
              className="w-full text-white bg-green-600 hover:bg-green-700"
              type="submit"
              label="Sign In"
              onClick={handleSubmit(processForm)}
              //   isLoading={isPending}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <Link
              to="/login"
              className="flex items-center text-sm text-green-600 hover:text-green-800"
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to login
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

// CSS to be added in global style
const styleTag = document.createElement("style");
styleTag.textContent = `
  .bg-grid-pattern {
    background-image: 
      linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px);
    background-size: 20px 20px;
  }
`;
document.head.appendChild(styleTag);
