import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

export const useLogout = () => {
  return useMutation({
    mutationFn: async () => {
      const response = await api.post("auth/logout");
      return response.data;
    },
  });
};
