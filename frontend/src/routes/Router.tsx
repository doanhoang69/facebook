import type { RouteObject } from "react-router-dom";
import GamingPage from "../pages/Gaming";
import LoginPage from "../pages/LoginPage";
import MarketplacePage from "../pages/MarketplacePage";
import NewsFeedPage from "../pages/NewsFeedPage";
import PageNotFound from "../pages/NotFoundPage";
import RegisterPage from "../pages/RegisterPage";
import WatchPage from "../pages/WatchPage";
import Search from "../pages/SearchPage";
import MainLayout from "../components/layouts/MainLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import GroupsPage from "../pages/GroupsPage";
import ProfilePage from "../pages/ProfilePage";

const routes: RouteObject[] = [
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    element: <ProtectedRoute layout={MainLayout} />,
    children: [
      { path: "/", element: <NewsFeedPage /> },
      { path: "/watch", element: <WatchPage /> },
      { path: "/marketplace", element: <MarketplacePage /> },
      { path: "/gaming", element: <GamingPage /> },
      { path: "/groups", element: <GroupsPage /> },
      { path: "/profile", element: <ProfilePage /> },
      { path: "/search", element: <Search /> },
    ],
  },

  {
    path: "*",
    element: <PageNotFound />,
  },
];

export default routes;
