import { useChatWindow } from "../../contexts/ChatWindowContext";
import { useGetFriends } from "../../hooks/friend/useGetFriends";
import Avatar from "../atoms/Avatar";

const RightSidebar = () => {
  const { data, isFetching } = useGetFriends();
  const { openChat } = useChatWindow();

  const friendList = data || [];

  return (
    <div className="sticky top-[56px] h-[calc(100vh-56px)] w-[360px] overflow-y-hidden hover:overflow-y-auto px-2 py-3">
      <div className="flex items-center justify-between text-gray-500 mb-4">
        <p className="font-semibold dark:text-gray-primary text-[17px]">
          Contacts
        </p>
        <div className="flex items-center space-x-3 dark:text-gray-300 *:size-8 *:rounded-full *:hover:bg-gray-200">
          <button className="focus:outline-none dark:hover:bg-neutral-800">
            <i className="fas fa-search"></i>
          </button>
          <button className="focus:outline-none dark:hover:bg-neutral-800">
            <i className="fas fa-ellipsis-h"></i>
          </button>
        </div>
      </div>

      {/* FRIEND LIST */}
      <div className="flex flex-col">
        {isFetching ? (
          Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-2 rounded-lg text-normal font-medium animate-pulse"
            >
              <div className="w-9 h-9 rounded-full bg-gray-300 dark:bg-neutral-700" />
              <div className="h-4 w-32 bg-gray-300 dark:bg-neutral-700 rounded" />
            </div>
          ))
        ) : friendList.length > 0 ? (
          friendList.map((friend) => (
            <div
              key={friend.id}
              className="flex items-center gap-3 p-2 rounded-lg text-normal text-dark font-medium hover:bg-gray-200 cursor-pointer duration-100"
              onClick={() => openChat(friend)}
            >
              <Avatar userId={friend.id} url={friend.avatarUrl!} size={9} />
              <p>
                {friend.firstName} {friend.lastName}
              </p>
            </div>
          ))
        ) : (
          <div className="w-full h-full flex justify-center items-center text-gray-primary">
            No friends available!
          </div>
        )}
      </div>
    </div>
  );
};

export default RightSidebar;
