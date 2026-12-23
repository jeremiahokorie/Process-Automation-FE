import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import type { DemandNotice } from "@/api/demand-notices/types";
import useDemandNoticeAction from "@/api/demand-notices/use-demand-notice-action";
import useGetDemandNotice from "@/api/demand-notices/use-get-demand-notice";
import useMutateDemandNotice from "@/api/demand-notices/use-mutate-demand-notice";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/forms";
import { getErrorMessage } from "@/lib/api-error";
import {
  formatNaira,
  grandTotal,
  isAddressError,
  noticeLabel,
} from "@/lib/demand-notices";
import { cn } from "@/lib/utils";
import { RequestMethod } from "@/types/enum";
import {
  EMPTY_LINE,
  fromLine,
  NoticeInputs,
  NoticeSchema,
  toNoticeRequest,
} from "@/validations/demand-notice-schema";
import ApiErrorAlert from "./components/api-error-alert";
import NoticeLinks from "./components/notice-links";
import LiabilityRow from "./liability-row";
import PayerPicker from "./payer-picker";
import useMdaOptions from "./use-mda-options";
import { useReloadNotices } from "./use-notice-step";

const TYPES = [
  {
    value: "STANDARD",
    label: "Standard",
    help: "one MDA.",
  },
  {
    value: "CONSOLIDATED",
    label: "Consolidated (CDN)",
    help: "several MDAs or revenue items on one bill.",
  },
] as const;

const MAX_LINES = 50;

/** `/demand-notices/new` and `/demand-notices/:id/edit`. */
export default function DemandNoticeEditorPage() {
  const { id } = useParams();
  const { data: notice, isLoading, error } = useGetDemandNotice(id);
  if (!id) return <NoticeEditor />;
  if (isLoading)
    return <p className="p-6 text-slate-500">Loading the notice…</p>;
  if (error || !notice) {
    return (
      <p role="alert" className="p-6 text-red-700">
        {getErrorMessage(error, "Could not load this notice.")}
      </p>
    );
  }
  if (!notice.actions.includes("EDIT")) {
    return (
      <div className="space-y-2 p-6">
        <p>
          {noticeLabel(notice)} can no longer be edited. An issued notice is
          corrected with a revision.
        </p>
        <Link
          to={`/demand-notices/${notice.id}`}
          className="text-blue-700 underline"
        >
          Open the notice
        </Link>
      </div>
    );
  }
  return <NoticeEditor key={notice.id} notice={notice} />;
}

function defaultsFrom(notice?: DemandNotice): NoticeInputs {
  if (!notice) {
    return {
      payer: null,
      type: "STANDARD",
      payerAddress: "",
      notes: "",
      lines: [EMPTY_LINE],
    };
  }
  return {
    payer: {
      id: notice.payerId,
      name: notice.payerName,
      email: notice.payerEmail,
      phone: notice.payerPhone,
      absin: notice.payerAbsin,
      address: notice.payerAddress,
    },
    type: notice.type,
    payerAddress: notice.payerAddress ?? "",
    notes: notice.notes ?? "",
    lines: notice.lines.length ? notice.lines.map(fromLine) : [EMPTY_LINE],
  };
}

