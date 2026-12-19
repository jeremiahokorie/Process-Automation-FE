import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { CheckCircle2, KeyRound, PlugZap, XCircle } from "lucide-react";
import QueryKeys from "@/api/query-keys";
import {
  PaymentSettings as Settings,
  PaymentSettingsPayload,
  PaymentTestResult,
} from "@/api/settings/types";
import useGetPaymentSettings from "@/api/settings/use-get-payment-settings";
import useUpdatePaymentSettings from "@/api/settings/use-update-payment-settings";
import useTestPaymentSettings from "@/api/settings/use-test-payment-settings";
import { Button } from "@/components/ui/button";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import { PasswordField, TextArea, TextField } from "@/components/ui/forms";
import { getErrorMessage } from "@/lib/api-error";
import {
  PaymentSettingsInputs,
  keyMode,
  parseOrigins,
  paymentSettingsSchema,
} from "@/validations/system-settings-schema";

const toInputs = (settings?: Settings): PaymentSettingsInputs => ({
  secretKey: "",
  publicKey: settings?.publicKey ?? "",
  baseUrl: settings?.baseUrl ?? "https://api.paystack.co",
  callbackUrl: settings?.callbackUrl ?? "",
  allowedOrigins: (settings?.allowedCallbackOrigins ?? []).join("\n"),
});

const toPayload = (values: PaymentSettingsInputs): PaymentSettingsPayload => ({
  baseUrl: values.baseUrl.trim(),
  callbackUrl: values.callbackUrl.trim(),
  allowedCallbackOrigins: parseOrigins(values.allowedOrigins),
  publicKey: values.publicKey.trim() || null,
  // Left out when blank, so the saved key is kept.
  ...(values.secretKey.trim() ? { secretKey: values.secretKey.trim() } : {}),
});

const ModeBadge = ({ mode }: { mode: string | null }) =>
  mode ? (
    <span
      className={
        mode === "LIVE"
          ? "rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800"
          : "rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800"
      }
    >
      {mode === "LIVE" ? "Live" : "Test"} mode
    </span>
  ) : null;

