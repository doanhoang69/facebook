import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axiosInstance";
import type { IPost } from "../../types/post";

type TReactPayload = {
  authorId: string;
  postId: string;
  reactionType: string;
};

export const useReact = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ authorId, postId, reactionType }: TReactPayload) => {
      const res = await api.post(`/posts/react/${authorId}/${postId}`, {
        reactionType,
      });
      return res.data as IPost;
    },
    onSuccess: (updatedPost) => {
      queryClient.setQueriesData(
        { queryKey: ["feeds"] },
        (oldData: IPost[] | undefined) => {
          if (!oldData) return oldData;

          return oldData.map((post) =>
            post.id === updatedPost.id ? updatedPost : post
          );
        }
      );
    },
  });
};
