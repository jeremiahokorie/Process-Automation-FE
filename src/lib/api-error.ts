const STATUS_MESSAGES: Record<number, string> = {
  402: "This application has not been paid for yet, so it cannot be reviewed.",
  403: "Your role does not allow this action.",
  404: "Not found, or it belongs to someone else.",
  409: "This action is not possible right now.",
  502: "Paystack is unavailable right now. Please try again.",
  503: "Paystack is unavailable right now. Please try again.",
};

/** The API's own message, or a plain explanation when it did not send one. */
export function getErrorMessage(
  error: any,
  fallback = "Something went wrong. Please try again.",
): string {
  return (
    error?.response?.data?.message ||
    STATUS_MESSAGES[error?.response?.status] ||
    fallback
  );
}

/** Same as getErrorMessage, for requests made with `responseType: "blob"`. */
export async function getBlobErrorMessage(error: any, fallback?: string) {
  const data = error?.response?.data;
  if (data instanceof Blob) {
    try {
      const { message } = JSON.parse(await data.text());
      if (message) return message as string;
    } catch {
      // Not JSON: use the status instead.
    }
  }
  return getErrorMessage(error, fallback);
}

export const isPaystackUnavailable = (error: any) =>
  [502, 503].includes(error?.response?.status);
