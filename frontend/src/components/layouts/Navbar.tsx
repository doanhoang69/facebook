import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  useConversations,
  useMarkConvAsRead,
} from "../../hooks/conversation/useConversations";
import {
  useNotificationCount,
  useNotifications,
} from "../../hooks/notification/useNotifications";
import { useAuth } from "../../hooks/useAuth";
import { socket } from "../../lib/socket";
import ConversationList from "../container/ConversationList";
import ProfileMenu from "../container/ProfileMenu";
import NavMenu from "../container/NavMenu";
import Avatar from "../atoms/Avatar";
import NotificationList from "../container/NotificationList";
import ChatList from "../container/ChatList";

const Navbar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [notiCount, setNotiCount] = useState<number>(0);
  const [unReadCount, setUnReadCount] = useState<number>(0);

  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get("kw") || "";
  const [searchValue, setSearchValue] = useState<string>(keyword);

  const { data: notifications = [], refetch: refetchNotiList } =
    useNotifications();
  const { data: notificationCount, refetch: refetchNotiCount } =
    useNotificationCount();
  const { data: conversations = [], refetch: refetchConvList } =
    useConversations();
  const { mutate: markConvAsRead } = useMarkConvAsRead();

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unReadConvCount = conversations.filter(
      (conv) =>
        conv.lastMessage &&
        conv.lastMessage.isRead === false &&
        conv.lastMessage.senderId !== user?.id
    ).length;

    setUnReadCount(unReadConvCount || 0);
  }, [conversations.length]);

  useEffect(() => {
    setNotiCount(notificationCount || 0);
  }, [notificationCount]);

  // Reset notiCount
  useEffect(() => {
    const handleNotificationCountUpdated = (count: number) => {
      setNotiCount(count);
    };

    socket.on("notificationCountUpdated", handleNotificationCountUpdated);

    return () => {
      socket.off("notificationCountUpdated", handleNotificationCountUpdated);
    };
  }, []);

  //Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (containerRef.current && !containerRef.current.contains(target)) {
        setActiveTab(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  //Handle new notification
  useEffect(() => {
    socket.on("notification:new", () => {
      refetchNotiCount();
      refetchNotiList();
    });

    return () => {
      socket.off("notification:new");
    };
  }, []);

  //Handle new conversation
  useEffect(() => {
    socket.on("conversation:new", () => {
      refetchConvList();
    });

    return () => {
      socket.off("conversation:new");
    };
  }, []);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchValue.trim() === "") return;
    setSearchParams(searchValue.trim());
    navigate(`/search?kw=${searchValue}`);
  };

  return (
    <>
      <div
        // ref={containerRef}
        className="fixed top-0 z-11 grid w-full grid-cols-7 gap-4 px-4 bg-white shadow-md dark:bg-[#242526]"
      >
        <div className="col-span-2 flex items-center gap-2">
          <img src="/assets/logo.svg" alt="facebook_logo" className="size-10" />

          <form className="relative" onSubmit={handleSearch}>
            <input
              placeholder="Search on Facebook..."
              className="py-2 dark:placeholder:text-gray-primary rounded-full bg-gray-100 px-4 pl-9 placeholder:text-sm placeholder:text-gray-600 placeholder:font-[400] focus:outline-none dark:bg-neutral-700"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
            <i className="fa-solid fa-magnifying-glass absolute text-gray-primary left-3 top-1/2 -translate-y-1/2"></i>
          </form>
        </div>

        <NavMenu />

        <div className="col-span-2 flex gap-2 items-center justify-end *:size-10 *:flex *:justify-center *:items-center *:rounded-full *:cursor-pointer">
          <div className="bg-gray-200 dark:bg-neutral-700 dark:text-gray-200">
            <i className="fa-solid fa-grid text-lg"></i>
          </div>
          <div
            className={`relative dark:bg-neutral-700 dark:text-gray-200 transition-all duration-200 ${
              activeTab === "conversations"
                ? "text-primary bg-[#ebf5ff]"
                : "bg-gray-200"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              setActiveTab((prev) =>
                prev === "conversations" ? null : "conversations"
              );
              markConvAsRead();
              setUnReadCount(0);
            }}
          >
            <i className="fab fa-facebook-messenger text-lg"></i>
            {unReadCount > 0 && (
              <div className="size-[19px] flex justify-center items-center rounded-full bg-red-600 text-white text-xs font-medium absolute -top-1.5 -right-1">
                {unReadCount}
              </div>
            )}
          </div>
          <div
            className={`dark:bg-neutral-700 dark:text-gray-200 relative ${
              activeTab === "notifications"
                ? "text-primary bg-[#ebf5ff]"
                : "bg-gray-200"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              setActiveTab((prev) =>
                prev === "notifications" ? null : "notifications"
              );
              socket.emit("markNotificationsAsRead");
            }}
          >
            <i className="fas fa-bell text-lg"></i>
            {notiCount > 0 && (
              <div className="size-5 flex justify-center items-center rounded-full bg-red-600 text-white text-xs absolute -top-1 -right-1">
                {notiCount}
              </div>
            )}
          </div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              setActiveTab((prev) => (prev === "profile" ? null : "profile"));
            }}
          >
            <Avatar userId={user?.id!} url={user?.avatarUrl} />
          </div>
        </div>
      </div>

      {activeTab === "notifications" && (
        <NotificationList notifications={notifications} />
      )}

      {activeTab === "conversations" && (
        <ConversationList
          conversations={conversations}
          onCloseTab={() => setActiveTab(null)}
        />
      )}

      {activeTab === "profile" && <ProfileMenu />}

      <ChatList />
    </>
  );
};

export default Navbar;
