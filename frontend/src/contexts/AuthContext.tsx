import { createContext, useContext } from "react";
import { useAuthenticated } from "../hooks/auth/useAuthenticated";
import type { ReactNode } from "react";
import type { IUser } from "../types/user";

type AuthContextType = {
  user: IUser | undefined;
  isLoading: boolean;
  isError: boolean;
};

const AuthContext = createContext<AuthContextType>({
  user: undefined,
  isLoading: true,
  isError: false,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: user, isLoading, isError } = useAuthenticated();

  return (
    <AuthContext.Provider value={{ user, isLoading, isError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
