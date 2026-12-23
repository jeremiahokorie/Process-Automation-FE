import { Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { Control, UseFormSetValue, useWatch } from "react-hook-form";
import useGetRevenueItems from "@/api/demand-notices/use-get-revenue-items";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/forms";
import { formatNaira, lineTotal } from "@/lib/demand-notices";
import type { NoticeInputs } from "@/validations/demand-notice-schema";

interface IProps {
  index: number;
  control: Control<NoticeInputs>;
  setValue: UseFormSetValue<NoticeInputs>;
  mdaOptions: { value: string; label: string }[];
  /** On a standard notice every line has the first line's MDA. */
  mdaLocked: boolean;
  canRemove: boolean;
  onRemove: () => void;
}

/** One liability: who collects it, for what period, under which law, and how much. */
export default function LiabilityRow({
  index,
  control,
  setValue,
  mdaOptions,
  mdaLocked,
  canRemove,
  onRemove,
}: IProps) {
  const name = `lines.${index}` as const;
  const line = useWatch({ control, name });
  const { data: items, isFetching } = useGetRevenueItems(line?.mdaId);

  // A revenue item belongs to an MDA, so changing the MDA clears it.
  const lastMda = useRef(line?.mdaId);
  useEffect(() => {
    if (lastMda.current !== line?.mdaId) {
      if (lastMda.current !== undefined) {
        setValue(`${name}.revenueHeadId`, "", { shouldValidate: false });
      }
      lastMda.current = line?.mdaId;
    }
  }, [line?.mdaId, name, setValue]);

  const itemOptions = (items ?? []).map((item) => ({
    value: String(item.id),
    label: `${item.name} (${item.revenueHeadCode})`,
  }));

  return (
    <fieldset className="space-y-3 rounded-md border p-3">
      <div className="flex items-center justify-between">
        <legend className="font-semibold">Liability {index + 1}</legend>
        <div className="flex items-center gap-3">
          <span className="text-sm">
            Line total: <strong>{formatNaira(lineTotal(line ?? {}))}</strong>
          </span>
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-red-700"
              aria-label={`Remove liability ${index + 1}`}
              onClick={onRemove}
            >
              <Trash2 size={16} />
            </Button>
          )}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <SelectField
            name={`${name}.mdaId`}
            control={control}
            label="MDA"
            options={mdaOptions}
            placeholder="Choose the MDA"
            disabled={mdaLocked}
          />
          {mdaLocked && (
            <p className="mt-1 text-xs text-slate-500">
              A standard notice is for one MDA: the first liability's.
            </p>
          )}
        </div>
        <div>
          <SelectField
            name={`${name}.revenueHeadId`}
            control={control}
            label="Revenue item"
            options={itemOptions}
            disabled={!line?.mdaId || isFetching}
            placeholder={
              !line?.mdaId
                ? "Choose the MDA first"
                : isFetching
                  ? "Loading…"
                  : itemOptions.length
                    ? "Choose the revenue item"
                    : "Nothing can be billed for this MDA"
            }
          />
        </div>
        <div>
          <TextField
            id={`${name}.periodFrom`}
            name={`${name}.periodFrom`}
            control={control}
            type="date"
            label="Period from"
          />
        </div>
        <div>
          <TextField
            id={`${name}.periodTo`}
            name={`${name}.periodTo`}
            control={control}
            type="date"
            label="Period to"
          />
        </div>
        <div className="md:col-span-2">
          <TextField
            id={`${name}.legalBasis`}
            name={`${name}.legalBasis`}
            control={control}
            label="Legal basis"
            placeholder="e.g. Revenue Administration Law 2020, s.12"
          />
        </div>
        <div className="md:col-span-2">
          <TextField
            id={`${name}.description`}
            name={`${name}.description`}
            control={control}
            label="Description (optional)"
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {(["principal", "penalty", "interest"] as const).map((field) => (
          <div key={field}>
            <TextField
              id={`${name}.${field}`}
              name={`${name}.${field}`}
              control={control}
              label={`${field.charAt(0).toUpperCase()}${field.slice(1)} (₦)${field === "principal" ? "" : " (optional)"}`}
              inputMode="decimal"
              placeholder="0.00"
            />
          </div>
        ))}
      </div>
    </fieldset>
  );
}
