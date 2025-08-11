import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

interface CommentPostPayload {
  authorId: string;
  postId: string;
  content: string;
}

export const useCommentPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ authorId, postId, content }: CommentPostPayload) => {
      const res = await api.post(`/posts/comment/${authorId}/${postId}`, {
        content,
      });
      return res.data;
    },
    onSuccess: (newComment, { postId }) => {
      queryClient.setQueryData(["comments", postId], (old: any) => {
        if (!old) return [newComment];
        return [...old, newComment];
      });
    },
  });
};
