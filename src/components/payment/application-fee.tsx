import useGetFees from "@/api/payment/use-get-fees";
import { ServiceType } from "@/api/payment/types";
import { nairaFormat } from "@/lib/helpers";

/** The fee for an application type, shown on its form before it is submitted. */
export default function ApplicationFee({
  serviceType,
}: {
  serviceType: ServiceType;
}) {
  const { data: fees, isLoading, isError } = useGetFees();
  const amount = fees?.find((fee) => fee.serviceType === serviceType)?.amount;

  const renderNote = () => {
    if (isLoading) return "Loading fee...";
    if (isError) {
      return "We could not load the fee. You will see it before you pay.";
    }
    if (amount == null) {
      return "The fee is not available yet. You can submit now and pay once it is set.";
    }
    return "You will pay this online after you submit the form.";
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-green-200 bg-green-50 p-4">
      <div>
        <p className="font-semibold text-gray-900">Application fee</p>
        <p className="text-sm text-gray-600">{renderNote()}</p>
      </div>
      {amount != null && (
        <p className="whitespace-nowrap text-xl font-bold text-green-700">
          {nairaFormat.format(amount)}
        </p>
      )}
    </div>
  );
}
