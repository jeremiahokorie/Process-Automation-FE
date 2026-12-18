import { toast } from "sonner";

export default async function copyText(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(message);
  } catch {
    // Refused by the browser, or the page is not on HTTPS.
    toast.error("Could not copy. Show the text and copy it yourself.");
  }
}
