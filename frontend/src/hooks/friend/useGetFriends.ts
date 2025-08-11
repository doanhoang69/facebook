import { useQuery } from "@tanstack/react-query";
import api from "../../api/axiosInstance";
import type { IFriend } from "../../types/user";

export const useGetFriends = () => {
  return useQuery({
    queryKey: ["friends"],
    queryFn: async (): Promise<IFriend[]> => {
      const res = await api.get("/friend-request/friends");
      return res.data;
    },
    staleTime: 10 * 60 * 1000,
  });
};
