/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from "@hookform/resolvers/zod";
import { SubmitHandler, useForm } from "react-hook-form";
import { useEffect } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import Modal from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import useGlobalProvider from "@/hooks/use-global-provider";
import QueryKeys from "@/api/query-keys";
import { EntityType, RequestMethod } from "@/types/enum";
import useMutateLocalGovernment from "@/api/lga/use-mutate-local-government";
import { z } from "zod";

const LGASchema = z.object({
  name: z.string().min(2, "LGA name is required"),
  headquarters: z.string().optional(),
});

type LGAInputs = z.infer<typeof LGASchema>;

const initialValues: LGAInputs = {
  name: "",
  headquarters: "",
};

const LgaModal = () => {
  const queryClient = useQueryClient();
  const { isModalOpen, onModalClose, entity } = useGlobalProvider();
  const { mutate: mutateLga, isPending } = useMutateLocalGovernment();

  const { control, handleSubmit, reset } = useForm<LGAInputs>({
    resolver: zodResolver(LGASchema),
    defaultValues: initialValues,
  });

  const processForm: SubmitHandler<LGAInputs> = async (payload) => {
    mutateLga(
      {
        requestMethod: RequestMethod.POST,
        requestPayload: payload,
      },
      {
        onSuccess: (res: any) => {
          toast.success("LGA", {
            description: res?.data?.message ?? "LGA created successfully",
          });
          queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_LOCAL_GOVERNMENTS],
          });
          onModalClose();
          reset(initialValues);
        },
        onError: (err: any) => {
          const message =
            err?.response?.data?.message ??
            err?.response?.data?.title ??
            "Failed to create LGA";
          toast.error(message);
        },
      },
    );
  };

  useEffect(() => {
    if (!isModalOpen) reset(initialValues);
  }, [isModalOpen, reset]);

  return (
    <Modal
      title="Create Local Government"
      open={isModalOpen && entity === EntityType.LGA_WARD}
      handleClose={onModalClose}
      size="lg"
    >
      <form onSubmit={handleSubmit(processForm)}>
        <section className="flex flex-col space-y-3 p-4">
          <TextField label="LGA Name" name="name" control={control} />
          <TextField
            label="Headquarters"
            name="headquarters"
            control={control}
          />
        </section>
        <div className="flex items-center justify-between gap-10 p-4">
          <Button
            label="Close"
            variant="outline"
            size="lg"
            disabled={isPending}
            className="px-8"
            type="button"
            onClick={() => {
              reset(initialValues);
              onModalClose();
            }}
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
};

export default LgaModal;