function NoticeEditor({ notice }: { notice?: DemandNotice }) {
  const navigate = useNavigate();
  const location = useLocation();
  const reload = useReloadNotices();
  const save = useMutateDemandNotice();
  const submit = useDemandNoticeAction();
  const { options: mdaOptions } = useMdaOptions();
  // A refusal on submit after the first save is carried here from the new page.
  const [error, setError] = useState<string>(
    (location.state as { error?: string } | null)?.error ?? "",
  );
  const isPending = save.isPending || submit.isPending;

  const { control, handleSubmit, setValue, formState } = useForm<NoticeInputs>({
    resolver: zodResolver(NoticeSchema),
    defaultValues: defaultsFrom(notice),
  });
  const { fields, append, remove } = useFieldArray({ control, name: "lines" });
  const type = useWatch({ control, name: "type" });
  const lines = useWatch({ control, name: "lines" });
  const payer = useWatch({ control, name: "payer" });
  const firstMda = lines?.[0]?.mdaId;

  // Choosing a payer fills in their address on record, which can be changed.
  const lastPayer = useRef(payer?.id);
  useEffect(() => {
    if (payer?.id !== lastPayer.current) {
      lastPayer.current = payer?.id;
      setValue("payerAddress", payer?.address ?? "");
    }
  }, [payer, setValue]);

  // A standard notice is for one MDA: every line follows the first.
  useEffect(() => {
    if (type !== "STANDARD") return;
    lines?.forEach((line, index) => {
      if (index > 0 && line.mdaId !== firstMda) {
        setValue(`lines.${index}.mdaId`, firstMda ?? "");
      }
    });
  }, [type, firstMda, lines, setValue]);

  const showError = (err: unknown) => {
    const message = getErrorMessage(err, "Could not save the notice.");
    setError(message);
    if (isAddressError(message)) {
      // The shared TextArea keeps no ref for setFocus, so find it by its id.
      const address = document.getElementById("payerAddress");
      address?.scrollIntoView({ block: "center" });
      address?.focus();
    } else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSave = (andSubmit: boolean) =>
    handleSubmit((form) => {
      setError("");
      save.mutate(
        {
          requestPayload: toNoticeRequest(form, notice?.businessId),
          requestMethod: notice ? RequestMethod.PUT : RequestMethod.POST,
          id: notice?.id,
        },
        {
          onSuccess: (saved) => {
            reload();
            if (!andSubmit) {
              toast.success("Draft saved");
              navigate(`/demand-notices/${saved.id}`);
              return;
            }
            submit.mutate(
              { id: saved.id, path: "submit" },
              {
                onSuccess: () => {
                  reload();
                  toast.success("Submitted for approval");
                  navigate(`/demand-notices/${saved.id}`);
                },
                onError: (err) => {
                  toast.info("The draft was saved, but not submitted.");
                  if (notice) showError(err);
                  else
                    navigate(`/demand-notices/${saved.id}/edit`, {
                      replace: true,
                      state: { error: getErrorMessage(err) },
                    });
                },
              },
            );
          },
          onError: showError,
        },
      );
    });

  const linesError = (
    formState.errors.lines as { message?: string } | undefined
  )?.message;

  return (
    <div className="space-y-4 p-6">
      <div>
        <h2 className="text-2xl font-semibold">
          {notice ? `Edit ${noticeLabel(notice)}` : "New demand notice"}
        </h2>
        <p className="text-sm text-gray-600">
          Every liability needs the law and section that impose it. The notice
          is checked by a super admin before it is issued.
        </p>
      </div>
      {notice && (
        <NoticeLinks
          notice={notice}
          linkTo={(ref) => `/demand-notices/${ref.id}`}
        />
      )}
      {notice?.status === "REJECTED" && notice.decisionNote && (
        <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Sent back{notice.decidedBy ? ` by ${notice.decidedBy}` : ""}:{" "}
          {notice.decisionNote}
        </p>
      )}
      <ApiErrorAlert message={error} />

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSave(false)();
        }}
        className="space-y-4"
      >
        <section className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
          <h3 className="text-lg font-semibold">Who is billed</h3>
          <PayerPicker control={control} disabled={!!notice?.revisionOf} />
          <div>
            <TextArea
              name="payerAddress"
              control={control}
              rows={2}
              label="Address for service"
              placeholder="Leave empty to use the business or profile address"
            />
          </div>
        </section>

        <section className="space-y-3 rounded-lg border bg-white p-4 shadow-sm">
          <h3 className="text-lg font-semibold">Type</h3>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <div
                role="radiogroup"
                aria-label="Notice type"
                className="grid gap-2 sm:grid-cols-2"
              >
                {TYPES.map((option) => (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-md border p-3 text-sm",
                      field.value === option.value &&
                        "border-green-600 bg-green-50",
                    )}
                  >
                    <input
                      type="radio"
                      name="type"
                      value={option.value}
                      checked={field.value === option.value}
                      onChange={() => field.onChange(option.value)}
                      className="mt-1 accent-green-700"
                    />
                    <span>
                      <span className="font-semibold">{option.label}:</span>{" "}
                      {option.help}
                    </span>
                  </label>
                ))}
              </div>
            )}
          />
        </section>

        <section className="space-y-3 rounded-lg border bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">Liabilities</h3>
            <p className="text-sm">
              Grand total:{" "}
              <strong className="text-lg">
                {formatNaira(grandTotal(lines ?? []))}
              </strong>
            </p>
          </div>
          {fields.map((field, index) => (
            <LiabilityRow
              key={field.id}
              index={index}
              control={control}
              setValue={setValue}
              mdaOptions={mdaOptions}
              mdaLocked={type === "STANDARD" && index > 0}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
            />
          ))}
          {linesError && <p className="text-sm text-red-500">{linesError}</p>}
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            disabled={fields.length >= MAX_LINES}
            onClick={() =>
              append({
                ...EMPTY_LINE,
                mdaId: type === "STANDARD" ? (firstMda ?? "") : "",
              })
            }
          >
            <Plus size={16} /> Add liability
          </Button>
        </section>

        <section className="space-y-3 rounded-lg border bg-white p-4 shadow-sm">
          <TextArea
            name="notes"
            control={control}
            rows={3}
            label="Internal notes (never shown to the payer)"
          />
        </section>

        <ApiErrorAlert message={error} />
        <div className="flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() =>
              navigate(
                notice ? `/demand-notices/${notice.id}` : "/demand-notices",
              )
            }
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="outline"
            label="Save draft"
            disabled={isPending}
          />
          <Button
            type="button"
            variant="primary"
            label="Save and submit"
            loadingText="Saving"
            disabled={isPending}
            isLoading={isPending}
            onClick={() => onSave(true)()}
          />
        </div>
      </form>
    </div>
  );
}
