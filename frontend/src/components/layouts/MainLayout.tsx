import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const MainLayout = () => {
  return (
    <>
      <Navbar />
      <div className="mt-14 max-h-[calc(100vh-56px)]">
        <Outlet />
      </div>
    </>
  );
};

export default MainLayout;
