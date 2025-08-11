import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

export const useDeletePost = () => {
  return useMutation({
    mutationFn: async (postId: string) => {
      const res = await api.delete(`/posts/${postId}`);
      return res.data;
    },
  });
};
