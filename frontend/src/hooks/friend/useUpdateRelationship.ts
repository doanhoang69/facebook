import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axiosInstance";
import type { IUser } from "../../types/user";

export const useUpdateRelationship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      action,
    }: {
      userId: string;
      action: "send" | "cancel" | "accept";
    }) => {
      let res;

      if (action === "send") {
        res = await api.post(`/friend-request/send/${userId}`);
        return { userId, newStatus: "ISPENDING" };
      }

      if (action === "cancel") {
        res = await api.post(`/friend-request/cancel/${userId}`);
        return { userId, newStatus: "NONE" };
      }

      if (action === "accept") {
        res = await api.post(`/friend-request/accept/${userId}`);
        return { userId, newStatus: "FRIEND" };
      }

      throw new Error("Invalid action");
    },
    onSuccess: ({ userId, newStatus }) => {
      queryClient.setQueriesData(
        { queryKey: ["users"] },
        (oldData: IUser[]) => {
          if (!oldData) return oldData;

          return oldData.map((user: IUser) =>
            user.id === userId ? { ...user, relationship: newStatus } : user
          );
        }
      );
    },
  });
};
