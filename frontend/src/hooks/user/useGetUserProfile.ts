import { useQuery } from "@tanstack/react-query";
import type { User } from "../../types/user";
import api from "../../api/axiosInstance";

export const useGetUserProfile = (
  targetId: string | null,
  currentUserId: string | undefined
) => {
  return useQuery({
    queryKey: ["userProfile", targetId, currentUserId],
    queryFn: async (): Promise<User> => {
      const response = await api.get(`/users/${targetId}/${currentUserId}`);
      return response.data;
    },
    enabled: !!targetId,
  });
};
