import { DisplayIcon } from "@/components";
import { MessagesSquare } from "lucide-react";
import FloatingTextField from "@/components/ui/forms/floating-input";
import { Button } from "@/components/ui/button";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  AmountPayableInputs,
  TopUpWalletSchema,
} from "@/validations/topup-wallet-schema";
import useMutateFundWallet from "@/api/shipping/use-mutate-topup";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";

const WalletTopUp = () => {
  const { control, reset, handleSubmit } = useForm<any>({
    resolver: zodResolver(TopUpWalletSchema),
    mode: "onChange",
    defaultValues: {
      amountPayable: "",
    },
  });

  const { isPending, mutate: topUpWallet } = useMutateFundWallet();

  const processForm: SubmitHandler<AmountPayableInputs> = async (data) => {
    const formattedData = {
      amountPayable: Number(data.amountPayable),
    };
    topUpWallet(formattedData, {
      onSuccess: (res) => {
        console.log({ res });
        if (res?.data?.status === true) {
          toast.success("Successful", {
            description: res?.data?.message,
          });
          reset();

          const width = 600;
          const height = 700;
          const left = window.screen.width / 2 - width / 2;
          const top = window.screen.height / 2 - height / 2;

          window.open(
            res?.data?.authorizationUrl,
            "PaymentWindow",
            `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
          );
        } else toast.error("Failed", { description: "Failed to checkout" });
      },
      onError: (err: any) => {
        console.log({ err });
        toast.error("Failed", { description: err?.response?.data?.Message });
      },
    });
  };

  return (
    <section className="p-4">
      <div className="flex items-center gap-5 py-5">
        <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
        <div>
          <p className="text-lg font-medium">Wallet Topup</p>
          <p className="text-sm text-gray-500">
            This is to topup merchant wallet
          </p>
        </div>
      </div>
      <div>
        <form
          onSubmit={handleSubmit(processForm)}
          className="flex items-center gap-6"
        >
          <div className="max-w-md md:pt-4">
            <FloatingTextField
              type="number"
              label="Amount Payable"
              control={control}
              name="amountPayable"
            />
          </div>
          <div className="-mt-4 md:-mt-0">
            <Button
              className="text-white hover:bg-flame md:w-48 py-6"
              type="button"
              label="Top Up"
              onClick={handleSubmit(processForm)}
              isLoading={isPending}
            />
          </div>
        </form>
      </div>
    </section>
  );
};

export default WalletTopUp;
