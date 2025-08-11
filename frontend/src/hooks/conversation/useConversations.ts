import { useMutation, useQuery } from "@tanstack/react-query";
import type { IConversation } from "../../types/conversation";
import api from "../../api/axiosInstance";

export const useConversations = () => {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: async (): Promise<IConversation[]> => {
      const response = await api.get("/conversations");
      return response.data;
    },
  });
};

export const useMarkConvAsRead = () => {
  return useMutation({
    mutationFn: async () => {
      const res = await api.put("/conversations/markAsRead");
      return res.data;
    },
  });
};
