import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

type LoginPayload = {
  email: string;
  password: string;
};

export const useLogin = () => {
  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const response = await api.post("/auth/login", payload);
      return response.data;
    },
  });
};
