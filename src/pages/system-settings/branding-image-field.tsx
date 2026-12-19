import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ImageUp, RotateCcw } from "lucide-react";
import QueryKeys from "@/api/query-keys";
import { BrandingImageKind } from "@/api/settings/types";
import useUploadBrandingImage from "@/api/settings/use-upload-branding-image";
import useRemoveBrandingImage from "@/api/settings/use-remove-branding-image";
import { Button } from "@/components/ui/button";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import { getErrorMessage } from "@/lib/api-error";
import { BRANDING_IMAGE_RULES, checkBrandingImage } from "@/lib/branding";

interface IProps {
  kind: BrandingImageKind;
  title: string;
  /** What shows now, uploaded or default. */
  currentUrl: string;
  /** Whether an uploaded image is in use, so there is something to remove. */
  isCustom: boolean;
}

/** Shows the current image, and uploads a replacement after a preview. */
export default function BrandingImageField({
  kind,
  title,
  currentUrl,
  isCustom,
}: IProps) {
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const { mutate: upload, isPending: isUploading } = useUploadBrandingImage();
  const { mutate: remove, isPending: isRemoving } = useRemoveBrandingImage();
  const rules = BRANDING_IMAGE_RULES[kind];
  const inputId = `branding-${kind}`;

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const clear = () => {
    setFile(null);
    setPreview(null);
    if (input.current) input.current.value = "";
  };

  const choose = (chosen: File | undefined) => {
    setError("");
    if (!chosen) return;
    const problem = checkBrandingImage(chosen, kind);
    if (problem) {
      setError(problem);
      clear();
      return;
    }
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  };

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_BRANDING] });

  const save = () => {
    if (!file) return;
    setError("");
    upload(
      { kind, file },
      {
        onSuccess: () => {
          toast.success(`The ${title.toLowerCase()} was updated`);
          clear();
          refresh();
        },
        onError: (err) =>
          setError(
            getErrorMessage(
              err,
              `Could not upload the ${title.toLowerCase()}.`,
            ),
          ),
      },
    );
  };

  const restore = () => {
    setConfirmRemove(false);
    setError("");
    remove(kind, {
      onSuccess: () => {
        toast.success(`The default ${title.toLowerCase()} is back in use`);
        refresh();
      },
      onError: (err) =>
        setError(
          getErrorMessage(err, `Could not remove the ${title.toLowerCase()}.`),
        ),
    });
  };

  return (
    <div className="space-y-3 rounded-md border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <label htmlFor={inputId} className="font-medium text-slate-800">
            {title}
          </label>
          <p className="text-sm text-slate-500">{rules.hint}</p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
          {isCustom ? "Uploaded" : "Default"}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <figure className="text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-md border bg-slate-50">
            <img
              src={currentUrl}
              alt={`Current ${title.toLowerCase()}`}
              className="max-h-16 max-w-16 object-contain"
            />
          </div>
          <figcaption className="mt-1 text-xs text-slate-500">
            Current
          </figcaption>
        </figure>
        {preview && (
          <figure className="text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-md border-2 border-dashed border-green-600 bg-white">
              <img
                src={preview}
                alt={`New ${title.toLowerCase()}`}
                className="max-h-16 max-w-16 object-contain"
              />
            </div>
            <figcaption className="mt-1 text-xs text-green-700">New</figcaption>
          </figure>
        )}
      </div>

      <input
        ref={input}
        id={inputId}
        type="file"
        accept={rules.accept}
        className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-slate-200"
        onChange={(event) => choose(event.target.files?.[0])}
      />

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {file && (
          <>
            <Button
              type="button"
              variant="success"
              size="sm"
              onClick={save}
              isLoading={isUploading}
              disabled={isUploading}
              loadingText="Uploading"
              icon={ImageUp}
              label={`Upload ${title.toLowerCase()}`}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clear}
              disabled={isUploading}
              label="Cancel"
            />
          </>
        )}
        {isCustom && !file && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConfirmRemove(true)}
            isLoading={isRemoving}
            disabled={isRemoving}
            loadingText="Restoring"
            icon={RotateCcw}
            label="Restore default"
          />
        )}
      </div>

      <ConfirmAlert
        open={confirmRemove}
        title={`Restore the default ${title.toLowerCase()}?`}
        description={`The uploaded ${title.toLowerCase()} will be removed and the portal's original one shown everywhere.`}
        actionLabel="Restore default"
        handleClose={() => setConfirmRemove(false)}
        handleSubmit={restore}
      />
    </div>
  );
}
