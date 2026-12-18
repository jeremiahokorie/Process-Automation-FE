import { useState } from "react";
import { toast } from "sonner";
import { getBlobErrorMessage } from "@/lib/api-error";

/** Runs `openFile` or `downloadFile`, tracking which one is busy and showing its error. */
export default function useFileAction() {
  const [pendingKey, setPendingKey] = useState<string>();

  const runFileAction = async (
    key: string,
    action: () => Promise<void>,
    fallbackMessage: string,
  ) => {
    setPendingKey(key);
    try {
      await action();
    } catch (error) {
      toast.error(await getBlobErrorMessage(error, fallbackMessage));
    } finally {
      setPendingKey(undefined);
    }
  };

  return { runFileAction, pendingKey };
}
