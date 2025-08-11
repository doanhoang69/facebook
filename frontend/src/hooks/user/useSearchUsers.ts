import { useQuery } from "@tanstack/react-query";
import type { IUser } from "../../types/user";
import api from "../../api/axiosInstance";

export const useSearchUsers = (kw: string) => {
  return useQuery<IUser[]>({
    queryKey: ["users", kw],
    queryFn: async (): Promise<IUser[]> => {
      const response = await api.get("/users", {
        params: { kw },
      });
      return response.data;
    },
    enabled: !!kw,
    staleTime: 5 * 60 * 1000,
  });
};
