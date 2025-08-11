import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

interface CreatePostPayload {
  caption?: string;
  image?: File | null;
}

export const useCreatePost = () => {
  return useMutation({
    mutationFn: async (post: CreatePostPayload) => {
      const formData = new FormData();
      if (post.caption) formData.append("caption", post.caption);
      if (post.image) formData.append("file", post.image);

      const res = await api.post("/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
  });
};