/** Paystack keys and URLs. The saved secret key is never shown, only whether one is set. */
export default function PaymentSettings() {
  const queryClient = useQueryClient();
  const {
    data: settings,
    isLoading,
    error: loadError,
    refetch,
  } = useGetPaymentSettings();
  const { mutate: save, isPending: isSaving } = useUpdatePaymentSettings();
  const { mutate: test, isPending: isTesting } = useTestPaymentSettings();
  const [showSecret, setShowSecret] = useState(false);
  const [confirming, setConfirming] = useState<PaymentSettingsPayload | null>(
    null,
  );
  const [error, setError] = useState("");
  const [testResult, setTestResult] = useState<PaymentTestResult | null>(null);

  const schema = useMemo(
    () =>
      paymentSettingsSchema({
        secretKeySet: !!settings?.secretKeySet,
        mode: settings?.mode ?? null,
      }),
    [settings?.secretKeySet, settings?.mode],
  );
  const { control, handleSubmit, reset, watch, formState } =
    useForm<PaymentSettingsInputs>({
      resolver: zodResolver(schema),
      defaultValues: toInputs(),
    });

  useEffect(() => {
    if (settings) reset(toInputs(settings));
  }, [settings, reset]);

  const newSecret = watch("secretKey");
  const newMode = keyMode(newSecret);

  if (isLoading) {
    return <p className="text-slate-500">Loading the payment settings...</p>;
  }
  if (loadError && !settings) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-slate-600">
          {getErrorMessage(loadError, "Could not load the payment settings.")}
        </p>
        <Button label="Try again" variant="outline" onClick={() => refetch()} />
      </div>
    );
  }

  const runTest = handleSubmit((values) => {
    setTestResult(null);
    setError("");
    test(toPayload(values), {
      onSuccess: setTestResult,
      onError: (err) =>
        setTestResult({
          ok: false,
          message: getErrorMessage(
            err,
            "Could not reach Paystack with these settings.",
          ),
        }),
    });
  });

  const confirmSave = handleSubmit((values) => {
    setError("");
    setConfirming(toPayload(values));
  });

  const doSave = () => {
    const payload = confirming;
    setConfirming(null);
    if (!payload) return;
    save(payload, {
      onSuccess: (saved) => {
        toast.success("The payment settings were saved");
        queryClient.setQueryData([QueryKeys.GET_PAYMENT_SETTINGS], saved);
        setShowSecret(false);
        setTestResult(null);
        reset(toInputs(saved));
      },
      onError: (err) =>
        setError(getErrorMessage(err, "Could not save the payment settings.")),
    });
  };

  const switchingMode =
    !!newMode && !!settings?.mode && newMode !== settings.mode;

  return (
    <div className="space-y-6">
      <section
        aria-label="Current payment settings"
        className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md border bg-slate-50 p-4 text-sm"
      >
        <span className="flex items-center gap-2 font-medium text-slate-800">
          <KeyRound size={16} /> Paystack
        </span>
        <span>
          Secret key:{" "}
          <span className="font-mono">
            {settings?.secretKeySet
              ? (settings.secretKeyHint ?? "set")
              : "not set"}
          </span>
        </span>
        <ModeBadge mode={settings?.mode ?? null} />
        <span className="text-slate-500">
          {settings?.source === "PORTAL" && settings.updatedAt
            ? `Last changed ${format(new Date(settings.updatedAt), "d MMM yyyy, h:mm a")}${settings.updatedBy ? ` by ${settings.updatedBy}` : ""}`
            : "Using the server's configuration"}
        </span>
      </section>

      <form
        onSubmit={confirmSave}
        noValidate
        className="space-y-4 rounded-md border p-4"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <PasswordField
              label="Secret key"
              name="secretKey"
              control={control}
              type={showSecret ? "text" : "password"}
              showPassword={showSecret}
              onIconClick={() => setShowSecret((shown) => !shown)}
              placeholder={
                settings?.secretKeySet
                  ? "Leave blank to keep the current key"
                  : "sk_live_..."
              }
              autoComplete="off"
              className="font-mono"
            />
            <p className="text-xs text-slate-500">
              Never shown again after saving. Used to start and verify payments
              and to check Paystack&apos;s webhook.
            </p>
          </div>
          <div className="space-y-1">
            <TextField
              label="Public key"
              name="publicKey"
              control={control}
              placeholder="pk_live_..."
              autoComplete="off"
              className="font-mono"
            />
            <p className="text-xs text-slate-500">
              Optional. Kept for reference; the portal starts payments with the
              secret key.
            </p>
          </div>
          <TextField
            label="Paystack API URL"
            name="baseUrl"
            control={control}
            placeholder="https://api.paystack.co"
            asterik
          />
          <TextField
            label="Callback page URL"
            name="callbackUrl"
            control={control}
            placeholder="https://eprocess.space/payment/callback"
            asterik
          />
          <div className="space-y-1 md:col-span-2">
            <TextArea
              label="Sites allowed to receive applicants back from Paystack"
              name="allowedOrigins"
              control={control}
              rows={4}
              placeholder={"https://eprocess.space\nhttp://localhost:5173"}
            />
            <p className="text-xs text-slate-500">
              One per line, as https://example.com with no path. The callback
              page&apos;s own site is always allowed.
            </p>
          </div>
        </div>

        {switchingMode && (
          <p
            role="alert"
            className="rounded-md bg-amber-50 p-3 text-sm text-amber-800"
          >
            This switches payments from {settings?.mode?.toLowerCase()} to{" "}
            {newMode?.toLowerCase()} mode.{" "}
            {newMode === "TEST"
              ? "Applicants will not be charged real money until a live key is saved."
              : "Applicants will be charged real money from now on."}
          </p>
        )}

        {testResult && (
          <p
            role="status"
            className={
              testResult.ok
                ? "flex items-center gap-2 rounded-md bg-green-50 p-3 text-sm text-green-800"
                : "flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700"
            }
          >
            {testResult.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {testResult.message}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            icon={PlugZap}
            label="Test connection"
            onClick={runTest}
            isLoading={isTesting}
            disabled={isTesting || isSaving}
            loadingText="Testing"
          />
          <Button
            type="submit"
            variant="success"
            label="Save payment settings"
            isLoading={isSaving}
            disabled={isSaving || !formState.isDirty}
            loadingText="Saving"
          />
          {formState.isDirty && (
            <Button
              type="button"
              variant="outline"
              label="Discard changes"
              onClick={() => {
                reset(toInputs(settings));
                setTestResult(null);
              }}
            />
          )}
        </div>
      </form>

      <ConfirmAlert
        open={!!confirming}
        title="Save the payment settings?"
        description={
          confirming?.secretKey
            ? "Payments started from now on use the new key. A wrong key stops applicants from paying, so use Test connection first if you haven't."
            : "Payments started from now on use these settings."
        }
        actionLabel="Save settings"
        handleClose={() => setConfirming(null)}
        handleSubmit={doSave}
      />
    </div>
  );
}
