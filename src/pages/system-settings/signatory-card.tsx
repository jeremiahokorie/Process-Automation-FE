import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { Eye, ImageUp, Save, Trash2 } from "lucide-react";
import QueryKeys from "@/api/query-keys";
import type { Signatory } from "@/api/settings/types";
import {
  samplePermitUrl,
  useRemoveSignature,
  useUpdateSignatory,
  useUploadSignature,
} from "@/api/settings/use-signatory-mutations";
import { Button } from "@/components/ui/button";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import useAuthImage from "@/hooks/use-auth-image";
import useFileAction from "@/hooks/use-file-action";
import { getErrorMessage } from "@/lib/api-error";
import { openFile } from "@/lib/download-utils";
import {
  checkSignatureImage,
  SIGNATORY_TEXT_MAX,
  SIGNATURE_RULES,
  signatoryErrorField,
  withSignatory,
  withSignature,
} from "@/lib/signatures";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-md border px-3 py-2 text-sm focus:border-green-500 focus:outline-none";

const lastChanged = (at: string | null, by: string | null) => {
  if (!at) return "Not changed yet";
  let when = at;
  try {
    when = format(parseISO(at), "d MMM yyyy, h:mm a");
  } catch {
    // Show the value as sent.
  }
  return `Last changed ${when}${by ? ` by ${by}` : ""}`;
};

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  help?: string;
  placeholder?: string;
  disabled?: boolean;
}

