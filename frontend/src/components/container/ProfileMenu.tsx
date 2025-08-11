import { useNavigate } from "react-router-dom";
import Avatar from "../atoms/Avatar";
import Spinner from "../atoms/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { useLogout } from "../../hooks/auth/useLogout";

const ProfileMenu = () => {
  const navigate = useNavigate();

  const { user } = useAuth();

  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  return (
    <div className="w-[360px] font-semibold fixed top-14 right-5 bg-white shadow-[0_-4px_8px_rgba(0,0,0,0.05),-4px_0_8px_rgba(0,0,0,0.05),4px_0_8px_rgba(0,0,0,0.05)] px-2 py-2 z-50 rounded-[10px] *:flex *:items-center *:gap-2 *:hover:bg-[#f2f2f2] *:cursor-pointer *:rounded-lg *:p-2">
      <div
        className="text-[17px] border-gray-200 border-b-[2px] mb-3"
        onClick={() => {
          navigate(`/profile?id=${user?.id}`);
        }}
      >
        <Avatar
          userId={user?.id!}
          url={user?.avatarUrl || "/assets/avatar-default.svg"}
          size={9}
        />
        <p>
          {user?.firstName} {user?.lastName}
        </p>
      </div>

      <div>
        <p className="size-9 rounded-full flex items-center justify-center bg-gray">
          <i className="fa-solid fa-gear-complex text-lg"></i>
        </p>
        <span className="font-medium text-normal">Settings and privacy</span>
      </div>

      <div>
        <p className="size-9 rounded-full flex items-center justify-center bg-gray">
          <i className="fa-solid fa-circle-question text-lg"></i>
        </p>
        <span className="font-medium text-normal">Help and support</span>
      </div>

      <div>
        <p className="size-9 rounded-full flex items-center justify-center bg-gray">
          <i className="fa-solid fa-moon text-lg"></i>
        </p>
        <span className="font-medium text-normal">
          Screens and Accessibility
        </span>
      </div>

      <div>
        <p className="size-9 rounded-full flex items-center justify-center bg-gray">
          <i className="fa-solid fa-lightbulb-exclamation text-lg"></i>
        </p>
        <span className="font-medium text-normal">Comments</span>
      </div>

      <div
        onClick={() => {
          logout(undefined, {
            onSuccess: () => {
              navigate("/login", { replace: true });
            },
          });
        }}
      >
        <p className="size-9 rounded-full flex items-center justify-center bg-gray">
          <i className="fa-solid fa-right-from-bracket text-lg"></i>
        </p>
        {isLoggingOut && <Spinner />}
        <span className="font-medium text-normal">Logout</span>
      </div>
    </div>
  );
};

export default ProfileMenu;
