import { useMutation } from "@tanstack/react-query";
import api from "../../api/axiosInstance";

export const useUploadAvatar = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await api.post("/users/avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data;
    },
  });
};
