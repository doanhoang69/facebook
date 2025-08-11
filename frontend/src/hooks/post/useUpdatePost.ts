import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

interface UpdatePostPayload {
  id: string;
  caption?: string;
  image?: File | null;
}

export const useUpdatePost = () => {
  return useMutation({
    mutationFn: async (post: UpdatePostPayload) => {
      const formData = new FormData();
      if (post.caption !== undefined) formData.append("caption", post.caption);
      if (post.image) formData.append("file", post.image);

      const res = await api.put(`/posts/${post.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
  });
};
