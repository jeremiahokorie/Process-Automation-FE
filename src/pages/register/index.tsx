import { useState, useEffect } from "react";
import { ArrowLeft, Mail, User2, PhoneCall } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  PasswordField,
  TextField,
  FloatingSelectField,
} from "@/components/ui/forms";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { RegisterInputs, RegisterSchema } from "@/validations/register-schema";
import useRegisterUser from "@/api/authentication/use-register-user";
import useGetLocalGovernments from "@/api/lga/use-get-local-governments";
import useGetLgaWards from "@/api/lga/use-get-lga-wards";
import { getErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";

export default function RegistrationPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, reset, watch, setValue } =
    useForm<RegisterInputs>({
      resolver: zodResolver(RegisterSchema),
    });

  const selectedLgaId = watch("localGovernmentId");
  const { data: lgas = [] } = useGetLocalGovernments();
  const { data: wards = [] } = useGetLgaWards(selectedLgaId);

  useEffect(() => {
    setValue("wardId", "");
  }, [selectedLgaId, setValue]);

  // State name - replace with actual state name
  const stateName = "Abia State";

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const { mutate: registerUser, isPending, error } = useRegisterUser();
  const isEmailTaken = (error as any)?.response?.status === 409;

  const processForm: SubmitHandler<RegisterInputs> = (data) => {
    registerUser(data, {
      onSuccess: (res) => {
        toast.success("Register User", { description: res?.data?.message });
        reset();
        navigate("/");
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
          style={{ backgroundImage: "url('/abia_logo.png')" }}
        ></div>
      </div>

      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full overflow-hidden z-10">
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
                Workflow Automation Portal
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="space-y-2">
            <div className="mb-2 text-center">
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
                <FloatingSelectField
                  label="Local Government"
                  name="localGovernmentId"
                  control={control}
                  options={lgas.map((lga: any) => ({
                    id: lga.id,
                    name: lga.name,
                  }))}
                  optionLabel="name"
                  optionValue="id"
                  className="text-black"
                />
              </div>
              <div>
                <FloatingSelectField
                  label="Ward"
                  name="wardId"
                  control={control}
                  options={wards.map((ward: any) => ({
                    id: ward.id,
                    name: ward.name,
                  }))}
                  optionLabel="name"
                  optionValue="id"
                  disabled={!selectedLgaId}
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
            <div></div>
          </div>
          <div className="pt-4">
            {error && (
              <p role="alert" className="mb-3 text-sm text-red-600">
                {isEmailTaken ? (
                  <>
                    An account with this email already exists.{" "}
                    <Link to="/login" className="font-medium underline">
                      Sign in
                    </Link>
                  </>
                ) : (
                  getErrorMessage(error)
                )}
              </p>
            )}
            <Button
              className="w-full text-white bg-green-600 hover:bg-green-700"
              type="submit"
              label="Sign Up"
              onClick={handleSubmit(processForm)}
              isLoading={isPending}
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
