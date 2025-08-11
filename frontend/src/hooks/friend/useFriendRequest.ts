import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

export const useAcceptRequest = () => {
  return useMutation({
    mutationFn: async (targetId: string) => {
      const res = await api.post(`/friend-request/accept/${targetId}`);
      return res.data;
    },
  });
};

export const useDeclineRequest = () => {
  return useMutation({
    mutationFn: async (targetId: string) => {
      const res = await api.post(`/friend-request/decline/${targetId}`);
      return res.data;
    },
  });
};
