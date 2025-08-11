import { useQuery } from "@tanstack/react-query";
import api from "../../api/axiosInstance";
import type { IComment } from "../../types/post";

export const useGetComments = (postId: string) => {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: async (): Promise<IComment[]> => {
      const res = await api.get(`/posts/comment/${postId}`);
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};
