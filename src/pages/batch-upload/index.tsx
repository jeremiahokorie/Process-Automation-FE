import React, { useState } from "react";
import EventFileUpload from "./batch-file-upload";
import { Button } from "@/components/ui/button";
import { DisplayIcon } from "@/components";
import { MessagesSquare } from "lucide-react";

const initialState = {
  result: {},
  preview: "",
  hasFile: false,
  error: [],
};

const BatchUpload = () => {
  const [file, setFile] = useState<any>(initialState);
  const resetFile = () => setFile(initialState);

  const processForm = (e: any) => {
    e.preventDefault();
    console.log({ file });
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
              // isLoading={isPending}
            />
          </div>
        </form>
      </div>
    </section>
  );
};

export default BatchUpload;
