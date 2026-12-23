import debounce from "lodash/debounce";
import { useMemo } from "react";
import { Control, Controller } from "react-hook-form";
import AsyncSelect from "react-select/async";
import type { PayerOption } from "@/api/demand-notices/types";
import {
  MIN_PAYER_SEARCH,
  searchPayers,
} from "@/api/demand-notices/use-get-demand-notice-payers";

const describe = (payer: PayerOption) =>
  [payer.email, payer.absin && `ABSIN ${payer.absin}`, payer.phone]
    .filter(Boolean)
    .join(" · ");

/** Finds the payer by name, email, ABSIN, phone or NIN, as they type. */
export default function PayerPicker({
  control,
  disabled,
}: {
  control: Control<any>;
  disabled?: boolean;
}) {
  const loadOptions = useMemo(
    () =>
      debounce((input: string, callback: (options: PayerOption[]) => void) => {
        if (input.trim().length < MIN_PAYER_SEARCH) {
          callback([]);
          return;
        }
        searchPayers(input.trim())
          .then(callback)
          .catch(() => callback([]));
      }, 400),
    [],
  );

  return (
    <Controller
      control={control}
      name="payer"
      render={({ field, fieldState }) => (
        <div>
          <label htmlFor="payer" className="input-label">
            Payer
          </label>
          <AsyncSelect<PayerOption>
            inputId="payer"
            ref={field.ref}
            value={field.value}
            onChange={(payer) => field.onChange(payer)}
            onBlur={field.onBlur}
            loadOptions={loadOptions}
            isDisabled={disabled}
            isClearable
            placeholder="Search name, email, ABSIN, phone or NIN"
            getOptionValue={(payer) => String(payer.id)}
            getOptionLabel={(payer) => payer.name}
            formatOptionLabel={(payer, { context }) =>
              context === "menu" ? (
                <div>
                  <p className="font-medium">{payer.name}</p>
                  <p className="text-xs text-slate-500">{describe(payer)}</p>
                </div>
              ) : (
                <span>
                  {payer.name}
                  {describe(payer) && (
                    <span className="text-slate-500"> · {describe(payer)}</span>
                  )}
                </span>
              )
            }
            noOptionsMessage={({ inputValue }) =>
              inputValue.trim().length < MIN_PAYER_SEARCH
                ? `Type at least ${MIN_PAYER_SEARCH} characters`
                : "No payer found"
            }
            loadingMessage={() => "Searching…"}
            menuPortalTarget={document.body}
            styles={{
              menuPortal: (base) => ({ ...base, zIndex: 999 }),
              control: (base) => ({
                ...base,
                minHeight: 46,
                borderColor: fieldState.error ? "red" : base.borderColor,
              }),
            }}
          />
          {disabled && (
            <p className="mt-1 text-xs text-slate-500">
              A revision stays addressed to the same payer.
            </p>
          )}
          {fieldState.error && (
            <p className="mt-1 text-sm text-red-500">
              {fieldState.error.message}
            </p>
          )}
        </div>
      )}
    />
  );
}
