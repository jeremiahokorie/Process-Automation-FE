import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { SubmitHandler, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import useGetBranding from "@/api/settings/use-get-branding";
import useUpdateBranding from "@/api/settings/use-update-branding";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import useBranding from "@/hooks/use-branding";
import { getErrorMessage } from "@/lib/api-error";
import { DEFAULT_BRANDING, cssUrl } from "@/lib/branding";
import {
  BrandingInputs,
  BrandingSchema,
} from "@/validations/system-settings-schema";
import BrandingImageField from "./branding-image-field";

/** The application name, tagline, logo and favicon shown across the portal. */
export default function BrandingSettings() {
  const queryClient = useQueryClient();
  const { data, isFetching } = useGetBranding();
  const branding = useBranding();
  const { mutate: saveBranding, isPending } = useUpdateBranding();
  const [error, setError] = useState("");

  const { control, handleSubmit, reset, formState } = useForm<BrandingInputs>({
    resolver: zodResolver(BrandingSchema),
    defaultValues: { appName: branding.appName, tagline: branding.tagline },
  });
  const [appName, tagline] = useWatch({
    control,
    name: ["appName", "tagline"],
  });

  // Show the saved values once they load, unless the user has started typing.
  useEffect(() => {
    if (!formState.isDirty) {
      reset({ appName: branding.appName, tagline: branding.tagline });
    }
  }, [branding.appName, branding.tagline, formState.isDirty, reset]);

  const processForm: SubmitHandler<BrandingInputs> = (values) => {
    setError("");
    saveBranding(values, {
      onSuccess: (saved) => {
        toast.success("The application name was updated");
        queryClient.setQueryData([QueryKeys.GET_BRANDING], saved);
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_BRANDING] });
        reset(values);
      },
      onError: (err) =>
        setError(getErrorMessage(err, "Could not save the application name.")),
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <form
          onSubmit={handleSubmit(processForm)}
          className="space-y-4 rounded-md border p-4"
          noValidate
        >
          <div>
            <h3 className="font-medium text-slate-800">Name</h3>
            <p className="text-sm text-slate-500">
              Shown on the landing, sign-in and registration pages, the sidebar,
              the dashboard and the browser tab.
            </p>
          </div>
          <TextField
            label="Application name"
            name="appName"
            control={control}
            placeholder={DEFAULT_BRANDING.appName}
            asterik
          />
          <TextField
            label="Tagline"
            name="tagline"
            control={control}
            placeholder={DEFAULT_BRANDING.tagline}
          />
          <p className="text-xs text-slate-500">
            Leave the tagline empty to use “{DEFAULT_BRANDING.tagline}”.
          </p>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button
              type="submit"
              variant="success"
              label="Save name"
              isLoading={isPending}
              disabled={isPending || !formState.isDirty}
              loadingText="Saving"
            />
            {formState.isDirty && (
              <Button
                type="button"
                variant="outline"
                label="Discard changes"
                onClick={() =>
                  reset({
                    appName: branding.appName,
                    tagline: branding.tagline,
                  })
                }
              />
            )}
          </div>
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          <BrandingImageField
            kind="logo"
            title="Logo"
            currentUrl={branding.logoUrl}
            isCustom={!!data?.logoUrl}
          />
          <BrandingImageField
            kind="favicon"
            title="Favicon"
            currentUrl={branding.faviconUrl}
            isCustom={!!data?.faviconUrl}
          />
        </div>
      </div>

      <aside aria-label="Preview" className="space-y-2">
        <h3 className="font-medium text-slate-800">Preview</h3>
        <div className="overflow-hidden rounded-xl border shadow-sm">
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-4">
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 shrink-0 bg-contain bg-center bg-no-repeat"
                style={{ backgroundImage: cssUrl(branding.logoUrl) }}
              />
              <div className="min-w-0">
                <p className="truncate font-bold text-white">
                  {appName?.trim() || DEFAULT_BRANDING.appName}
                </p>
                <p className="truncate text-sm text-green-100">
                  {tagline?.trim() || DEFAULT_BRANDING.tagline}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 text-center text-sm text-slate-500">
            Sign-in page header
          </div>
        </div>
        <p className="text-xs text-slate-500">
          {isFetching
            ? "Checking for the latest settings..."
            : "Changes show to everyone as soon as they are saved. Visitors with the page already open see them when they next load it."}
        </p>
      </aside>
    </div>
  );
}
