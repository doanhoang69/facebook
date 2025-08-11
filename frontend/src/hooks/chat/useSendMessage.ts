import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

interface SendMessagePayload {
  friendId: string;
  content: string;
}

export const useSendMessage = () => {
  return useMutation({
    mutationFn: async (payload: SendMessagePayload) => {
      const res = await api.post("/conversations/chat", payload);
      return res.data;
    },
  });
};
