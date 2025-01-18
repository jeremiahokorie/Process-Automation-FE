import { DisplayIcon } from "@/components";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import { EditOrderInputs, EditOrderSchema } from "@/validations/order-edit";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MessagesSquare } from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";

const OrderEdit = () => {
  const { control, handleSubmit } = useForm<EditOrderInputs>({
    resolver: zodResolver(EditOrderSchema),
    defaultValues: {
      waybillNumber: "",
    },
  });

  const processForm: SubmitHandler<EditOrderInputs> = async (data) => {
    console.log({ data });
  };
  return (
    <section className="p-4">
      <div className="flex items-center gap-5 py-5">
        <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
        <div>
          <p className="text-lg font-medium">Edit Order</p>
          <p className="text-sm text-gray-500">Edit all pending order</p>
        </div>
      </div>
      <div>
        <form>
          <div className="max-w-md">
            <TextField
              label="Waybill Number"
              name="waybillNumber"
              control={control}
              icon={<Mail size={18} />}
              iconPosition="left"
              placeholder="Enter your waybill number"
            />
          </div>
          <div className="py-4">
            <Button
              className="text-white hover:bg-flame"
              type="submit"
              label="Edit"
              onClick={handleSubmit(processForm)}
              // isLoading={isPending}
            />
          </div>
        </form>
      </div>
    </section>
  );
};

export default OrderEdit;
