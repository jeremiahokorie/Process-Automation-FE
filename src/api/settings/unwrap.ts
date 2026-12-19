/**
 * The settings endpoints answer `{ status, message, data }`. Returns `data`,
 * or the body itself if it ever arrives unwrapped.
 */
export function unwrap<T>(body: unknown): T {
  if (
    body !== null &&
    typeof body === "object" &&
    "data" in body &&
    "status" in body
  ) {
    return (body as { data: T }).data;
  }
  return body as T;
}
