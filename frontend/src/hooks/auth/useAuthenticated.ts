import { useQuery } from "@tanstack/react-query";
import api from "../../api/axiosInstance";
import type { IUser } from "../../types/user";

export const useAuthenticated = () => {
  return useQuery({
    queryKey: ["me"],
    queryFn: async (): Promise<IUser> => {
      const res = await api.get("/users/me");
      return res.data;
    },
    retry: false,
  });
};
