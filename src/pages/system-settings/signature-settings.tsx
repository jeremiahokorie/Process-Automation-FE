import { AlertCircle, RotateCw } from "lucide-react";
import useGetSignatories from "@/api/settings/use-get-signatories";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import SignatoryCard from "./signatory-card";

function SkeletonCard() {
  return (
    <div
      aria-hidden
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="h-5 w-48 animate-pulse rounded bg-slate-100" />
      <div className="h-4 w-72 animate-pulse rounded bg-slate-100" />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="h-20 w-[300px] max-w-full animate-pulse rounded bg-slate-100" />
        <div className="space-y-3">
          <div className="h-9 animate-pulse rounded bg-slate-100" />
          <div className="h-9 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

/** The signature, name and title of each authority that signs permits and licences. */
export default function SignatureSettings() {
  const { data, isLoading, error, refetch, isFetching } = useGetSignatories();

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-xl font-semibold text-slate-900">Signatories</h3>
        <p className="text-slate-600">
          The signature, name and title printed on permits and licences. Changes
          apply to permits generated from now on; permits already issued keep
          their signature.
        </p>
      </div>

      {isLoading ? (
        <div
          className="space-y-5"
          role="status"
          aria-label="Loading the signatories"
        >
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <p className="flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            {getErrorMessage(error, "The signatories could not be loaded.")}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            icon={RotateCw}
            label="Retry"
            isLoading={isFetching}
            onClick={() => refetch()}
          />
        </div>
      ) : (
        (data ?? []).map((signatory) => (
          <SignatoryCard key={signatory.key} signatory={signatory} />
        ))
      )}
    </div>
  );
}
