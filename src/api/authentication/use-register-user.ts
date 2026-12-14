import { useMutation } from "@tanstack/react-query";
import { HTTP } from "@/lib/http-client";


const useRegisterUser = () => {
  const mutation = useMutation({
    mutationFn: async (requestPayload: any) => {
      try {
        const res = await HTTP.post("/auth/register", requestPayload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });

  return mutation;
};

export default useRegisterUser;
