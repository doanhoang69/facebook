import { Navigate, Outlet } from "react-router-dom";
import type { ComponentType, ReactNode } from "react";
import { useAuthContext } from "../contexts/AuthContext";
import LoadingScreen from "../pages/LoadingScreen";

type ProtectedRouteProps = {
  layout?: ComponentType<{ children: ReactNode }>;
};

export const ProtectedRoute = ({ layout: Layout }: ProtectedRouteProps) => {
  const { user, isLoading, isError } = useAuthContext();

  if (isLoading) return <LoadingScreen />;

  if (!user || isError) return <Navigate to="/login" replace />;

  const content = <Outlet />;
  return Layout ? <Layout>{content}</Layout> : content;
};
