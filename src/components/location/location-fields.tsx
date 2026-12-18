import { useMemo } from "react";
import { Control, useController } from "react-hook-form";
import Select from "react-select";
import useGetLgaWards from "@/api/lga/use-get-lga-wards";
import useGetLocalGovernments from "@/api/lga/use-get-local-governments";
import { toSortedOptions } from "@/lib/location";
import { reactSelectStyle } from "@/lib/style";

interface IProps {
  /** A form with `localGovernmentId` and `wardId` string fields. */
  control: Control<any>;
  /** The location may be left out, so the LGA can be cleared. */
  optional?: boolean;
  /** The API's message about the chosen LGA or ward. */
  serverError?: string;
}

const LGA = "localGovernmentId";
const WARD = "wardId";

/**
 * Searchable LGA and ward dropdowns. The wards are those of the chosen LGA,
 * and choosing another LGA clears the ward. Renders two grid cells (and the
 * API's message, if any), so place it in the form's own grid.
 */
export default function LocationFields({
  control,
  optional = false,
  serverError,
}: IProps) {
  const lga = useController({ control, name: LGA });
  const ward = useController({ control, name: WARD });
  const lgaId: string = lga.field.value || "";

  const {
    data: lgas,
    isLoading: isLgaLoading,
    isError: isLgaError,
  } = useGetLocalGovernments();
  const {
    data: wards,
    isLoading: isWardLoading,
    isError: isWardError,
  } = useGetLgaWards(lgaId || undefined);

  const lgaOptions = useMemo(() => toSortedOptions(lgas), [lgas]);
  const wardOptions = useMemo(() => toSortedOptions(wards), [wards]);
  const hasNoWards = !!lgaId && !isWardLoading && wards?.length === 0;

  const lgaError = lga.fieldState.error?.message;
  const wardError = ward.fieldState.error?.message;

  return (
    <>
      <div>
        <label htmlFor={LGA} className="input-label">
          Local government area
        </label>
        <Select
          inputId={LGA}
          name={LGA}
          ref={lga.field.ref}
          options={lgaOptions}
          value={lgaOptions.find(({ value }) => value === lgaId) ?? null}
          onChange={(option) => {
            lga.field.onChange(option?.value ?? "");
            // A ward belongs to one local government.
            ward.field.onChange("");
          }}
          onBlur={lga.field.onBlur}
          isLoading={isLgaLoading}
          isClearable={optional}
          isSearchable
          placeholder={isLgaLoading ? "Loading…" : "Search or choose the LGA"}
          noOptionsMessage={() =>
            isLgaError
              ? "The local government areas could not be loaded"
              : "No local government area matches"
          }
          aria-invalid={!!lgaError}
          styles={reactSelectStyle({ [LGA]: lga.fieldState.error }, LGA, false)}
          menuPortalTarget={document.body}
          maxMenuHeight={300}
        />
        {lgaError && <p className="mt-1 text-sm text-red-500">{lgaError}</p>}
      </div>
      <div>
        <label htmlFor={WARD} className="input-label">
          Ward
        </label>
        <Select
          // Forget what was typed when the LGA changes.
          key={lgaId}
          inputId={WARD}
          name={WARD}
          ref={ward.field.ref}
          options={wardOptions}
          value={
            wardOptions.find(({ value }) => value === ward.field.value) ?? null
          }
          onChange={(option) => ward.field.onChange(option?.value ?? "")}
          onBlur={ward.field.onBlur}
          isDisabled={!lgaId || isWardLoading || hasNoWards}
          isLoading={!!lgaId && isWardLoading}
          isSearchable
          placeholder={
            !lgaId
              ? "Choose the local government area first"
              : isWardLoading
                ? "Loading wards…"
                : "Search or choose the ward"
          }
          noOptionsMessage={() =>
            isWardError ? "The wards could not be loaded" : "No ward matches"
          }
          aria-invalid={!!wardError}
          styles={reactSelectStyle(
            { [WARD]: ward.fieldState.error },
            WARD,
            !lgaId || isWardLoading || hasNoWards,
          )}
          menuPortalTarget={document.body}
          maxMenuHeight={300}
        />
        {wardError && <p className="mt-1 text-sm text-red-500">{wardError}</p>}
        {hasNoWards && (
          <p role="alert" className="mt-1 text-sm text-red-500">
            No wards are listed for this LGA yet
          </p>
        )}
      </div>
      {serverError && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 md:col-span-2"
        >
          {serverError}
        </p>
      )}
    </>
  );
}
