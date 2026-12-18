import { useState } from "react";
import { Copy, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import copyText from "@/lib/copy-text";

export interface NewAccount {
  email: string;
  password: string;
}

interface IProps {
  account: NewAccount;
  onClose: () => void;
}

/** The API cannot tell whether its email arrived, so the password stays available here. */
export default function AccountCreated({
  account: { email, password },
  onClose,
}: IProps) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="space-y-4 p-5">
      <p role="status" className="font-medium text-green-700">
        Account created. Sign-in details were sent to {email}
      </p>
      <p className="text-sm text-slate-600">
        Keep the default password until this person has signed in, in case the
        email does not arrive. It is not shown again after you close this
        window.
      </p>
      <div className="flex flex-wrap items-center gap-2 rounded-md border p-3">
        <code className="mr-auto text-lg">
          {showPassword ? password : "•".repeat(password.length)}
        </code>
        <Button
          type="button"
          variant="outline"
          size="sm"
          label={showPassword ? "Hide" : "Show"}
          icon={showPassword ? EyeOff : Eye}
          onClick={() => setShowPassword(!showPassword)}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          label="Copy"
          icon={Copy}
          onClick={() => copyText(password, "Password copied")}
        />
      </div>
      <div className="flex justify-end">
        <Button
          type="button"
          label="Done"
          className="bg-green-700 px-8 text-white hover:bg-green-700"
          onClick={onClose}
        />
      </div>
    </div>
  );
}
