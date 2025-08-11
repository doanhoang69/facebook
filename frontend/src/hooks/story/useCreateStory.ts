import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

export const useCreateStory = () => {
  return useMutation({
    mutationFn: async ({ file }: { file: File }) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post("/story", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
  });
};
