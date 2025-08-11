import { useQuery } from "@tanstack/react-query";
import api from "../api/axiosInstance";

interface User {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
}

const fetchCurrentUser = async (): Promise<User> => {
  const res = await api.get("/users/me");
  return res.data;
};

export const useAuth = () => {
  const {
    data: user,
    isLoading,
    isError,
  } = useQuery<User>({
    queryKey: ["currentUser"],
    queryFn: fetchCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const isLogin = !!user && !isError;

  return { user, isLogin, isLoading };
};
