import { useState } from "react";
import EventFileUpload from "./batch-file-upload";
import { Button } from "@/components/ui/button";
import { DisplayIcon } from "@/components";
import { MessagesSquare } from "lucide-react";
import useMutateBatchUploadShipmentsPickup from "@/api/shipping/use-mutate-bulkpickup";
import { toast } from "sonner";

const initialState = {
  result: {},
  preview: "",
  hasFile: false,
  error: [],
};

const BatchUpload = () => {
  const [file, setFile] = useState<any>(initialState);
  const resetFile = () => setFile(initialState);
  const { isPending, mutate: batchUploadPickUp } =
    useMutateBatchUploadShipmentsPickup();

  const processForm = (e: any) => {
    e.preventDefault();
    const formData: any = new FormData();
    formData.append("file", file?.result);
    batchUploadPickUp(formData, {
      onSuccess: (res) => {
        console.log({ res });
      },
      onError: (err: any) => {
        console.log({ err });
        toast.error("Failed", { description: err?.response?.data?.Message });
      },
    });
  };
  return (
    <section>
      <div className="flex flex-col gap-10 p-4">
        <div className="flex items-center gap-5">
          <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
          <div>
            <p className="text-lg font-medium">Batch Upload</p>
            <p className="text-sm text-gray-500">Upload multiple delivery</p>
          </div>
        </div>
        <form className="">
          <div className="">
            <EventFileUpload
              resetFile={resetFile}
              file={file}
              setFile={setFile}
            />
          </div>
          <div className="py-3">
            <Button
              className="text-white hover:bg-flame w-1/4"
              type="submit"
              label="Upload"
              onClick={processForm}
              isLoading={isPending}
            />
          </div>
        </form>
      </div>
    </section>
  );
};

export default BatchUpload;
