import { useQuery } from "@tanstack/react-query";
import api from "../../api/axiosInstance";
import type { IMessage } from "../../types/conversation";

export const useMessages = (friendId: string | undefined) => {
  return useQuery({
    queryKey: ["messages", friendId],
    queryFn: async (): Promise<IMessage[]> => {
      const res = await api.get(`/conversations/${friendId}`);
      return res.data;
    },
    enabled: !!friendId,
    staleTime: 5 * 60 * 1000,
  });
};
