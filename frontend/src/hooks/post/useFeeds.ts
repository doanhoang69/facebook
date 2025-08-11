import { useInfiniteQuery } from "@tanstack/react-query";
import type { IPost } from "../../types/post";
import api from "../../api/axiosInstance";

const fetchFeeds = async ({ pageParam }: { pageParam?: string }) => {
  const params = pageParam ? { lastCreatedAt: pageParam } : {};
  const res = await api.get<IPost[]>("/feeds", { params });
  return res.data;
};

export const useInfiniteFeeds = () => {
  return useInfiniteQuery({
    queryKey: ["feeds"],
    queryFn: fetchFeeds,
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => {
      if (lastPage.length === 0) return undefined;
      return lastPage[lastPage.length - 1].createdAt;
    },
    staleTime: 10 * 60 * 1000,
  });
};