/** A text field with a live `n/120` count and its error underneath. */
function CountedField({
  id,
  label,
  value,
  onChange,
  error,
  help,
  placeholder,
  disabled,
}: FieldProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {label}
        </label>
        <span
          className={cn(
            "text-xs tabular-nums",
            value.length > SIGNATORY_TEXT_MAX
              ? "text-red-600"
              : "text-slate-500",
          )}
          aria-live="polite"
        >
          {value.length}/{SIGNATORY_TEXT_MAX}
        </span>
      </div>
      <input
        id={id}
        value={value}
        maxLength={SIGNATORY_TEXT_MAX}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={help ? `${id}-help` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(inputClass, error ? "border-red-500" : "border-gray-300")}
      />
      {help && (
        <p id={`${id}-help`} className="text-xs text-slate-500">
          {help}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/** One authority: the title and name printed in the signature block, and the signature. */
export default function SignatoryCard({ signatory }: { signatory: Signatory }) {
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const { src, failed } = useAuthImage(signatory.signatureUrl);
  const [title, setTitle] = useState(signatory.title);
  const [name, setName] = useState(signatory.name ?? "");
  const [errors, setErrors] = useState<{
    title?: string;
    name?: string;
    text?: string;
  }>({});
  const [imageError, setImageError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const update = useUpdateSignatory();
  const upload = useUploadSignature();
  const remove = useRemoveSignature();
  const { runFileAction, pendingKey } = useFileAction();
  const idBase = `signatory-${signatory.key.toLowerCase()}`;
  const busy = upload.isPending || remove.isPending;

  // A saved change from the server replaces what the fields show.
  useEffect(() => {
    setTitle(signatory.title);
    setName(signatory.name ?? "");
  }, [signatory.title, signatory.name]);

  const setList = (
    change: (list: Signatory[] | undefined) => Signatory[] | undefined,
  ) =>
    queryClient.setQueryData<Signatory[]>([QueryKeys.GET_SIGNATORIES], change);

  const changed =
    title.trim() !== signatory.title || name.trim() !== (signatory.name ?? "");
  const canSave = changed && !!title.trim() && !update.isPending;

  const save = () => {
    setErrors({});
    update.mutate(
      {
        key: signatory.key,
        payload: { title: title.trim(), name: name.trim() },
      },
      {
        onSuccess: (saved) => {
          setList((list) => withSignatory(list, saved));
          toast.success("Signatory saved");
        },
        onError: (err) => {
          // What was typed stays in the fields.
          const message = getErrorMessage(err, "Could not save the signatory.");
          const field = signatoryErrorField(message);
          setErrors(field ? { [field]: message } : { text: message });
        },
      },
    );
  };

  const choose = (file: File | undefined) => {
    if (input.current) input.current.value = "";
    setImageError("");
    if (!file) return;
    const problem = checkSignatureImage(file);
    if (problem) {
      setImageError(problem);
      return;
    }
    upload.mutate(
      { key: signatory.key, file },
      {
        onSuccess: (updated) => {
          setList((list) => withSignature(list, updated));
          toast.success("Signature uploaded");
        },
        onError: (err) =>
          setImageError(
            getErrorMessage(err, "Could not upload the signature."),
          ),
      },
    );
  };

  const removeSignature = () => {
    setConfirmRemove(false);
    setImageError("");
    remove.mutate(signatory.key, {
      onSuccess: (updated) => {
        setList((list) => withSignature(list, updated));
        toast.success("Signature removed");
      },
      onError: (err) =>
        setImageError(getErrorMessage(err, "Could not remove the signature.")),
    });
  };

  return (
    <section
      aria-labelledby={`${idBase}-heading`}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <header>
        <h3
          id={`${idBase}-heading`}
          className="text-lg font-semibold text-slate-900"
        >
          {signatory.ministry}
        </h3>
        <p className="text-sm text-slate-500">
          Signs: {signatory.documents.join(", ") || "—"}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Signature */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-800">Signature</p>
          <div className="flex h-20 w-[300px] max-w-full items-center justify-center overflow-hidden rounded-md border bg-white">
            {signatory.signatureUrl && src ? (
              <img
                src={src}
                alt={`Signature for ${signatory.ministry}`}
                className="h-full w-full object-contain"
              />
            ) : signatory.signatureUrl && !failed ? (
              <span className="text-sm text-slate-400">Loading…</span>
            ) : (
              <span className="text-sm text-slate-400">
                {failed
                  ? "The signature could not be loaded"
                  : "No signature uploaded"}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">{SIGNATURE_RULES.hint}</p>
          <input
            ref={input}
            id={`${idBase}-file`}
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            tabIndex={-1}
            aria-label={`Signature image for ${signatory.ministry}`}
            onChange={(event) => choose(event.target.files?.[0])}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              className="bg-green-700 text-white hover:bg-green-800"
              icon={ImageUp}
              label={
                signatory.signatureUrl
                  ? "Replace signature"
                  : "Upload signature"
              }
              isLoading={upload.isPending}
              loadingText="Uploading"
              disabled={busy}
              onClick={() => input.current?.click()}
            />
            {signatory.signatureUrl && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                icon={Trash2}
                label="Remove"
                isLoading={remove.isPending}
                loadingText="Removing"
                disabled={busy}
                onClick={() => setConfirmRemove(true)}
              />
            )}
          </div>
          {imageError && (
            <p role="alert" className="text-sm text-red-600">
              {imageError}
            </p>
          )}
        </div>

        {/* Text */}
        <div className="space-y-4">
          <CountedField
            id={`${idBase}-title`}
            label="Title printed under the signature"
            value={title}
            onChange={setTitle}
            error={errors.title}
            placeholder="For example Honourable Commissioner for Health"
          />
          <CountedField
            id={`${idBase}-name`}
            label="Name"
            value={name}
            onChange={setName}
            error={errors.name}
            placeholder="For example Dr. Ngozi Okafor"
            help="Leave empty to print the title only."
          />
          {errors.text && (
            <p role="alert" className="text-sm text-red-600">
              {errors.text}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="sm"
              className="bg-green-700 text-white hover:bg-green-800"
              icon={Save}
              label="Save"
              isLoading={update.isPending}
              disabled={!canSave}
              onClick={save}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              icon={Eye}
              label="Preview permit"
              isLoading={pendingKey === signatory.key}
              disabled={!!pendingKey}
              onClick={() =>
                runFileAction(
                  signatory.key,
                  () =>
                    openFile(samplePermitUrl(signatory.key), {
                      fallbackName: "sample-permit.pdf",
                    }),
                  "The sample permit could not be opened.",
                )
              }
            />
            <span className="text-xs text-slate-500">
              Shows the saved signatory; save your changes first.
            </span>
          </div>
        </div>
      </div>

      <footer className="border-t pt-3 text-xs text-slate-500">
        {lastChanged(signatory.updatedAt, signatory.updatedBy)}
      </footer>

      <ConfirmAlert
        open={confirmRemove}
        title={`Remove the signature for ${signatory.ministry}?`}
        description="Permits generated from now on will print no signature."
        actionLabel="Remove"
        handleClose={() => setConfirmRemove(false)}
        handleSubmit={removeSignature}
      />
    </section>
  );
}
