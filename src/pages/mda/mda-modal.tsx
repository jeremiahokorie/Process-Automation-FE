/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from "@hookform/resolvers/zod";
// import { useQueryClient } from "@tanstack/react-query";
import { SubmitHandler, useForm } from "react-hook-form";
// import { toast } from "sonner";
// import QueryKeys from "@/api/query-keys";
// import { EntityType, RequestMethod } from "@/types/enum";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { TextField } from "@/components/ui/forms";
import { MDAInputs, MDASchema } from "@/validations/mda-schema";
import { useEffect } from "react";
import useGlobalProvider from "@/hooks/use-global-provider";
import { EntityType, RequestMethod } from "@/types/enum";
import useMutateMDA from "@/api/mda/use-mutate-mda";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";

const initialValues = {
  name: "",
  code: "",
};

export default function MdaModal() {
  const queryClient = useQueryClient();
  const { isModalOpen, onModalClose, entity, isEdit } = useGlobalProvider();
  const { mutate: mutateMDA, isPending } = useMutateMDA();

  const { control, handleSubmit, reset } = useForm<MDAInputs>({
    resolver: zodResolver(MDASchema),
    defaultValues: initialValues,
  });

  const processForm: SubmitHandler<MDAInputs> = async (payload) => {
    const requestPayload = {
      ...payload,
    } as any;

    mutateMDA(
      {
        requestMethod: isEdit ? RequestMethod.PUT : RequestMethod.POST,
        requestPayload,
        // id: formData?.id,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("MDA", { description: res?.data?.message });
          queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_MDA] });
          onModalClose();
          reset();
        },
        onError: (err: any) => {
          const { message } = err.response.data;
          toast.error(message);
        },
      },
    );

    console.log({ requestPayload });
  };

  useEffect(() => {
    if (!isModalOpen) reset({ ...initialValues });
  }, [isModalOpen, reset]);

  return (
    <Modal
      title="Create MDA"
      open={isModalOpen && EntityType.MDA === entity}
      handleClose={onModalClose}
      size="lg"
    >
      <form onSubmit={handleSubmit(processForm)}>
        <section className="flex flex-col space-y-3 p-4">
          <div>
            <TextField label="MDA Name" name="name" control={control} />
          </div>
          <div>
            <TextField label="MDA Code" name="code" control={control} />
          </div>
        </section>
        <div className="flex items-center justify-between gap-10 p-4">
          <Button
            label="Close"
            variant="outline"
            size="lg"
            disabled={isPending}
            className="px-8"
            onClick={() => {
              reset();
              onModalClose();
            }}
            type="button"
          />
          <Button
            label="Submit"
            className="px-8 bg-green-700 text-white hover:bg-green-700"
            type="submit"
            onClick={handleSubmit(processForm)}
            isLoading={isPending}
          />
        </div>
      </form>
    </Modal>
  );
}
