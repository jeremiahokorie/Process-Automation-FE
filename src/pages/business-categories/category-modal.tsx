import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import useMutateBusinessCategory from "@/api/business/use-mutate-business-category";
import { BusinessCategory } from "@/api/business/types";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { TextArea, TextField } from "@/components/ui/forms";
import useGlobalProvider from "@/hooks/use-global-provider";
import { getErrorMessage } from "@/lib/api-error";
import { EntityType, RequestMethod } from "@/types/enum";
import {
  BusinessCategoryInputs,
  BusinessCategorySchema,
} from "@/validations/business-category-schema";

const initialValues: BusinessCategoryInputs = {
  name: "",
  description: "",
  active: true,
};

/** Creates a business category, or edits the one in the global provider's `formData`. */
export default function CategoryModal() {
  const queryClient = useQueryClient();
  const { isModalOpen, onModalClose, entity, isEdit, formData } =
    useGlobalProvider();
  const category = isEdit ? (formData as BusinessCategory) : undefined;
  const open = isModalOpen && entity === EntityType.BUSINESS_CATEGORY;
  const { mutate: saveCategory, isPending } = useMutateBusinessCategory();
  const [error, setError] = useState("");

  const { control, handleSubmit, reset } = useForm<BusinessCategoryInputs>({
    resolver: zodResolver(BusinessCategorySchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (!open) return;
    setError("");
    reset(
      category
        ? {
            name: category.name,
            description: category.description ?? "",
            active: category.active,
          }
        : initialValues,
    );
  }, [open, category, reset]);

  const processForm: SubmitHandler<BusinessCategoryInputs> = (data) => {
    setError("");
    saveCategory(
      {
        requestMethod: category ? RequestMethod.PUT : RequestMethod.POST,
        requestPayload: data,
        id: category?.id,
      },
      {
        onSuccess: () => {
          toast.success(
            category ? `${data.name} was updated` : `${data.name} was added`,
          );
          queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_BUSINESS_CATEGORIES],
          });
          onModalClose();
        },
        onError: (err) =>
          setError(getErrorMessage(err, "Could not save this category.")),
      },
    );
  };

  return (
    <Modal
      title={category ? "Edit business category" : "New business category"}
      open={open}
      handleClose={onModalClose}
      size="lg"
    >
      <form onSubmit={handleSubmit(processForm)}>
        <section className="flex flex-col space-y-3 p-4">
          <div>
            <TextField label="Name" name="name" control={control} />
          </div>
          <div>
            <TextArea
              label="Description (optional)"
              name="description"
              control={control}
              rows={3}
            />
          </div>
          <Controller
            name="active"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => onChange(e.target.checked)}
                  onBlur={onBlur}
                  className="h-4 w-4 accent-green-700"
                />
                Active: offered on the registration form
              </label>
            )}
          />
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
        </section>
        <div className="flex items-center justify-between gap-10 p-4">
          <Button
            label="Close"
            variant="outline"
            size="lg"
            disabled={isPending}
            className="px-8"
            onClick={onModalClose}
            type="button"
          />
          <Button
            label="Save"
            className="px-8 bg-green-700 text-white hover:bg-green-700"
            type="submit"
            isLoading={isPending}
            disabled={isPending}
          />
        </div>
      </form>
    </Modal>
  );
}
