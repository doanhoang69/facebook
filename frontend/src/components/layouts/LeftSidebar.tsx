import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../../contexts/AuthContext";
import Avatar from "../atoms/Avatar";

const sidebarItems = [
  {
    key: "meta-ai",
    label: "Meta AI",
    icon: "/assets/meta_AI.png",
  },
  {
    key: "friends",
    label: "Friends",
    icon: "/assets/friends.png",
  },
  {
    key: "memories",
    label: "Memories",
    icon: "/assets/moments.png",
  },
  {
    key: "saved",
    label: "Saved",
    icon: "/assets/bookmark.png",
  },
  {
    key: "groups",
    label: "Groups",
    icon: "/assets/group.png",
  },
  {
    key: "videos",
    label: "Videos",
    icon: "/assets/videos.png",
  },
  {
    key: "marketplace",
    label: "Marketplace",
    icon: "/assets/marketplace.png",
  },
  {
    key: "feeds",
    label: "Feeds",
    icon: "/assets/feeds.png",
  },
  {
    key: "events",
    label: "Events",
    icon: "/assets/events.png",
  },
  {
    key: "fundraisers",
    label: "Fundraisers",
    icon: "/assets/fundraiser.png",
  },
  {
    key: "gaming",
    label: "Gaming video",
    icon: "/assets/games.png",
  },
  {
    key: "ads",
    label: "Ads Manager",
    icon: "/assets/ads.png",
  },
  {
    key: "messenger-kids",
    label: "Messenger kids",
    icon: "/assets/messenger_kids.png",
  },
  {
    key: "payments",
    label: "Order & payments",
    icon: "/assets/payment.png",
  },
];

const LeftSidebar = () => {
  const { user } = useAuthContext();
  const navigate = useNavigate();

  return (
    <div className="sticky top-[56px] h-[calc(100vh-56px)] w-[360px] overflow-y-hidden hover:overflow-y-auto px-2 py-3">
      <div className="text-black dark:text-gray-200 *:flex *:h-13 *:cursor-pointer *:items-center *:gap-2 *:rounded-md *:p-2 *:hover:bg-gray-200 *:dark:hover:bg-neutral-800">
        <div onClick={() => navigate(`/profile?id=${user?.id}`)}>
          <Avatar userId={user?.id!} url={user?.avatarUrl!} size={8} />
          <p className="text-sm font-semibold">
            {user?.firstName} {user?.lastName}
          </p>
        </div>

        {sidebarItems.map((item) => (
          <div key={item.key}>
            <img
              className="size-8"
              src={item.icon}
              alt={item.label.toLowerCase()}
            />
            <p className="text-normal font-semibold">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeftSidebar;
