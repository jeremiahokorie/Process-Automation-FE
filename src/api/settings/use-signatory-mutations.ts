import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { Signatory, SignatoryKey, SignatoryPayload } from "./types";
import { unwrap } from "./unwrap";

const url = (key: SignatoryKey) =>
  `/api/settings/signatories/${encodeURIComponent(key)}`;

/** Changes the name and title printed with the signature. */
export function useUpdateSignatory() {
  return useMutation({
    mutationFn: ({
      key,
      payload,
    }: {
      key: SignatoryKey;
      payload: SignatoryPayload;
    }) =>
      AuthHTTP.put(url(key), payload).then((res) =>
        unwrap<Signatory>(res.data),
      ),
  });
}

/** Uploads or replaces the signature image. */
export function useUploadSignature() {
  return useMutation({
    mutationFn: ({ key, file }: { key: SignatoryKey; file: File }) => {
      const formData = new FormData();
      formData.append("file", file);
      return AuthHTTP.post(`${url(key)}/signature`, formData).then((res) =>
        unwrap<Signatory>(res.data),
      );
    },
  });
}

/** Removes the signature: documents then show the signature line empty. */
export function useRemoveSignature() {
  return useMutation({
    mutationFn: (key: SignatoryKey) =>
      AuthHTTP.delete(`${url(key)}/signature`).then((res) =>
        unwrap<Signatory>(res.data),
      ),
  });
}

/** A sample permit with this authority's signature block, to check how it looks. */
export const samplePermitUrl = (key: SignatoryKey) => `${url(key)}/sample`;
