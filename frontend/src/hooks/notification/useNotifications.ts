import { useQuery } from "@tanstack/react-query";
import type { Notifications } from "../../types/notification";
import api from "../../api/axiosInstance";

export const useNotifications = () => {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async (): Promise<Notifications> => {
      const response = await api.get("/notifications");
      return response.data;
    },
  });
};

export const useNotificationCount = () => {
  return useQuery({
    queryKey: ["notificationCount"],
    queryFn: async (): Promise<number> => {
      const res = await api.get("/notifications/count");
      return res.data;
    },
  });
};
