import { useQuery } from "@tanstack/react-query";
import api from "../../api/axiosInstance";
import type { IStory } from "../../types/user";

export const useGetStories = () => {
  return useQuery({
    queryKey: ["stories"],
    queryFn: async (): Promise<IStory[]> => {
      const res = await api.get("/story");
      return res.data;
    },
  });
};
