import { useNavigate } from "react-router-dom";
import useGetProfile from "@/api/authentication/use-get-profile";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import UserForm from "@/pages/users/user-form";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { data: profile, isLoading, error, refetch } = useGetProfile();

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-6">
      <h2 className="text-2xl font-semibold">My profile</h2>
      {isLoading && <p className="text-slate-500">Loading your profile...</p>}
      {error && !profile && (
        <div className="space-y-3">
          <p role="alert" className="text-slate-500">
            {getErrorMessage(error)}
          </p>
          <Button label="Try again" onClick={() => refetch()} />
        </div>
      )}
      {profile && (
        <div className="rounded-md border bg-white">
          <UserForm
            key={profile.id}
            user={profile}
            onClose={() => {
              refetch();
              navigate(-1);
            }}
          />
        </div>
      )}
    </div>
  );
}
